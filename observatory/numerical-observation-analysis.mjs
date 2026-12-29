#!/usr/bin/env node
// G18 reads G17 JSONL records locally. Never exports free-text notes or source media.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { validateStudy } from "./G32-preregistration.mjs";

const args = process.argv.slice(2), positional = [];
const options = { control: null, manifest: null, closeout: null, pattern: null, patterns: null, matchMode: null, permutations: 10000, seed: 20261214 };
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (["--control", "--manifest", "--closeout", "--pattern", "--patterns", "--match-mode", "--permutations", "--seed"].includes(arg)) {
    const value = args[++i];
    if (value === undefined) throw new Error("Missing option value: " + arg);
    if (arg === "--control") options.control = value;
    else if (arg === "--manifest") options.manifest = value;
    else if (arg === "--closeout") options.closeout = value;
    else if (arg === "--pattern") options.pattern = value;
    else if (arg === "--patterns") options.patterns = value.split(",").map(x => x.trim());
    else if (arg === "--match-mode") options.matchMode = value;
    else if (arg === "--permutations") options.permutations = Number(value);
    else options.seed = Number(value);
  } else positional.push(arg);
}
const targetPatterns = options.pattern !== null ? [options.pattern] : (options.patterns ?? []);
const [filePath, command = "analyze", outputPath] = positional;
if (!filePath || !["analyze", "verify"].includes(command) ||
    !Number.isInteger(options.permutations) || options.permutations < 100 ||
    !Number.isInteger(options.seed) ||
    (!!options.control !== (targetPatterns.length > 0)) ||
    (!!options.control !== !!options.manifest) ||
    (!!options.control !== !!options.closeout) ||
    (options.pattern !== null && options.patterns !== null) ||
    (options.control !== null && !["exact", "substring"].includes(options.matchMode)) ||
    (options.matchMode !== null && !["exact", "substring"].includes(options.matchMode)) ||
    targetPatterns.some(x => typeof x !== "string" || x.length === 0) ||
    new Set(targetPatterns).size !== targetPatterns.length) {
  throw new Error("Usage: <focal.jsonl> [analyze|verify] [private-output.json] [--control <control.jsonl> --manifest <private-manifest.json> --closeout <private-closeout.json> (--pattern <literal> | --patterns <comma-separated-literals>) --match-mode exact|substring --permutations 10000 --seed 20261214]");
}
const matchesTarget = value => options.matchMode === "exact"
  ? targetPatterns.includes(value)
  : targetPatterns.some(target => value.includes(target));
