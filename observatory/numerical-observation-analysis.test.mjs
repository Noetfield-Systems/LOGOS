import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { prepareManifest, sealManifest, createCloseout } from "./G32-preregistration.mjs";

const dir=mkdtempSync(join(tmpdir(),"logos-g18-")), focal=join(dir,"focal.jsonl"), control=join(dir,"control.jsonl");
const analyzer=resolve("observatory/numerical-observation-analysis.mjs");
const repoDir=join(dir,"repo");
mkdirSync(repoDir,{recursive:true});
execFileSync("git",["init"],{cwd:repoDir,stdio:"ignore"});
execFileSync("git",["config","user.name","LOGOS test"],{cwd:repoDir});
execFileSync("git",["config","user.email","logos-test@example.invalid"],{cwd:repoDir});
const run=(...args)=>execFileSync(process.execPath,[analyzer,...args],{cwd:repoDir,encoding:"utf8"}).trim();
function registerStudy(studyId, targetLiterals, matchMode, targetDependence, focalRows, controlRows) {
  const times = rows => rows.map(x=>Date.parse(x.observed_at));
  const fTimes=times(focalRows), cTimes=times(controlRows);
  const fStart=Math.min(...fTimes)-1000, fEnd=Math.max(...fTimes)+1000;
  const cStart=Math.min(...cTimes)-1000, cEnd=Math.max(...cTimes)+1000;
  const sourceTypes=[...new Set([...focalRows,...controlRows].map(x=>x.source_type))].sort();
  const captureMethods=[...new Set([...focalRows,...controlRows].map(x=>x.capture_method))].sort();
  const receiptPath="observatory/preregistration-receipts/"+studyId+".json";
  const draftPath=join(dir,studyId+"-draft.json");
  const manifestPath=join(dir,studyId+"-manifest.json");
  const closeoutPath=join(dir,studyId+"-closeout.json");
  writeFileSync(draftPath,JSON.stringify({
    protocol_id:"G32",
    study_id:studyId,
    target_literals:targetLiterals,
    match_mode:matchMode,
    target_dependence:targetDependence,
    windows:{
      focal:{window_id:studyId+"-focal",start_at:new Date(fStart).toISOString(),end_at:new Date(fEnd).toISOString()},
      control:{window_id:studyId+"-control",start_at:new Date(cStart).toISOString(),end_at:new Date(cEnd).toISOString()}
    },
    sampling_plan:{
      eligible_exposure_definition:"Every eligible numerical-string encounter from the declared source/capture strata during each fixed observation window; all non-target encounters are retained.",
      source_types:sourceTypes,
      capture_methods:captureMethods,
      max_effort_relative_difference:0.1
    },
    stopping_rule:"Stop at the fixed end of each predeclared window; no outcome-based early stopping.",
    multiple_testing_plan:"One family-level primary outcome; per-token counts remain descriptive unless separately registered with multiplicity correction."
  },null,2));
  prepareManifest(draftPath,manifestPath,join(repoDir,receiptPath),repoDir);
  execFileSync("git",["add",receiptPath],{cwd:repoDir});
  execFileSync("git",["commit","-m","register synthetic G32 test "+studyId],{cwd:repoDir,stdio:"ignore"});
  const commit=execFileSync("git",["rev-parse","HEAD"],{cwd:repoDir,encoding:"utf8"}).trim();
  sealManifest(manifestPath,commit,repoDir);
  const finalWindowEnd=Math.max(fEnd,cEnd);
  createCloseout(manifestPath,focal,control,60,60,closeoutPath,true,new Date(finalWindowEnd+1000).toISOString());
  return {manifestPath,closeoutPath};
}
function chain(payloads){
  let previous=null;
  return payloads.map((payload,i)=>{
    const body={version:1,type:"numerical_observation",recorded_at:new Date(Date.parse(payload.observed_at)+100).toISOString(),previous,payload};
    const hash=createHash("sha256").update(JSON.stringify(body)).digest("hex");previous=hash;return {...body,hash};
  });
}
const write=(path,rows)=>writeFileSync(path,rows.map(x=>JSON.stringify(x)).join("\n")+"\n",{mode:0o600});
try{
  const sample=[
    {observed_at:"2026-12-14T08:11:00-08:00",value:"00369",source_type:"vehicle_plate",capture_method:"photograph",context:"synthetic",owner_interpretation:"test only"},
    {observed_at:"2026-12-14T08:12:00-08:00",value:"00369",source_type:"vehicle_plate",capture_method:"direct"},
    {observed_at:"2026-12-14T11:11:00-08:00",value:"11:11",source_type:"clock",capture_method:"direct"},
    {observed_at:"2026-12-14T12:00:00-08:00",value:"313",source_type:"receipt",capture_method:"transcription"},
    {observed_at:"2026-12-14T12:01:00-08:00",value:"613",source_type:"receipt",capture_method:"transcription"},
    {observed_at:"2026-12-14T12:02:00-08:00",value:"316",source_type:"document",capture_method:"imported"}
  ];
  write(focal,chain(sample));
  const verified=JSON.parse(run(focal,"verify"));assert.equal(verified.valid,true);assert.equal(verified.records,6);
  const report=JSON.parse(run(focal,"analyze"));
  assert.equal(report.data_integrity.valid_hash_chain,true);
  assert.equal(report.coverage.exact_unique_values,5);
  assert.equal(report.exact_recurrence.find(x=>x.value==="00369").count,2);
  assert(report.numeric_structure.pairwise_relationships.some(x=>x.relations.includes("absolute_offset_300")));
  assert(report.numeric_structure.pairwise_relationships.some(x=>x.relations.includes("digit_reversal")));
  assert.equal(report.interpretation_protocol.owner_notes_context_and_interpretations_exported,false);
  const build=(n,startMs,hits)=>Array.from({length:n},(_,i)=>({
    observed_at:new Date(startMs+i*1000).toISOString(),
    value:i<hits?"369-"+i:"824-"+i,source_type:"vehicle_plate",capture_method:"direct"
  }));
  const focalStart=Date.now()+60*60*1000, controlStart=focalStart+60*60*1000;
  const focalRows=build(40,focalStart,30), controlRows=build(40,controlStart,10);
  write(focal,chain(focalRows));write(control,chain(controlRows));
  const gate369=registerStudy("G32-test-369-substring",["369"],"substring","overlap_allowed_no_independence_assumption",focalRows,controlRows);
  const argv=[focal,"analyze","--control",control,"--manifest",gate369.manifestPath,"--closeout",gate369.closeoutPath,"--pattern","369","--match-mode","substring","--permutations","4000","--seed","12345"];
  const compared=JSON.parse(run(...argv)), test=compared.conditional_pattern_test;
  assert.equal(compared.status,"source_stratified_focal_control_permutation");
  assert.equal(compared.preregistration_gate.status,"preregistered_confirmatory");
  assert.equal(compared.preregistration_gate.focal_exposures_total,40);
  assert.equal(compared.preregistration_gate.control_exposures_total,40);
  assert.equal(compared.preregistration_gate.target_dependence,"overlap_allowed_no_independence_assumption");
  assert.equal(compared.target_dependence_diagnostics.independence_assumed,false);
  assert.equal(test.focal_pattern_hits,30);assert.equal(test.control_pattern_hits,10);
  assert.equal(test.shared_strata.length,1);assert.equal(test.excluded_focal_records,0);
  assert(test.two_sided_p_value<0.01);
  assert.equal(JSON.parse(run(...argv)).conditional_pattern_test.two_sided_p_value,test.two_sided_p_value);
  const tamperedCloseout=JSON.parse(readFileSync(gate369.closeoutPath,"utf8"));
  tamperedCloseout.windows.focal.exposures_total+=1;
  writeFileSync(gate369.closeoutPath,JSON.stringify(tamperedCloseout,null,2));
  assert.throws(()=>run(...argv));
  tamperedCloseout.windows.focal.exposures_total-=1;
  writeFileSync(gate369.closeoutPath,JSON.stringify(tamperedCloseout,null,2));
  assert.throws(()=>run(focal,"analyze","--control",control,"--manifest",gate369.manifestPath,"--closeout",gate369.closeoutPath,"--pattern","369","--match-mode","exact","--permutations","1000","--seed","12345"));
  assert.throws(()=>run(focal,"analyze","--control",control,"--pattern","369","--permutations","1000","--seed","12345"));
  assert.throws(()=>run(focal,"analyze","--control",control,"--pattern","369","--match-mode","substring","--permutations","1000","--seed","12345"));
  assert.throws(()=>run(focal,"analyze","--control",control));
  assert.throws(()=>run(focal,"analyze","--control",control,"--pattern","369","--permutations","10"));
  assert.throws(()=>run(join(repoDir,"observatory","private.jsonl"),"verify"));
  const corrupted=readFileSync(focal,"utf8").replace('"value":"369-0"','"value":"369-X"');
  writeFileSync(focal,corrupted);assert.throws(()=>run(focal,"verify"));
  const numberFamily = ["111","112","113","311","116","611","119","911","118","818","828","898","136","137","999","35","36"];
  const makeFamilyRows = (values,startMs) => values.map((value,i)=>({
    observed_at:new Date(startMs+i*1000).toISOString(),
    value,source_type:"vehicle_plate",capture_method:"direct"
  }));
  const familyFocalRows=makeFamilyRows(["111","112","137","999","35","36","742","853"],Date.now()+3*60*60*1000);
  const familyControlRows=makeFamilyRows(["111","742","853","964","275","386","497","508"],Date.now()+4*60*60*1000);
  write(focal,chain(familyFocalRows));
  write(control,chain(familyControlRows));
  const gateFamily=registerStudy("G32-test-exact-family",numberFamily,"exact","mutually_exclusive_per_exposure",
    familyFocalRows,familyControlRows);
  const familyArgs=[focal,"analyze","--control",control,"--manifest",gateFamily.manifestPath,"--closeout",gateFamily.closeoutPath,"--patterns",numberFamily.join(","),"--match-mode","exact","--permutations","1000","--seed","24680"];
  const familyReport=JSON.parse(run(...familyArgs)).conditional_pattern_test;
  assert.deepEqual(familyReport.target_literals,numberFamily);
  assert.equal(familyReport.target_match_mode,"exact");
  assert.equal(familyReport.focal_pattern_hits,6);
  assert.equal(familyReport.control_pattern_hits,1);
  assert.equal(familyReport.focal_target_hits_by_literal.find(x=>x.target==="137").hits,1);
  assert.equal(familyReport.focal_target_hits_by_literal.find(x=>x.target==="999").hits,1);
  assert.equal(familyReport.focal_target_hits_by_literal.find(x=>x.target==="35").hits,1);
  assert.equal(familyReport.focal_target_hits_by_literal.find(x=>x.target==="36").hits,1);
  assert.equal(JSON.parse(run(...familyArgs)).conditional_pattern_test.two_sided_p_value,familyReport.two_sided_p_value);
  const substringFocalRows=makeFamilyRows(["137.035999177","035","1999","136"],Date.now()+5*60*60*1000);
  const substringControlRows=makeFamilyRows(["137","35","999","724"],Date.now()+6*60*60*1000);
  write(focal,chain(substringFocalRows));
  write(control,chain(substringControlRows));
  const gateSubstring=registerStudy("G32-test-substring-family",["137","35","999"],"substring","overlap_allowed_no_independence_assumption",
    substringFocalRows,substringControlRows);
  const substringArgs=[focal,"analyze","--control",control,"--manifest",gateSubstring.manifestPath,"--closeout",gateSubstring.closeoutPath,"--patterns","137,35,999","--match-mode","substring","--permutations","1000","--seed","24680"];
  const substringReport=JSON.parse(run(...substringArgs)).conditional_pattern_test;
  assert.equal(substringReport.target_match_mode,"substring");
  assert.equal(JSON.parse(run(...substringArgs)).target_dependence_diagnostics.focal.multi_target_exposures,1);
  assert.equal(JSON.parse(run(...substringArgs)).target_dependence_diagnostics.control.multi_target_exposures,0);
  assert.equal(substringReport.focal_pattern_hits,3);
  assert.equal(substringReport.control_pattern_hits,3);
  const exactFocalRows=makeFamilyRows(["137.035999177","035","1999","136"],Date.now()+7*60*60*1000);
  const exactControlRows=makeFamilyRows(["137","35","999","724"],Date.now()+8*60*60*1000);
  write(focal,chain(exactFocalRows));
  write(control,chain(exactControlRows));
  const gateExact=registerStudy("G32-test-exact-secondary",["137","35","999"],"exact","mutually_exclusive_per_exposure",
    exactFocalRows,exactControlRows);
  assert.throws(()=>createCloseout(gateExact.manifestPath,focal,control,60,60,join(dir,"incomplete-closeout.json"),false));

  const exactArgs=[focal,"analyze","--control",control,"--manifest",gateExact.manifestPath,"--closeout",gateExact.closeoutPath,"--patterns","137,35,999","--match-mode","exact","--permutations","1000","--seed","24680"];
  const exactReport=JSON.parse(run(...exactArgs)).conditional_pattern_test;
  assert.equal(exactReport.focal_pattern_hits,0);
  assert.equal(exactReport.control_pattern_hits,3);
  assert.throws(()=>run(focal,"analyze","--control",control,"--pattern","35","--patterns","35,36"));
  console.log("PASS G18: G17 hash chain, exact strings, arithmetic relations, private-path enforcement and deterministic stratified permutation test");
} finally { rmSync(dir,{recursive:true,force:true}); }
