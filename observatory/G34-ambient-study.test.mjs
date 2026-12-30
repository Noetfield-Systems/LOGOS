import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  analyzeAmbientStudy, analyzeG34BData, appendG17ChainRecord,
  createAmbientCloseout, prepareAmbientStudy, sealAmbientStudy, sha256
} from './G34-ambient-study.mjs';

function git(root,args) {
  return execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:'pipe'}).trim();
}
function setupRepo(root) {
  mkdirSync(root,{recursive:true});
  git(root,['init']);
  git(root,['config','user.name','G34 ambient test']);
  git(root,['config','user.email','g34-ambient@example.invalid']);
}
function config(studyId) {
  return {
    protocol_id:'G34',
    stream:'G34-B-ambient',
    study_id:studyId,
    target_literals:['111','1111'],
    primary_match_mode:'exact',
    windows:{
      focal:{window_id:'focal-1',start_at:'2035-01-01T00:00:00.000Z',end_at:'2035-01-03T00:00:00.000Z'},
      control:{window_id:'control-1',start_at:'2035-02-01T00:00:00.000Z',end_at:'2035-02-03T00:00:00.000Z'}
    },
    sampling_plan:{
      eligible_exposure_definition:'one fully captured receipt total field per sampled receipt',
      cluster_unit_definition:'one pseudonymous receipt batch/day sampling cluster; repeated records in the same batch share one tag',
      cluster_tag_policy:'one_pseudonymous_cluster_tag_per_record',
      source_types:['receipt'],
      capture_methods:['direct'],
      max_effort_relative_difference:0.2
    },
    permutations:1000,
    bootstrap_replicates:1000,
    analysis_seed:24681357,
    stopping_rule:'Close after the two equal-duration windows; do not stop early based on target hits.',
    multiple_testing_plan:'One family-level exact endpoint; per-token counts and substring results are descriptive only.'
  };
}
function g17Rows(values, prefix, startAt) {
  let rows=[];
  values.forEach((item,index)=>{
    const clusterNo=Math.floor(index/2)+1;
    const payload={
      observed_at:new Date(Date.parse(startAt)+index*60000).toISOString(),
      value:item,
      source_type:'receipt',
      capture_method:'direct',
      related_tags:['g34-cluster:'+prefix+'-'+clusterNo]
    };
    const recordedAt=new Date(Date.parse(payload.observed_at)+5000).toISOString();
    rows.push(appendG17ChainRecord(rows,payload,recordedAt));
  });
  return rows;
}
function writeLog(path,rows) {
  writeFileSync(path,rows.map(row=>JSON.stringify(row)).join('\n')+'\n');
}

const syntheticConfig=config('g34-b-synthetic');
const focalSynthetic=g17Rows(['111','800','1111','555','920','333','111','721'],'foc',syntheticConfig.windows.focal.start_at);
const controlSynthetic=g17Rows(['222','111','700','888','1111','420','625','900'],'ctl',syntheticConfig.windows.control.start_at);
const synthetic=analyzeG34BData(focalSynthetic,controlSynthetic,syntheticConfig,3600,3600);
assert.equal(synthetic.focal.exposures,8);
assert.equal(synthetic.focal.exact_111,2);
assert.equal(synthetic.focal.exact_1111,1);
assert.equal(synthetic.focal.substring_111,3);
assert.equal(synthetic.focal.records_matching_both_substrings,1);
assert.equal(synthetic.focal.substring_1111,1);
assert.equal(synthetic.cluster_analysis.status,'cluster_level_observational_permutation');
assert.ok(Number.isFinite(synthetic.cluster_analysis.permutation_p_value_two_sided));
assert.equal(synthetic.cluster_analysis.bootstrap_replicates,1000);
const effortMismatch=analyzeG34BData(focalSynthetic,controlSynthetic,syntheticConfig,3600,5000);
assert.equal(effortMismatch.cluster_analysis.status,'descriptive_only_effort_mismatch');
assert.equal(effortMismatch.cluster_analysis.inference_eligible,false);
const oneClusterFocal=g17Rows(['111','222'],'onefocal',syntheticConfig.windows.focal.start_at);
const oneClusterControl=g17Rows(['333','444'],'onecontrol',syntheticConfig.windows.control.start_at);
const insufficient=analyzeG34BData(oneClusterFocal,oneClusterControl,syntheticConfig,3600,3600);
assert.equal(insufficient.cluster_analysis.status,'descriptive_only_insufficient_independent_clusters');
assert.equal(insufficient.cluster_analysis.permutation_p_value,null);

