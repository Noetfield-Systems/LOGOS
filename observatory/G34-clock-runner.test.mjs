import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  buildSchedule, displayValueAt, loadAndVerifyAttempts, prepareStudy, sealStudy
} from './G34-clock-study.mjs';
import { runClockSchedule } from './G34-clock-runner.mjs';

function git(root,args) {
  return execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:'pipe'}).trim();
}
function setupRepo(root) {
  mkdirSync(root,{recursive:true});
  git(root,['init']);
  git(root,['config','user.name','G34 runner test']);
  git(root,['config','user.email','g34-runner@example.invalid']);
}
function writeJson(path,value){writeFileSync(path,JSON.stringify(value,null,2)+'\n');}
function makeStudy(root,privateDir,studyId,seedHex) {
  const config={
    study_id:studyId,
    start_at:'2035-04-01T00:00:00.000Z',
    end_at:'2035-04-02T00:00:00.000Z',
    time_zone:'America/Vancouver',
    display_format:'12h',
    checks:1,
    max_delay_seconds:30
  };
  const schedule=buildSchedule(config,{seedHex,generatedAt:'2026-12-30T00:00:00.000Z'});
  const schedulePath=join(privateDir,studyId+'-schedule.json');
  const manifestPath=join(privateDir,studyId+'-manifest.json');
  writeJson(schedulePath,schedule);
  prepareStudy(schedulePath,manifestPath,root);
  git(root,['add','observatory/preregistration-receipts/G34-'+studyId+'.json']);
  git(root,['-c','user.name=G34 runner test','-c','user.email=g34-runner@example.invalid',
    'commit','-m','Register '+studyId]);
  const sha=git(root,['rev-parse','HEAD']);
  sealStudy(manifestPath,sha,root);
  return {schedule,schedulePath,manifestPath};
}

const root=mkdtempSync(join(tmpdir(),'g34-runner-test-'));
const repo=join(root,'repo');
const privateDir=join(root,'private');
mkdirSync(privateDir,{recursive:true});
setupRepo(repo);
try{
  const study=makeStudy(repo,privateDir,'g34-runner-observed','c'.repeat(64));
  const logPath=join(privateDir,'observed-attempts.jsonl');
  const planned=Date.parse(study.schedule.attempts[0].planned_at);
  const value=displayValueAt(study.schedule.attempts[0].planned_at,study.schedule.time_zone,study.schedule.display_format);
  const outputText=[];
  const summary=await runClockSchedule(study.schedulePath,study.manifestPath,logPath,{
    repositoryRoot:repo,
    ask:async()=>value,
    now:()=>planned,
    wait:async()=>{},
    output:{write:value=>{outputText.push(String(value));}}
  });
  assert.equal(summary.observed_this_run,1);
  assert.equal(summary.missed_this_run,0);
  assert.equal(summary.remaining,0);
  assert.ok(existsSync(logPath));
  const log=loadAndVerifyAttempts(logPath);
  assert.equal(log.rows.length,1);
  assert.equal(log.rows[0].status,'observed');
  assert.equal(log.rows[0].observed_value,value);
  assert.ok(!outputText.join('').includes(study.schedule.attempts[0].planned_at),
    'neutral cue output must not reveal planned future sample time');
  const replay=await runClockSchedule(study.schedulePath,study.manifestPath,logPath,{
    repositoryRoot:repo,
    ask:async()=>{throw new Error('must not prompt twice');},
    now:()=>planned,
    wait:async()=>{},
    output:{write:()=>{}}
  });
  assert.equal(replay.already_recorded,1);
  assert.equal(replay.observed_this_run,0);

  const missedStudy=makeStudy(repo,privateDir,'g34-runner-missed','d'.repeat(64));
  const missedLogPath=join(privateDir,'missed-attempts.jsonl');
  const late=Date.parse(missedStudy.schedule.attempts[0].planned_at)+31000;
  const missed=await runClockSchedule(missedStudy.schedulePath,missedStudy.manifestPath,missedLogPath,{
    repositoryRoot:repo,
    ask:async()=>{throw new Error('missed attempt should not prompt');},
    now:()=>late,
    wait:async()=>{},
    output:{write:()=>{}}
  });
  assert.equal(missed.missed_this_run,1);
  assert.equal(loadAndVerifyAttempts(missedLogPath).rows[0].status,'missed');

  await assert.rejects(runClockSchedule(study.schedulePath,join(privateDir,'bad-manifest.json'),logPath,{
    repositoryRoot:repo,ask:async()=>'',now:()=>planned,wait:async()=>{},output:{write:()=>{}}
  }),/G34 manifest not found/);
}finally{
  rmSync(root,{recursive:true,force:true});
}
console.log('PASS G34 neutral clock runner: sealed preregistration, no schedule leakage, observed capture, missed-attempt recording and replay idempotency');
