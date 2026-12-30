#!/usr/bin/env node
/**
 * G34-B ambient-number study.
 * Uses complete G17 logs, exact targets 111/1111, pseudonymous cluster units,
 * stratified cluster-label permutation and cluster bootstrap.
 * All private source logs, manifests and outputs remain outside Git.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, relative, resolve, sep, isAbsolute } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const PROTOCOL_ID = 'G34';
export const STREAM = 'G34-B-ambient';
export const TARGETS = Object.freeze(['111', '1111']);
const REPO_FULL_NAME = 'Noetfield-Systems/LOGOS';
const SOURCE_TYPES = new Set([
  'clock','vehicle_plate','building_number','phone_number','receipt',
  'address','route_identifier','document','screen','traffic_signal','other'
]);
const CAPTURE_METHODS = new Set(['direct','photograph','video_frame','transcription','imported']);

export function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort()
      .map(key => JSON.stringify(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}
export function sha256(value) { return createHash('sha256').update(value).digest('hex'); }
function hashObject(value) { return sha256(canonicalJson(value)); }
function isTimestamp(value) {
  return typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value));
}
function requireString(value, field) {
  if (typeof value !== 'string' || value.trim().length === 0) throw new Error(field + ' must be a nonempty string.');
}
function uniqueStrings(value, field, allowed) {
  if (!Array.isArray(value) || value.length === 0 ||
      !value.every(item => typeof item === 'string' && item.length > 0) ||
      new Set(value).size !== value.length) throw new Error(field + ' must be a nonempty unique string array.');
  if (allowed && value.some(item => !allowed.has(item))) throw new Error(field + ' contains an unsupported G17 category.');
}
function privatePath(path, label, root) {
  const full = resolve(path), rel = relative(resolve(root), full);
  if (rel === '' || (!rel.startsWith('..' + sep) && rel !== '..' && !isAbsolute(rel))) {
    throw new Error(label + ' must remain outside the Git checkout.');
  }
  return full;
}
function readJson(path, label) {
  if (!existsSync(path)) throw new Error(label + ' not found: ' + path);
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (error) { throw new Error('Invalid ' + label + ' JSON: ' + error.message); }
}
function validateStudyId(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(id)) {
    throw new Error('study_id must contain 3–80 safe filename characters.');
  }
}
function validateWindow(window, label) {
  if (!window || !isTimestamp(window.start_at) || !isTimestamp(window.end_at) ||
      Date.parse(window.end_at) <= Date.parse(window.start_at)) {
    throw new Error(label + ' requires valid ISO-8601 start_at and end_at.');
  }
  return Date.parse(window.end_at) - Date.parse(window.start_at);
}
function validateConfig(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('G34-B config must be an object.');
  if (config.protocol_id !== PROTOCOL_ID || config.stream !== STREAM) throw new Error('protocol_id/stream must identify G34-B.');
  validateStudyId(config.study_id);
  if (canonicalJson(config.target_literals) !== canonicalJson(TARGETS)) {
    throw new Error('G34-B primary target_literals are fixed as ["111","1111"] in this protocol version.');
  }
  if (config.primary_match_mode !== 'exact') throw new Error('G34-B primary_match_mode must be exact.');
  const focalDuration = validateWindow(config.windows?.focal, 'windows.focal');
  const controlDuration = validateWindow(config.windows?.control, 'windows.control');
  if (Math.abs(focalDuration - controlDuration) > 1000) throw new Error('Focal and control windows must have equal duration (±1 second).');
  const plan = config.sampling_plan;
  requireString(plan?.eligible_exposure_definition, 'sampling_plan.eligible_exposure_definition');
  requireString(plan?.cluster_unit_definition, 'sampling_plan.cluster_unit_definition');
  if (plan.cluster_tag_policy !== 'one_pseudonymous_cluster_tag_per_record') {
    throw new Error('cluster_tag_policy must be one_pseudonymous_cluster_tag_per_record.');
  }
  uniqueStrings(plan.source_types, 'sampling_plan.source_types', SOURCE_TYPES);
  uniqueStrings(plan.capture_methods, 'sampling_plan.capture_methods', CAPTURE_METHODS);
  if (typeof plan.max_effort_relative_difference !== 'number' ||
      !Number.isFinite(plan.max_effort_relative_difference) ||
      plan.max_effort_relative_difference < 0 || plan.max_effort_relative_difference > 0.25) {
    throw new Error('max_effort_relative_difference must be between 0 and 0.25.');
  }
  if (!Number.isSafeInteger(config.permutations) || config.permutations < 1000 || config.permutations > 100000) {
    throw new Error('permutations must be an integer from 1000 through 100000.');
  }
  if (!Number.isSafeInteger(config.bootstrap_replicates) || config.bootstrap_replicates < 1000 || config.bootstrap_replicates > 50000) {
    throw new Error('bootstrap_replicates must be an integer from 1000 through 50000.');
  }
  if (!Number.isSafeInteger(config.analysis_seed) || config.analysis_seed < 0 || config.analysis_seed > 0xffffffff) {
    throw new Error('analysis_seed must be a 32-bit unsigned integer.');
  }
  requireString(config.stopping_rule, 'stopping_rule');
  requireString(config.multiple_testing_plan, 'multiple_testing_plan');
  return true;
}
function manifestCore(manifest) {
  const core = { ...manifest };
  delete core.manifest_sha256; delete core.registered_at; delete core.registration_receipt;
  return core;
}
export function prepareAmbientStudy(configPath, manifestPath, repositoryRoot = process.cwd()) {
  privatePath(configPath, 'Private G34-B config', repositoryRoot);
  privatePath(manifestPath, 'Private G34-B manifest', repositoryRoot);
  const config = readJson(configPath, 'G34-B config');
  validateConfig(config);
  const receiptPath = 'observatory/preregistration-receipts/G34B-' + config.study_id + '.json';
  const manifest = {
    schema_version: 1,
    protocol_id: PROTOCOL_ID,
    stream: STREAM,
    ...config,
    receipt_path: receiptPath,
    prepared_at: new Date().toISOString(),
    registered_at: null,
    registration_receipt: null
  };
  manifest.manifest_sha256 = hashObject(manifestCore(manifest));
  const receipt = {
    schema_version: 1,
    protocol_id: PROTOCOL_ID,
    stream: STREAM,
    study_id: manifest.study_id,
    manifest_sha256: manifest.manifest_sha256,
    target_literals: TARGETS,
    primary_match_mode: 'exact'
  };
  const receiptFullPath = resolve(repositoryRoot, receiptPath);
  mkdirSync(dirname(receiptFullPath), { recursive: true });
  writeFileSync(receiptFullPath, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
  mkdirSync(dirname(resolve(manifestPath)), { recursive: true });
  writeFileSync(resolve(manifestPath), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  return { manifest, receipt, receipt_path: receiptPath };
}
function gitOutput(args, root) {
  try { return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim(); }
  catch (error) { throw new Error('G34-B Git receipt verification failed: ' + (error.stderr?.toString?.().trim() || error.message)); }
}
export function sealAmbientStudy(manifestPath, commitSha, repositoryRoot = process.cwd()) {
  privatePath(manifestPath, 'Private G34-B manifest', repositoryRoot);
  const manifest = readJson(manifestPath, 'G34-B manifest');
  if (manifest.protocol_id !== PROTOCOL_ID || manifest.stream !== STREAM ||
      manifest.manifest_sha256 !== hashObject(manifestCore(manifest))) throw new Error('G34-B manifest integrity check failed.');
  if (!/^[0-9a-f]{40}$/i.test(commitSha)) throw new Error('commit SHA must be a full Git SHA.');
  const receipt = JSON.parse(gitOutput(['show', commitSha + ':' + manifest.receipt_path], repositoryRoot));
  if (receipt.protocol_id !== PROTOCOL_ID || receipt.stream !== STREAM ||
      receipt.study_id !== manifest.study_id || receipt.manifest_sha256 !== manifest.manifest_sha256 ||
      canonicalJson(receipt.target_literals) !== canonicalJson(TARGETS) || receipt.primary_match_mode !== 'exact') {
    throw new Error('Committed G34-B receipt does not match the private manifest.');
  }
  const commitAt = gitOutput(['show','-s','--format=%cI',commitSha], repositoryRoot);
  if (!isTimestamp(commitAt) || Date.parse(commitAt) >= Math.min(
    Date.parse(manifest.windows.focal.start_at), Date.parse(manifest.windows.control.start_at))) {
    throw new Error('G34-B receipt commit must precede both observation windows.');
  }
  manifest.registered_at = commitAt;
  manifest.registration_receipt = {
    repository_full_name: REPO_FULL_NAME,
    path: manifest.receipt_path,
    commit_sha: commitSha,
    commit_at: commitAt,
    manifest_sha256: manifest.manifest_sha256
  };
  writeFileSync(resolve(manifestPath), JSON.stringify(manifest, null, 2) + '\n');
  return manifest.registration_receipt;
}
function loadAndVerifyG17(path, label) {
  if (!existsSync(path)) throw new Error(label + ' G17 log not found.');
  const raw = readFileSync(path);
  const lines = raw.toString('utf8').split(/\r?\n/).filter(Boolean);
  const rows = lines.map((line, index) => {
    try { return JSON.parse(line); }
    catch (error) { throw new Error(label + ' invalid JSON on line ' + (index + 1) + ': ' + error.message); }
  });
  let previous = null;
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error(label + ' invalid G17 record shape.');
    const { hash, ...body } = row;
    if (body.previous !== previous || sha256(JSON.stringify(body)) !== hash) throw new Error(label + ' G17 hash-chain mismatch on line ' + (i + 1));
    const p = body.payload;
    if (body.version !== 1 || body.type !== 'numerical_observation' ||
        !isTimestamp(body.recorded_at) || !p || !isTimestamp(p.observed_at) ||
        typeof p.value !== 'string' || typeof p.source_type !== 'string' ||
        typeof p.capture_method !== 'string' || !Array.isArray(p.related_tags)) {
      throw new Error(label + ' unsupported G17 schema or missing related_tags on line ' + (i + 1));
    }
    if (Date.parse(body.recorded_at) < Date.parse(p.observed_at)) throw new Error(label + ' recorded_at precedes observed_at.');
    previous = hash;
  }
  return { rows, raw_sha256: sha256(raw), last_hash: previous };
}
function extractClusterId(payload) {
  const tags = payload.related_tags.filter(tag => typeof tag === 'string' && tag.startsWith('g34-cluster:'));
  if (tags.length !== 1) throw new Error('Every eligible G34-B record must have exactly one g34-cluster:<opaque-id> related_tag.');
  const id = tags[0].slice('g34-cluster:'.length);
  if (!/^[A-Za-z0-9._-]{1,48}$/.test(id)) throw new Error('G34 cluster tags must be opaque, non-identifying tokens.');
  return id;
}
function rowsWithinWindow(rows, window, label, plan) {
  const allowedSources = new Set(plan.source_types), allowedCaptures = new Set(plan.capture_methods);
  const start = Date.parse(window.start_at), end = Date.parse(window.end_at);
  for (const row of rows) {
    const p = row.payload;
    const time = Date.parse(p.observed_at);
    if (time < start || time >= end) throw new Error(label + ' contains a record outside its registered window.');
    if (!allowedSources.has(p.source_type) || !allowedCaptures.has(p.capture_method)) {
      throw new Error(label + ' contains a source/capture type outside the preregistered sampling plan.');
    }
    extractClusterId(p);
  }
  return rows;
}
function closeoutCore(closeout) {
  return closeout;
}
export function createAmbientCloseout(manifestPath, focalPath, controlPath, focalEffortSeconds,
  controlEffortSeconds, closeoutPath, captureComplete = false, repositoryRoot = process.cwd(), closedAt = new Date().toISOString()) {
  for (const [path,label] of [[manifestPath,'Private G34-B manifest'],[focalPath,'Private focal G17 log'],
    [controlPath,'Private control G17 log'],[closeoutPath,'Private G34-B closeout']]) privatePath(path,label,repositoryRoot);
  if (captureComplete !== true) throw new Error('G34-B closeout requires explicit complete-capture attestation.');
  const manifest = readJson(manifestPath,'G34-B manifest');
  validateConfig(manifest);
  validateManifestAndReceipt(manifest,repositoryRoot);
  if (!isTimestamp(closedAt) || Date.parse(closedAt) < Math.max(
    Date.parse(manifest.windows.focal.end_at), Date.parse(manifest.windows.control.end_at))) {
    throw new Error('Closeout must occur after both registered windows end.');
  }
  const focalEffort = Number(focalEffortSeconds), controlEffort = Number(controlEffortSeconds);
  if (!Number.isFinite(focalEffort) || focalEffort <= 0 || !Number.isFinite(controlEffort) || controlEffort <= 0) {
    throw new Error('Both actual effort values must be positive seconds.');
  }
  const focal = loadAndVerifyG17(focalPath,'focal');
  const control = loadAndVerifyG17(controlPath,'control');
  rowsWithinWindow(focal.rows,manifest.windows.focal,'focal',manifest.sampling_plan);
  rowsWithinWindow(control.rows,manifest.windows.control,'control',manifest.sampling_plan);
  const closeout = {
    schema_version: 1,
    protocol_id: PROTOCOL_ID,
    stream: STREAM,
    study_id: manifest.study_id,
    manifest_sha256: manifest.manifest_sha256,
    focal: { records: focal.rows.length, effort_seconds: focalEffort, log_sha256: focal.raw_sha256, last_hash: focal.last_hash },
    control: { records: control.rows.length, effort_seconds: controlEffort, log_sha256: control.raw_sha256, last_hash: control.last_hash },
    capture_complete: true,
    capture_attestation: 'operator_attests_all_eligible_exposures_in_both_registered_windows_are_present',
    closed_at: closedAt
  };
  writeFileSync(resolve(closeoutPath),JSON.stringify(closeout,null,2)+'\n',{flag:'wx'});
  return closeout;
}
function mulberry32(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function validateClusterIsolation(focalRows, controlRows) {
  const allocation = new Map();
  for (const [window, rows] of [['focal', focalRows], ['control', controlRows]]) {
    for (const row of rows) {
      const id = extractClusterId(row.payload);
      const stratum = row.payload.source_type + '\u001f' + row.payload.capture_method;
      const value = window + '\u001f' + stratum;
      if (allocation.has(id) && allocation.get(id) !== value) {
        throw new Error('Each pseudonymous cluster tag must belong to exactly one window and one source/capture stratum; use a new tag or a paired design.');
      }
      allocation.set(id, value);
    }
  }
  return true;
}
function aggregateClusters(rows, windowId) {
  const clusters = new Map();
  for (const row of rows) {
    const p = row.payload;
    const id = p.source_type + '\u001f' + p.capture_method + '\u001f' + extractClusterId(p);
    if (!clusters.has(id)) clusters.set(id, {
      cluster_key: id, source_type: p.source_type, capture_method: p.capture_method,
      exposures: 0, exact_hits: 0, substring_hits: 0, hits_111: 0, hits_1111: 0
    });
    const c = clusters.get(id);
    c.exposures += 1;
    const exact111 = p.value === '111', exact1111 = p.value === '1111';
    const substring111 = p.value.includes('111'), substring1111 = p.value.includes('1111');
    if (exact111 || exact1111) c.exact_hits += 1;
    if (substring111 || substring1111) c.substring_hits += 1;
    if (exact111) c.hits_111 += 1;
    if (exact1111) c.hits_1111 += 1;
  }
  return [...clusters.values()];
}
function summarizeRows(rows) {
  const exact111 = rows.filter(row => row.payload.value === '111').length;
  const exact1111 = rows.filter(row => row.payload.value === '1111').length;
  const substring111 = rows.filter(row => row.payload.value.includes('111')).length;
  const substring1111 = rows.filter(row => row.payload.value.includes('1111')).length;
  const multiSubstring = rows.filter(row => row.payload.value.includes('111') && row.payload.value.includes('1111')).length;
  return {
    exposures: rows.length,
    exact_111: exact111,
    exact_1111: exact1111,
    exact_family_hits: exact111 + exact1111,
    exact_family_rate: rows.length ? (exact111 + exact1111) / rows.length : null,
    substring_111: substring111,
    substring_1111: substring1111,
    substring_any: rows.filter(row => row.payload.value.includes('111') || row.payload.value.includes('1111')).length,
    records_matching_both_substrings: multiSubstring
  };
}
function rateDifference(strata) {
  const total = strata.reduce((sum,s)=>sum+s.focal.reduce((n,c)=>n+c.exposures,0)+s.control.reduce((n,c)=>n+c.exposures,0),0);
  return strata.reduce((sum,s)=>{
    const af=s.focal.reduce((n,c)=>n+c.exact_hits,0), an=s.focal.reduce((n,c)=>n+c.exposures,0);
    const bf=s.control.reduce((n,c)=>n+c.exact_hits,0), bn=s.control.reduce((n,c)=>n+c.exposures,0);
    const weight=(an+bn)/total;
    return sum+weight*(af/an-bf/bn);
  },0);
}
function shuffle(array, random) {
  const out=[...array];
  for(let i=out.length-1;i>0;i-=1){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
function resample(array, count, random) {
  return Array.from({length:count},()=>array[Math.floor(random()*array.length)]);
}
function percentile(values, q) {
  const sorted=[...values].sort((a,b)=>a-b);
  const index=(sorted.length-1)*q, low=Math.floor(index), high=Math.ceil(index);
  return sorted[low]+(sorted[high]-sorted[low])*(index-low);
}
function clusterResult(clusters, focalRows, controlRows, effortA, effortB, manifest) {
  const strataKeys=[...new Set(clusters.map(c=>c.source_type+'\u001f'+c.capture_method))].sort();
  const used=[], excluded=[];
  for(const key of strataKeys){
    const a=clusters.filter(c=>c.window==='focal' && c.source_type+'\u001f'+c.capture_method===key);
    const b=clusters.filter(c=>c.window==='control' && c.source_type+'\u001f'+c.capture_method===key);
    if(a.length<2 || b.length<2) excluded.push({source_type:key.split('\u001f')[0],capture_method:key.split('\u001f')[1],
      focal_clusters:a.length,control_clusters:b.length,reason:'at least two independent clusters in each window are required'});
    else used.push({key,focal:a,control:b});
  }
  const effortDifference=Math.abs(effortA-effortB)/Math.max(effortA,effortB);
  const effortAllowed=effortDifference<=manifest.sampling_plan.max_effort_relative_difference;
  const enough=used.length>0;
  const primaryEligible=enough && effortAllowed;
  if(!primaryEligible) return {
    status: !enough ? 'descriptive_only_insufficient_independent_clusters' : 'descriptive_only_effort_mismatch',
    inference_eligible:false, effort_relative_difference:effortDifference, effort_limit:manifest.sampling_plan.max_effort_relative_difference,
    strata_used:[], strata_excluded:excluded, observed_rate_difference:null, permutation_p_value:null,
    cluster_bootstrap_95_percent_interval:null
  };
  const observed=rateDifference(used);
  const random=mulberry32(manifest.analysis_seed);
  let extreme=0;
  for(let p=0;p<manifest.permutations;p+=1){
    const permuted=used.map(s=>{
      const all=shuffle([...s.focal.map(c=>({...c,window:'focal'})),...s.control.map(c=>({...c,window:'control'}))],random);
      return {...s,focal:all.slice(0,s.focal.length),control:all.slice(s.focal.length)};
    });
    const statistic=rateDifference(permuted);
    if(Math.abs(statistic)>=Math.abs(observed)-1e-15) extreme+=1;
  }
  const bootstrapRandom=mulberry32((manifest.analysis_seed ^ 0x9e3779b9)>>>0);
  const boot=[];
  for(let b=0;b<manifest.bootstrap_replicates;b+=1){
    const sampled=used.map(s=>({...s,
      focal:resample(s.focal,s.focal.length,bootstrapRandom),
      control:resample(s.control,s.control.length,bootstrapRandom)
    }));
    boot.push(rateDifference(sampled));
  }
  return {
    status:'cluster_level_observational_permutation',
    inference_eligible:true,
    effort_relative_difference:effortDifference,
    effort_limit:manifest.sampling_plan.max_effort_relative_difference,
    observed_rate_difference:observed,
    permutation_p_value_two_sided:(extreme+1)/(manifest.permutations+1),
    permutations:manifest.permutations,
    bootstrap_replicates:manifest.bootstrap_replicates,
    cluster_bootstrap_95_percent_interval:[percentile(boot,0.025),percentile(boot,0.975)],
    strata_used:used.map(s=>({
      source_type:s.key.split('\u001f')[0],capture_method:s.key.split('\u001f')[1],
      focal_clusters:s.focal.length,control_clusters:s.control.length,
      focal_exposures:s.focal.reduce((n,c)=>n+c.exposures,0),
      control_exposures:s.control.reduce((n,c)=>n+c.exposures,0)
    })),
    strata_excluded:excluded,
    null_assumption:'Independent source clusters are exchangeable between focal and control windows within each source_type x capture_method stratum under the null. This is observational, not randomized treatment assignment.'
  };
}
function validateManifestAndReceipt(manifest, root) {
  if(manifest.protocol_id!==PROTOCOL_ID || manifest.stream!==STREAM ||
    manifest.manifest_sha256!==hashObject(manifestCore(manifest))) throw new Error('Invalid or modified G34-B manifest.');
  const receipt=manifest.registration_receipt;
  if(!receipt || receipt.repository_full_name!==REPO_FULL_NAME ||
    receipt.path!==manifest.receipt_path || receipt.manifest_sha256!==manifest.manifest_sha256) {
    throw new Error('G34-B pre-registration receipt is missing or invalid.');
  }
  const committed=JSON.parse(gitOutput(['show',receipt.commit_sha+':'+receipt.path],root));
  if(committed.protocol_id!==PROTOCOL_ID || committed.stream!==STREAM ||
    committed.study_id!==manifest.study_id || committed.manifest_sha256!==manifest.manifest_sha256) {
    throw new Error('Committed G34-B receipt does not match the manifest.');
  }
  const commitAt=gitOutput(['show','-s','--format=%cI',receipt.commit_sha],root);
  if(!isTimestamp(commitAt) || Date.parse(commitAt)!==Date.parse(receipt.commit_at) ||
    Date.parse(commitAt)!==Date.parse(manifest.registered_at) ||
    Date.parse(commitAt)>=Math.min(Date.parse(manifest.windows.focal.start_at),Date.parse(manifest.windows.control.start_at))) {
    throw new Error('G34-B receipt timestamp does not precede both registered windows.');
  }
}
export function analyzeAmbientStudy(manifestPath,focalPath,controlPath,closeoutPath,repositoryRoot=process.cwd()) {
  for(const [path,label] of [[manifestPath,'Private G34-B manifest'],[focalPath,'Private focal G17 log'],
    [controlPath,'Private control G17 log'],[closeoutPath,'Private G34-B closeout']]) privatePath(path,label,repositoryRoot);
  const manifest=readJson(manifestPath,'G34-B manifest');
  validateConfig(manifest);
  validateManifestAndReceipt(manifest,repositoryRoot);
  const focal=loadAndVerifyG17(focalPath,'focal'), control=loadAndVerifyG17(controlPath,'control');
  const closeout=readJson(closeoutPath,'G34-B closeout');
  if(closeout.protocol_id!==PROTOCOL_ID || closeout.stream!==STREAM ||
    closeout.study_id!==manifest.study_id || closeout.manifest_sha256!==manifest.manifest_sha256 ||
    closeout.focal.log_sha256!==focal.raw_sha256 || closeout.control.log_sha256!==control.raw_sha256 ||
    closeout.focal.records!==focal.rows.length || closeout.control.records!==control.rows.length ||
    closeout.capture_complete!==true ||
    closeout.capture_attestation!=='operator_attests_all_eligible_exposures_in_both_registered_windows_are_present' ||
    !isTimestamp(closeout.closed_at) ||
    Date.parse(closeout.closed_at)<Math.max(Date.parse(manifest.windows.focal.end_at),Date.parse(manifest.windows.control.end_at)) ||
    !Number.isFinite(closeout.focal.effort_seconds) || closeout.focal.effort_seconds<=0 ||
    !Number.isFinite(closeout.control.effort_seconds) || closeout.control.effort_seconds<=0 ||
    closeout.focal.last_hash!==focal.last_hash || closeout.control.last_hash!==control.last_hash) {
    throw new Error('G34-B closeout does not match manifest and raw G17 logs.');
  }
  rowsWithinWindow(focal.rows,manifest.windows.focal,'focal',manifest.sampling_plan);
  rowsWithinWindow(control.rows,manifest.windows.control,'control',manifest.sampling_plan);
  validateClusterIsolation(focal.rows,control.rows);
  const a=aggregateClusters(focal.rows,'focal'), b=aggregateClusters(control.rows,'control');
  const keysA=new Set(a.map(c=>c.cluster_key)), keysB=new Set(b.map(c=>c.cluster_key));
  for(const key of keysA) if(keysB.has(key)) throw new Error('The same pseudonymous source cluster appears in both windows; use a paired protocol instead.');
  const clusters=[...a.map(c=>({...c,window:'focal'})),...b.map(c=>({...c,window:'control'}))];
  const effortA=closeout.focal.effort_seconds, effortB=closeout.control.effort_seconds;
  const statsA=summarizeRows(focal.rows), statsB=summarizeRows(control.rows);
  const cluster=clusterResult(clusters,focal.rows,control.rows,effortA,effortB,manifest);
  return {
    protocol_id:PROTOCOL_ID,
    stream:STREAM,
    study_id:manifest.study_id,
    status:cluster.status,
    target_literals:TARGETS,
    primary_match_mode:'exact',
    focal:statsA,
    control:statsB,
    focal_effort_seconds:effortA,
    control_effort_seconds:effortB,
    cluster_analysis:cluster,
    interpretation_boundary:'The permutation comparison tests an observational, cluster-level difference under the specified exchangeability assumption. It does not establish causation, external messages, manifestation, a shared information field or physical energy.',
    privacy:'No original number strings, raw records, cluster identifiers or private notes are included in this report.'
  };
}
export function appendG17ChainRecord(existingRows,payload,recordedAt=new Date().toISOString()) {
  const previous=existingRows.length?existingRows[existingRows.length-1].hash:null;
  const body={version:1,type:'numerical_observation',recorded_at:recordedAt,previous,payload};
  return {...body,hash:sha256(JSON.stringify(body))};
}
export function analyzeG34BData(focalRows,controlRows,manifest,effortA,effortB) {
  rowsWithinWindow(focalRows,manifest.windows.focal,'focal',manifest.sampling_plan);
  rowsWithinWindow(controlRows,manifest.windows.control,'control',manifest.sampling_plan);
  validateClusterIsolation(focalRows,controlRows);
  const a=aggregateClusters(focalRows,'focal'),b=aggregateClusters(controlRows,'control');
  const keysA=new Set(a.map(c=>c.cluster_key)),keysB=new Set(b.map(c=>c.cluster_key));
  for(const key of keysA) if(keysB.has(key)) throw new Error('Same cluster appears in focal and control.');
  const cluster=clusterResult([...a.map(c=>({...c,window:'focal'})),...b.map(c=>({...c,window:'control'}))],
    focalRows,controlRows,effortA,effortB,manifest);
  return {focal:summarizeRows(focalRows),control:summarizeRows(controlRows),cluster_analysis:cluster};
}
function usage() {
  return [
    'G34-B ambient study',
    '  prepare <private-config.json> <private-manifest.json> <repo-root>',
    '  seal <private-manifest.json> <receipt-commit-sha> <repo-root>',
    '  closeout <manifest> <focal-g17.jsonl> <control-g17.jsonl> <effort-focal-sec> <effort-control-sec> <closeout> <repo-root> --capture-complete',
    '  analyze <manifest> <focal-g17.jsonl> <control-g17.jsonl> <closeout> <repo-root> <private-report.json>'
  ].join('\n');
}
function cli() {
  const [command,...args]=process.argv.slice(2);
  let output;
  if(command==='prepare' && args.length===3) output=prepareAmbientStudy(args[0],args[1],args[2]);
  else if(command==='seal' && args.length===3) output=sealAmbientStudy(args[0],args[1],args[2]);
  else if(command==='closeout' && args.length===8 && args[7]==='--capture-complete') {
    output=createAmbientCloseout(args[0],args[1],args[2],Number(args[3]),Number(args[4]),args[5],true,args[6]);
  } else if(command==='analyze' && args.length===6) {
    output=analyzeAmbientStudy(args[0],args[1],args[2],args[3],args[4]);
    privatePath(args[5],'Private G34-B analysis report',process.cwd());
    writeFileSync(resolve(args[5]),JSON.stringify(output,null,2)+'\n',{flag:'wx'});
  } else throw new Error(usage());
  process.stdout.write(JSON.stringify(output,null,2)+'\n');
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try{cli();}catch(error){process.stderr.write(error.message+'\n');process.exitCode=1;}
}
