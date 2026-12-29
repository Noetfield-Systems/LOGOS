import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const dir=mkdtempSync(join(tmpdir(),"logos-g18-")), focal=join(dir,"focal.jsonl"), control=join(dir,"control.jsonl");
const analyzer=resolve("observatory/numerical-observation-analysis.mjs");
function chain(payloads){
  let previous=null;
  return payloads.map((payload,i)=>{
    const body={version:1,type:"numerical_observation",recorded_at:"2026-12-14T20:00:"+String(i%60).padStart(2,"0")+".000Z",previous,payload};
    const hash=createHash("sha256").update(JSON.stringify(body)).digest("hex");previous=hash;return {...body,hash};
  });
}
const write=(path,rows)=>writeFileSync(path,rows.map(x=>JSON.stringify(x)).join("\n")+"\n",{mode:0o600});
const run=(...args)=>execFileSync(process.execPath,[analyzer,...args],{encoding:"utf8"}).trim();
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
  const build=(n,hour,hits)=>Array.from({length:n},(_,i)=>({
    observed_at:"2026-12-14T"+String(hour).padStart(2,"0")+":"+String(Math.floor(i/60)).padStart(2,"0")+":"+String(i%60).padStart(2,"0")+"Z",
    value:i<hits?"369-"+i:"824-"+i,source_type:"vehicle_plate",capture_method:"direct"
  }));
  write(focal,chain(build(40,8,30)));write(control,chain(build(40,9,10)));
  const argv=[focal,"analyze","--control",control,"--pattern","369","--match-mode","substring","--permutations","4000","--seed","12345"];
  const compared=JSON.parse(run(...argv)), test=compared.conditional_pattern_test;
  assert.equal(compared.status,"source_stratified_focal_control_permutation");
  assert.equal(test.focal_pattern_hits,30);assert.equal(test.control_pattern_hits,10);
  assert.equal(test.shared_strata.length,1);assert.equal(test.excluded_focal_records,0);
  assert(test.two_sided_p_value<0.01);
  assert.equal(JSON.parse(run(...argv)).conditional_pattern_test.two_sided_p_value,test.two_sided_p_value);
  assert.throws(()=>run(focal,"analyze","--control",control,"--pattern","369","--permutations","1000","--seed","12345"));
  assert.throws(()=>run(focal,"analyze","--control",control));
  assert.throws(()=>run(focal,"analyze","--control",control,"--pattern","369","--permutations","10"));
  assert.throws(()=>run(resolve("observatory/private.jsonl"),"verify"));
  const corrupted=readFileSync(focal,"utf8").replace('"value":"369-0"','"value":"369-X"');
  writeFileSync(focal,corrupted);assert.throws(()=>run(focal,"verify"));
  const numberFamily = ["111","112","113","311","116","611","119","911","118","818","828","898","136","137","999","35","36"];
  const makeFamilyRows = values => values.map((value,i)=>({
    observed_at:"2026-12-15T10:"+String(i).padStart(2,"0")+":00Z",
    value,source_type:"vehicle_plate",capture_method:"direct"
  }));
  write(focal,chain(makeFamilyRows(["111","112","137","999","35","36","742","853"])));
  write(control,chain(makeFamilyRows(["111","742","853","964","275","386","497","508"])));
  const familyArgs=[focal,"analyze","--control",control,"--patterns",numberFamily.join(","),"--match-mode","exact","--permutations","1000","--seed","24680"];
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
  write(focal,chain(makeFamilyRows(["137.035999177","035","1999","136"])));
  write(control,chain(makeFamilyRows(["137","35","999","724"])));
  const substringArgs=[focal,"analyze","--control",control,"--patterns","137,35,999","--match-mode","substring","--permutations","1000","--seed","24680"];
  const substringReport=JSON.parse(run(...substringArgs)).conditional_pattern_test;
  assert.equal(substringReport.target_match_mode,"substring");
  assert.equal(substringReport.focal_pattern_hits,3);
  assert.equal(substringReport.control_pattern_hits,3);
  const exactArgs=[focal,"analyze","--control",control,"--patterns","137,35,999","--match-mode","exact","--permutations","1000","--seed","24680"];
  const exactReport=JSON.parse(run(...exactArgs)).conditional_pattern_test;
  assert.equal(exactReport.focal_pattern_hits,0);
  assert.equal(exactReport.control_pattern_hits,3);
  assert.throws(()=>run(focal,"analyze","--control",control,"--pattern","35","--patterns","35,36"));
  console.log("PASS G18: G17 hash chain, exact strings, arithmetic relations, private-path enforcement and deterministic stratified permutation test");
} finally { rmSync(dir,{recursive:true,force:true}); }