const cwd = resolve(process.cwd());
function privatePath(path, label) {
  const full = resolve(path);
  if (full === cwd || full.startsWith(cwd + "/")) throw new Error(label + " must remain outside the Git checkout.");
  return full;
}
const input = privatePath(filePath, "Private observation data");
const controlPath = options.control ? privatePath(options.control, "Control observation data") : null;
const manifestPath = options.manifest ? privatePath(options.manifest, "Private G32 manifest") : null;
const closeoutPath = options.closeout ? privatePath(options.closeout, "Private G32 closeout") : null;
if (outputPath) privatePath(outputPath, "G18 output");
const sha = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
function load(path) {
  if (!existsSync(path)) throw new Error("File not found: " + path);
  return readFileSync(path, "utf8").split(/\r?\n/).filter(Boolean).map((line, i) => {
    try { return JSON.parse(line); } catch (e) { throw new Error("Invalid JSON line " + (i + 1) + ": " + e.message); }
  });
}
function verify(rows) {
  let previous = null;
  rows.forEach((row, i) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) throw new Error("Invalid record " + (i + 1));
    const { hash, ...body } = row;
    if (body.previous !== previous || sha(body) !== hash) throw new Error("Hash-chain mismatch at record " + (i + 1));
    if (body.version !== 1 || body.type !== "numerical_observation" ||
        !body.payload || typeof body.payload.value !== "string" ||
        typeof body.payload.observed_at !== "string" ||
        typeof body.payload.source_type !== "string" ||
        typeof body.payload.capture_method !== "string") throw new Error("Unsupported G17 record " + (i + 1));
    if (!Number.isFinite(Date.parse(body.payload.observed_at))) throw new Error("Invalid timestamp at record " + (i + 1));
    previous = hash;
  });
  return previous;
}
const countBy = (rows, fn) => {
  const m = new Map();
  for (const x of rows) { const k = fn(x); m.set(k, (m.get(k) || 0) + 1); }
  return [...m].map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || String(a.value).localeCompare(String(b.value)));
};
const root = (n) => String(1n + ((n - 1n) % 9n));
function rng(seed) {
  let s = seed >>> 0;
  return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function permutation(focal, control) {
  const strata = (rows) => {
    const m = new Map();
    for (const r of rows) {
      const k = r.payload.source_type + "\u001f" + r.payload.capture_method;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(matchesTarget(r.payload.value) ? 1 : 0);
    }
    return m;
  };
  const a = strata(focal), b = strata(control);
  const common = [...a.keys()].filter(k => b.has(k)).sort();
  if (!common.length) throw new Error("No shared source_type by capture_method strata.");
  const groups = common.map(k => ({ key:k, a:a.get(k), b:b.get(k), w:a.get(k).length+b.get(k).length }));
  const total = groups.reduce((s,g)=>s+g.w,0);
  const observedGroups = groups.map(g=>({ ah:g.a.reduce((s,x)=>s+x,0), bh:g.b.reduce((s,x)=>s+x,0) }));
  const stat = (gs) => groups.reduce((s,g,i)=>s+g.w/total*(gs[i].ah/g.a.length-gs[i].bh/g.b.length),0);
  const observed = stat(observedGroups), random = rng(options.seed);
  let extreme = 0;
  for (let d=0; d<options.permutations; d++) {
    const gs = groups.map(g=>{
      const labels=[...g.a,...g.b];
      for(let i=labels.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[labels[i],labels[j]]=[labels[j],labels[i]];}
      return {ah:labels.slice(0,g.a.length).reduce((s,x)=>s+x,0),bh:labels.slice(g.a.length).reduce((s,x)=>s+x,0)};
    });
    if(Math.abs(stat(gs))>=Math.abs(observed)-1e-15) extreme++;
  }
  const includedA=groups.reduce((s,g)=>s+g.a.length,0), includedB=groups.reduce((s,g)=>s+g.b.length,0);
  return {
    target_literal_substring:options.pattern,
    target_literals:targetPatterns,
    target_match_mode:options.matchMode,
    statistic:"weighted source/capture-stratified number-family hit-rate difference (focal minus control)",
    observed_rate_difference:observed,
    focal_records:focal.length, control_records:control.length,
    focal_records_in_shared_strata:includedA, control_records_in_shared_strata:includedB,
    excluded_focal_records:focal.length-includedA, excluded_control_records:control.length-includedB,
    excluded_strata:[...new Set([...a.keys(),...b.keys()])].filter(k=>!common.includes(k)).sort().map(k=>({source_type:k.split("\u001f")[0],capture_method:k.split("\u001f")[1]})),
    focal_pattern_hits:focal.filter(r=>matchesTarget(r.payload.value)).length,
    control_pattern_hits:control.filter(r=>matchesTarget(r.payload.value)).length,
    focal_target_hits_by_literal:targetPatterns.map(target=>({target,hits:focal.filter(r=>options.matchMode==="exact"?r.payload.value===target:r.payload.value.includes(target)).length})),
    control_target_hits_by_literal:targetPatterns.map(target=>({target,hits:control.filter(r=>options.matchMode==="exact"?r.payload.value===target:r.payload.value.includes(target)).length})),
    shared_strata:groups.map((g,i)=>({source_type:g.key.split("\u001f")[0],capture_method:g.key.split("\u001f")[1],focal_n:g.a.length,focal_hits:observedGroups[i].ah,control_n:g.b.length,control_hits:observedGroups[i].bh})),
    permutations:options.permutations, seed:options.seed, two_sided_p_value:(extreme+1)/(options.permutations+1),
    inference_conditions:[
      "Both logs must include every eligible sampled identifier under the same capture rules and comparable exposure.",
      "The target set and match mode must be predeclared; post-hoc selection inflates false-positive risk.",
      "Exact matching compares the entire original value; substring matching is a separate outcome and may match within longer identifiers.",
      "A family-level test does not establish enrichment for each individual token; token-specific claims require multiplicity correction.",
      "Only shared source_type/capture_method strata enter the statistic; excluded strata are reported.",
      "The test assumes exchangeability within strata. Temporal, geographic or repeated-source clustering may require block/cluster permutation.",
      "This is an observational focal/control comparison, not a randomized causal experiment.",
      "Correct for multiple testing when evaluating several patterns."
    ]
  };
}
function targetDependenceDiagnostics(focalRows, controlRows, literals, mode) {
  const matchSet = row => literals.filter(target =>
    mode === "exact" ? row.payload.value === target : row.payload.value.includes(target)
  );
  const summarize = rows => {
    const sets = rows.map(matchSet);
    const multi = sets.filter(set => set.length > 1).length;
    const pairs = [];
    for (let i = 0; i < literals.length; i += 1) {
      for (let j = i + 1; j < literals.length; j += 1) {
        const left = literals[i], right = literals[j];
        const cooccurrences = sets.filter(set => set.includes(left) && set.includes(right)).length;
        pairs.push({ left, right, cooccurrences });
      }
    }
    return {
      exposures: rows.length,
      multi_target_exposures: multi,
      multi_target_exposure_rate: rows.length ? multi / rows.length : null,
      pairwise_cooccurrences: pairs
    };
  };
  const literalContainmentPairs = [];
  for (let i = 0; i < literals.length; i += 1) {
    for (let j = i + 1; j < literals.length; j += 1) {
      const left = literals[i], right = literals[j];
      if (left.includes(right) || right.includes(left)) {
        literalContainmentPairs.push({ left, right, relation: "literal_substring_containment" });
      }
    }
  }
  return {
    unit: "one complete G17 value field (one exposure)",
    match_mode: mode,
    independence_assumed: false,
    literal_containment_pairs: literalContainmentPairs,
    focal: summarize(focalRows),
    control: summarize(controlRows)
  };
}

function analyze(rows, lastHash, controlRows, controlHash) {
  const obs = rows.map((r,i)=>({
    index:i, value:r.payload.value, source_type:r.payload.source_type,
    capture_method:r.payload.capture_method, time:new Date(r.payload.observed_at),
    numeric:/^\d+$/.test(r.payload.value)?BigInt(r.payload.value):null
  }));
  const strings = new Map();
  for (const x of obs) {
    const e=strings.get(x.value)||{value:x.value,count:0,sources:new Map(),times:[]};
    e.count++;e.sources.set(x.source_type,(e.sources.get(x.source_type)||0)+1);e.times.push(x.time);strings.set(x.value,e);
  }
  const repeated=[...strings.values()].filter(x=>x.count>1).map(x=>({
    value:x.value,count:x.count,source_types:[...x.sources].map(([value,count])=>({value,count})),
    first_observed_at:new Date(Math.min(...x.times)).toISOString(),last_observed_at:new Date(Math.max(...x.times)).toISOString()
  }));
  const nums=obs.filter(x=>x.numeric!==null), pairs=[];
  for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++){
    const a=nums[i],b=nums[j];if(a.value===b.value)continue;
    const diff=a.numeric>b.numeric?a.numeric-b.numeric:b.numeric-a.numeric, rel=[];
    if(diff===300n)rel.push("absolute_offset_300");
    if(diff>0n&&diff%9n===0n)rel.push("difference_multiple_of_9");
    if(String(a.numeric).split("").reverse().join("")===b.value||String(b.numeric).split("").reverse().join("")===a.value)rel.push("digit_reversal");
    if(root(a.numeric)===root(b.numeric))rel.push("same_decimal_digital_root");
    if(rel.length)pairs.push({first_index:a.index,first_value:a.value,first_source_type:a.source_type,second_index:b.index,second_value:b.value,second_source_type:b.source_type,absolute_difference:diff.toString(),relations:rel});
  }
  const chronological=[...obs].sort((a,b)=>a.time-b.time||a.index-b.index), intervals=[];
  const byValue=new Map();
  for(const x of chronological){if(!byValue.has(x.value))byValue.set(x.value,[]);byValue.get(x.value).push(x.time);}
  for(const [value,times] of byValue)for(let i=1;i<times.length;i++)intervals.push({value,from:times[i-1].toISOString(),to:times[i].toISOString(),elapsed_seconds:(times[i]-times[i-1])/1000});
  const hourly=countBy(obs,x=>x.time.toISOString().slice(0,13)+":00Z");
  const hits=Object.fromEntries(["3","6","9"].map(d=>[d,obs.filter(x=>x.value.includes(d)).length]));
  return {
    experiment:"LOGOS G18 — source-aware numerical observation analysis",
    status:controlRows?"source_stratified_focal_control_permutation":"descriptive_analysis_only",
    data_integrity:{valid_hash_chain:true,record_count:rows.length,last_hash:lastHash,control_record_count:controlRows?.length??null,control_hash_chain_valid:controlRows?true:null,control_last_hash:controlHash},
    record_window_utc:{first:chronological[0]?.time.toISOString()??null,last:chronological.at(-1)?.time.toISOString()??null},
    coverage:{
      source_types:countBy(obs,x=>x.source_type),capture_methods:countBy(obs,x=>x.capture_method),
      records_by_utc_hour:hourly,exact_unique_values:strings.size,numeric_only_values:nums.length,
      formatted_or_non_numeric_values:obs.length-nums.length
    },
    exact_recurrence:repeated,
    numeric_structure:{decimal_digital_root_counts:countBy(nums,x=>root(x.numeric)),literal_presence_of_digits:hits,pairwise_relationships:pairs},
    recurrence_intervals:intervals,
    conditional_pattern_test:controlRows?permutation(rows,controlRows):null,
    interpretation_protocol:{
      exact_strings_and_leading_zeros_preserved:true,owner_notes_context_and_interpretations_exported:false,
      descriptive_analysis_does_not_assign_physical_units:true,
      no_statistical_significance_claim_without_control_log:true,
      no_causal_or_symbolic_meaning_inferred:true,
      missing_opportunity_denominator:"Population inference requires a complete eligible-opportunity log and predeclared sampling protocol."
    }
  };
}
const rows=load(input), lastHash=verify(rows), controls=controlPath?load(controlPath):null, controlHash=controls?verify(controls):null;
if(command==="verify") console.log(JSON.stringify({valid:true,records:rows.length,last_hash:lastHash}));
else {
  const preregistrationGate = controls ? validateStudy({
    manifestPath,
    closeoutPath,
    focalPath: input,
    controlPath,
    targetLiterals: targetPatterns,
    matchMode: options.matchMode,
    repositoryRoot: process.cwd()
  }) : null;
  const report=analyze(rows,lastHash,controls,controlHash);
  if (preregistrationGate) {
    report.preregistration_gate = preregistrationGate;
    report.target_dependence_diagnostics = targetDependenceDiagnostics(rows, controls, targetPatterns, options.matchMode);
  }
  const text=JSON.stringify(report,null,2)+"\n";
  if(outputPath)writeFileSync(resolve(outputPath),text,{mode:0o600});
  console.log(text.trimEnd());
}