const crossWindowDuplicate=g17Rows(['111','222'],'foc',syntheticConfig.windows.control.start_at);
assert.throws(()=>analyzeG34BData(focalSynthetic,crossWindowDuplicate,syntheticConfig,3600,3600),/Each pseudonymous cluster tag/);
const noCluster=[appendG17ChainRecord([],{
  observed_at:'2035-01-01T00:00:00.000Z',value:'111',source_type:'receipt',capture_method:'direct',related_tags:[]
},'2035-01-01T00:00:05.000Z')];
assert.throws(()=>analyzeG34BData(noCluster,controlSynthetic,syntheticConfig,3600,3600),/exactly one g34-cluster/);

const crossStratumFirst=appendG17ChainRecord([],{
  observed_at:'2035-01-01T00:00:00.000Z',value:'111',source_type:'receipt',capture_method:'direct',
  related_tags:['g34-cluster:shared-cluster']
},'2035-01-01T00:00:05.000Z');
const crossStratumSecond=appendG17ChainRecord([crossStratumFirst],{
  observed_at:'2035-01-01T00:01:00.000Z',value:'222',source_type:'document',capture_method:'direct',
  related_tags:['g34-cluster:shared-cluster']
},'2035-01-01T00:01:05.000Z');
const crossStratumConfig={...syntheticConfig,sampling_plan:{...syntheticConfig.sampling_plan,source_types:['receipt','document']}};
assert.throws(()=>analyzeG34BData([crossStratumFirst,crossStratumSecond],controlSynthetic,crossStratumConfig,3600,3600),/exactly one window and one source\/capture stratum/);

const root=mkdtempSync(join(tmpdir(),'g34-ambient-test-'));
const repo=join(root,'repo'), privateDir=join(root,'private');
mkdirSync(privateDir,{recursive:true}); setupRepo(repo);
const configPath=join(privateDir,'config.json'), manifestPath=join(privateDir,'manifest.json');
const focalPath=join(privateDir,'focal.jsonl'), controlPath=join(privateDir,'control.jsonl');
const closeoutPath=join(privateDir,'closeout.json');
try {
  writeFileSync(configPath,JSON.stringify(config('g34-b-lifecycle'),null,2));
  prepareAmbientStudy(configPath,manifestPath,repo);
  git(repo,['add','observatory/preregistration-receipts/G34B-g34-b-lifecycle.json']);
  git(repo,['-c','user.name=G34 ambient test','-c','user.email=g34-ambient@example.invalid','commit','-m','Register G34-B synthetic test']);
  const commit=git(repo,['rev-parse','HEAD']);
  sealAmbientStudy(manifestPath,commit,repo);
  const manifest=config('g34-b-lifecycle');
  const focal=g17Rows(['111','700','1111','650','800','999','111','210'],'focal',manifest.windows.focal.start_at);
  const control=g17Rows(['222','333','444','111','555','666','777','888'],'control',manifest.windows.control.start_at);
  writeLog(focalPath,focal); writeLog(controlPath,control);
  const closeAt='2035-02-03T00:05:00.000Z';
  const closeout=createAmbientCloseout(manifestPath,focalPath,controlPath,3600,3600,closeoutPath,true,repo,closeAt);
  assert.equal(closeout.capture_complete,true);
  const report=analyzeAmbientStudy(manifestPath,focalPath,controlPath,closeoutPath,repo);
  assert.equal(report.status,'cluster_level_observational_permutation');
  assert.equal(report.focal.exact_family_hits,3);
  assert.equal(report.control.exact_family_hits,1);
  assert.ok(report.cluster_analysis.permutation_p_value_two_sided>=0);
  assert.ok(report.cluster_analysis.permutation_p_value_two_sided<=1);
  const original=readFileSync(focalPath,'utf8');
  writeFileSync(focalPath,original.replace('"value":"111"','"value":"112"'));
  assert.throws(()=>analyzeAmbientStudy(manifestPath,focalPath,controlPath,closeoutPath,repo),/hash-chain mismatch/);
} finally {
  rmSync(root,{recursive:true,force:true});
}
console.log('PASS G34-B: G17 chain verification, exact/substring separation, cluster-level stratified permutation, bootstrap interval, hash-only preregistration, closeout and tamper detection');
