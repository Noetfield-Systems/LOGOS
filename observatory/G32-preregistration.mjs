#!/usr/bin/env node
/**
 * G32 pre-registration and closeout gate for confirmatory G18 analyses.
 *
 * Private observation JSONL and manifests stay outside the repository.
 * Only a hash-only registration receipt is committed to LOGOS before the
 * observation windows begin.
 */
import {
  existsSync, mkdirSync, readFileSync, writeFileSync
} from "node:fs";
import { createHash } from "node:crypto";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const PROTOCOL_ID = "G32";
const REPO_FULL_NAME = "Noetfield-Systems/LOGOS";
const MATCH_ALGORITHM = "G18-literal-match-v1";
const DEPENDENCE_BY_MODE = {
  exact: "mutually_exclusive_per_exposure",
  substring: "overlap_allowed_no_independence_assumption"
};

const SOURCE_TYPES = new Set([
  "clock", "vehicle_plate", "building_number", "phone_number", "receipt",
  "address", "route_identifier", "document", "screen", "traffic_signal", "other"
]);
const CAPTURE_METHODS = new Set([
  "direct", "photograph", "video_frame", "transcription", "imported"
]);

export function canonicalJson(value) {
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort()
      .map(key => JSON.stringify(key) + ":" + canonicalJson(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}

export function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function isTimestamp(value) {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value));
}

function requireString(value, field) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(field + " must be a nonempty string.");
  }
}

function requireUniqueStringArray(value, field) {
  if (!Array.isArray(value) || value.length === 0 ||
      !value.every(x => typeof x === "string" && x.length > 0) ||
      new Set(value).size !== value.length) {
    throw new Error(field + " must be a nonempty array of unique strings.");
  }
}

function manifestCore(manifest) {
  const core = { ...manifest };
  delete core.registration_receipt;
  delete core.registered_at;
  delete core.manifest_sha256;
  return core;
}

function computeHashes(manifest) {
  const literals = [...manifest.target_literals].sort();
  const rule = {
    algorithm: MATCH_ALGORITHM,
    mode: manifest.match_mode,
    literals,
    normalization: "none",
    case_sensitive: true,
    standalone_token_boundary: manifest.match_mode === "exact"
  };
  return {
    target_set_sha256: sha256(canonicalJson(literals)),
    match_rule_sha256: sha256(canonicalJson(rule)),
    sampling_plan_sha256: sha256(canonicalJson(manifest.sampling_plan))
  };
}

function validateDraft(draft) {
  if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
    throw new Error("G32 draft must be a JSON object.");
  }
  if (draft.protocol_id !== PROTOCOL_ID) throw new Error("protocol_id must be G32.");
  requireString(draft.study_id, "study_id");
  if (draft.registered_at !== undefined && draft.registered_at !== null && !isTimestamp(draft.registered_at)) {
    throw new Error("registered_at must be an ISO-8601 timestamp with an explicit timezone.");
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(draft.study_id)) {
    throw new Error("study_id must be 3–80 safe filename characters.");
  }
  requireUniqueStringArray(draft.target_literals, "target_literals");
  if (draft.target_literals.some(x => x.length > 128)) {
    throw new Error("Each target literal must be at most 128 characters.");
  }
  if (!["exact", "substring"].includes(draft.match_mode)) {
    throw new Error("match_mode must be exact or substring.");
  }
  if (draft.target_dependence !== DEPENDENCE_BY_MODE[draft.match_mode]) {
    throw new Error("target_dependence must be explicitly declared as " +
      DEPENDENCE_BY_MODE[draft.match_mode] + " for this match_mode; independence is never inferred.");
  }
  if (!draft.windows || typeof draft.windows !== "object") {
    throw new Error("windows with focal and control definitions are required.");
  }
  for (const key of ["focal", "control"]) {
    const w = draft.windows[key];
    if (!w || typeof w !== "object") throw new Error("windows." + key + " is required.");
    requireString(w.window_id, "windows." + key + ".window_id");
    if (!isTimestamp(w.start_at) || !isTimestamp(w.end_at) ||
        Date.parse(w.end_at) <= Date.parse(w.start_at)) {
      throw new Error("windows." + key + " requires valid start_at/end_at timestamps.");
    }
  }
  const focalDuration = Date.parse(draft.windows.focal.end_at) - Date.parse(draft.windows.focal.start_at);
  const controlDuration = Date.parse(draft.windows.control.end_at) - Date.parse(draft.windows.control.start_at);
  if (Math.abs(focalDuration - controlDuration) > 1000) {
    throw new Error("Focal and control windows must have equal planned duration (±1 second).");
  }
  const sampling = draft.sampling_plan;
  if (!sampling || typeof sampling !== "object") throw new Error("sampling_plan is required.");
  requireString(sampling.eligible_exposure_definition, "sampling_plan.eligible_exposure_definition");
  requireUniqueStringArray(sampling.source_types, "sampling_plan.source_types");
  requireUniqueStringArray(sampling.capture_methods, "sampling_plan.capture_methods");
  if (sampling.source_types.some(x => !SOURCE_TYPES.has(x))) {
    throw new Error("sampling_plan.source_types contains an unsupported G17 source type.");
  }
  if (sampling.capture_methods.some(x => !CAPTURE_METHODS.has(x))) {
    throw new Error("sampling_plan.capture_methods contains an unsupported G17 capture method.");
  }
  if (typeof sampling.max_effort_relative_difference !== "number" ||
      !Number.isFinite(sampling.max_effort_relative_difference) ||
      sampling.max_effort_relative_difference < 0 ||
      sampling.max_effort_relative_difference > 0.25) {
    throw new Error("sampling_plan.max_effort_relative_difference must be between 0 and 0.25.");
  }
  requireString(draft.stopping_rule, "stopping_rule");
  requireString(draft.multiple_testing_plan, "multiple_testing_plan");
  return true;
}

function loadJson(path, label) {
  if (!existsSync(path)) throw new Error(label + " not found: " + path);
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error("Invalid " + label + " JSON: " + error.message);
  }
}

function loadAndVerifyLog(path, label) {
  if (!existsSync(path)) throw new Error(label + " log not found: " + path);
  const raw = readFileSync(path);
  const lines = raw.toString("utf8").split(/\r?\n/).filter(Boolean);
  const rows = lines.map((line, index) => {
    try { return JSON.parse(line); }
    catch (error) { throw new Error(label + " invalid JSON line " + (index + 1) + ": " + error.message); }
  });
  let previous = null;
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new Error(label + " invalid record shape on line " + (index + 1));
    }
    const { hash, ...body } = row;
    if (body.previous !== previous || sha256(JSON.stringify(body)) !== hash) {
      throw new Error(label + " G17 hash-chain mismatch on line " + (index + 1));
    }
    if (!body.payload || !isTimestamp(body.payload.observed_at) ||
        !isTimestamp(body.recorded_at) ||
        typeof body.payload.value !== "string" ||
        typeof body.payload.source_type !== "string" ||
        typeof body.payload.capture_method !== "string") {
      throw new Error(label + " missing required G17 provenance fields on line " + (index + 1));
    }
    if (Date.parse(body.recorded_at) < Date.parse(body.payload.observed_at)) {
      throw new Error(label + " recorded_at precedes observed_at on line " + (index + 1));
    }
    previous = hash;
  }
  return { rows, raw_sha256: sha256(raw), last_hash: previous };
}

function gitOutput(args, repositoryRoot) {
  try {
    return execFileSync("git", args, { cwd: repositoryRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (error) {
    const detail = error.stderr?.toString?.().trim();
    throw new Error("Git pre-registration receipt verification failed: " + (detail || error.message));
  }
}

function verifyGitReceipt(manifest, repositoryRoot) {
  const receipt = manifest.registration_receipt;
  if (!receipt || typeof receipt !== "object") {
    throw new Error("A sealed GitHub/Git commit pre-registration receipt is required for confirmatory analysis.");
  }
  if (receipt.repository_full_name !== REPO_FULL_NAME ||
      receipt.path !== manifest.registration_receipt_path ||
      receipt.manifest_sha256 !== manifest.manifest_sha256 ||
      typeof receipt.commit_sha !== "string" ||
      !/^[0-9a-f]{40}$/.test(receipt.commit_sha)) {
    throw new Error("registration_receipt does not match the prepared manifest.");
  }
  const path = receipt.path;
  if (path.startsWith("/") || path.split("/").includes("..")) {
    throw new Error("registration_receipt_path must be a safe repository-relative path.");
  }
  const committedText = gitOutput(["show", receipt.commit_sha + ":" + path], repositoryRoot);
  const committedReceipt = JSON.parse(committedText);
  if (committedReceipt.protocol_id !== PROTOCOL_ID ||
      committedReceipt.study_id !== manifest.study_id ||
      committedReceipt.manifest_sha256 !== manifest.manifest_sha256 ||
      committedReceipt.target_set_sha256 !== manifest.target_set_sha256 ||
      committedReceipt.match_rule_sha256 !== manifest.match_rule_sha256) {
    throw new Error("Committed hash-only receipt does not match the manifest.");
  }
  const commitAt = gitOutput(["show", "-s", "--format=%cI", receipt.commit_sha], repositoryRoot);
  if (!isTimestamp(commitAt)) throw new Error("Git commit has no valid committer timestamp.");
  if (receipt.commit_at && Date.parse(receipt.commit_at) !== Date.parse(commitAt)) {
    throw new Error("registration_receipt.commit_at does not match the Git commit timestamp.");
  }
  return { commit_at: commitAt, commit_sha: receipt.commit_sha };
}

function assertOutsideRepository(path, label, repositoryRoot) {
  const root = resolve(repositoryRoot);
  const full = resolve(path);
  const rel = relative(root, full);
  if (rel === "" || (!rel.startsWith(".." + sep) && rel !== ".." && !isAbsolute(rel))) {
    throw new Error(label + " must remain outside the Git checkout.");
  }
}

export function prepareManifest(draftPath, manifestPath, receiptOutputPath, repositoryRoot = process.cwd()) {
  assertOutsideRepository(draftPath, "Private G32 draft", repositoryRoot);
  assertOutsideRepository(manifestPath, "Private G32 manifest", repositoryRoot);
  const draft = loadJson(draftPath, "G32 draft");
  validateDraft(draft);
  const receiptPath = "observatory/preregistration-receipts/" + draft.study_id + ".json";
  const outRelative = relative(resolve(repositoryRoot), resolve(receiptOutputPath)).split(sep).join("/");
  if (outRelative !== receiptPath) {
    throw new Error("Receipt output must be exactly " + receiptPath + " inside the LOGOS checkout.");
  }
  const manifest = {
    schema_version: 1,
    ...draft,
    registered_at: null,
    prepared_at: new Date().toISOString(),
    match_algorithm: MATCH_ALGORITHM,
    registration_receipt_path: receiptPath,
    registration_receipt: null
  };
  Object.assign(manifest, computeHashes(manifest));
  manifest.manifest_sha256 = sha256(canonicalJson(manifestCore(manifest)));
  const receipt = {
    schema_version: 1,
    protocol_id: PROTOCOL_ID,
    study_id: manifest.study_id,
    manifest_sha256: manifest.manifest_sha256,
    target_set_sha256: manifest.target_set_sha256,
    match_rule_sha256: manifest.match_rule_sha256
  };
  mkdirSync(dirname(resolve(receiptOutputPath)), { recursive: true });
  writeFileSync(resolve(receiptOutputPath), JSON.stringify(receipt, null, 2) + "\n", { flag: "wx" });
  mkdirSync(dirname(resolve(manifestPath)), { recursive: true });
  writeFileSync(resolve(manifestPath), JSON.stringify(manifest, null, 2) + "\n", { flag: "wx" });
  return { manifest, receipt, receipt_path: receiptPath };
}

export function sealManifest(manifestPath, commitSha, repositoryRoot = process.cwd()) {
  const manifest = loadJson(manifestPath, "prepared G32 manifest");
  validateDraft(manifest);
  const hashes = computeHashes(manifest);
  for (const [key, value] of Object.entries(hashes)) {
    if (manifest[key] !== value) throw new Error(key + " mismatch; manifest or scoring rules changed after preparation.");
  }
  const expectedManifestHash = sha256(canonicalJson(manifestCore(manifest)));
  if (manifest.manifest_sha256 !== expectedManifestHash) {
    throw new Error("manifest_sha256 mismatch; manifest changed after preparation.");
  }
  const commitAt = gitOutput(["show", "-s", "--format=%cI", commitSha], repositoryRoot);
  if (!isTimestamp(commitAt)) throw new Error("Invalid Git commit timestamp.");
  if (!isTimestamp(commitAt)) throw new Error("Invalid Git registration commit timestamp.");
  const committedText = gitOutput(["show", commitSha + ":" + manifest.registration_receipt_path], repositoryRoot);
  const committedReceipt = JSON.parse(committedText);
  if (committedReceipt.protocol_id !== PROTOCOL_ID ||
      committedReceipt.study_id !== manifest.study_id ||
      committedReceipt.manifest_sha256 !== manifest.manifest_sha256 ||
      committedReceipt.target_set_sha256 !== manifest.target_set_sha256 ||
      committedReceipt.match_rule_sha256 !== manifest.match_rule_sha256) {
    throw new Error("The selected commit does not contain the matching hash-only receipt.");
  }
  for (const key of ["focal", "control"]) {
    if (Date.parse(commitAt) >= Date.parse(manifest.windows[key].start_at)) {
      throw new Error("Receipt commit must precede the " + key + " observation window.");
    }
  }
  manifest.registered_at = commitAt;
  manifest.registration_receipt = {
    repository_full_name: REPO_FULL_NAME,
    path: manifest.registration_receipt_path,
    commit_sha: commitSha,
    commit_at: commitAt,
    manifest_sha256: manifest.manifest_sha256
  };
  writeFileSync(resolve(manifestPath), JSON.stringify(manifest, null, 2) + "\n");
  return manifest.registration_receipt;
}

export function createCloseout(manifestPath, focalPath, controlPath, focalEffort, controlEffort, closeoutPath, captureComplete = false, closedAt = new Date().toISOString(), repositoryRoot = process.cwd()) {
  for (const [path, label] of [[manifestPath, "Private G32 manifest"], [focalPath, "Private focal log"], [controlPath, "Private control log"], [closeoutPath, "Private G32 closeout"]]) {
    assertOutsideRepository(path, label, repositoryRoot);
  }
  if (captureComplete !== true) {
    throw new Error("Closeout requires the explicit --capture-complete attestation that every eligible exposure was recorded.");
  }
  const manifest = loadJson(manifestPath, "sealed G32 manifest");
  const focal = loadAndVerifyLog(focalPath, "focal");
  const control = loadAndVerifyLog(controlPath, "control");
  const focalSeconds = Number(focalEffort), controlSeconds = Number(controlEffort);
  if (!Number.isFinite(focalSeconds) || focalSeconds <= 0 ||
      !Number.isFinite(controlSeconds) || controlSeconds <= 0) {
    throw new Error("Both actual observation-effort values must be positive seconds.");
  }
  const closeout = {
    schema_version: 1,
    protocol_id: PROTOCOL_ID,
    study_id: manifest.study_id,
    manifest_sha256: manifest.manifest_sha256,
    closed_at: closedAt,
    capture_complete: true,
    capture_attestation: "operator_attests_all_eligible_exposures_in_both_predeclared_windows_are_present",
    windows: {
      focal: {
        window_id: manifest.windows.focal.window_id,
        exposures_total: focal.rows.length,
        observation_effort_seconds: focalSeconds,
        log_sha256: focal.raw_sha256,
        last_record_hash: focal.last_hash
      },
      control: {
        window_id: manifest.windows.control.window_id,
        exposures_total: control.rows.length,
        observation_effort_seconds: controlSeconds,
        log_sha256: control.raw_sha256,
        last_record_hash: control.last_hash
      }
    }
  };
  mkdirSync(dirname(resolve(closeoutPath)), { recursive: true });
  writeFileSync(resolve(closeoutPath), JSON.stringify(closeout, null, 2) + "\n", { flag: "wx" });
  return closeout;
}

function strataSet(rows) {
  return [...new Set(rows.map(row =>
    row.payload.source_type + "\u001f" + row.payload.capture_method
  ))].sort();
}

export function validateStudy({ manifestPath, closeoutPath, focalPath, controlPath, targetLiterals, matchMode, repositoryRoot = process.cwd() }) {
  const manifest = loadJson(manifestPath, "G32 manifest");
  const closeout = loadJson(closeoutPath, "G32 closeout");
  validateDraft(manifest);
  if (manifest.match_algorithm !== MATCH_ALGORITHM) throw new Error("Unsupported match algorithm.");
  if (manifest.registration_receipt_path !== "observatory/preregistration-receipts/" + manifest.study_id + ".json") {
    throw new Error("Unexpected registration receipt path.");
  }
  const hashes = computeHashes(manifest);
  for (const [key, value] of Object.entries(hashes)) {
    if (manifest[key] !== value) throw new Error(key + " mismatch; target set, scoring rule or sampling plan changed.");
  }
  if (manifest.manifest_sha256 !== sha256(canonicalJson(manifestCore(manifest)))) {
    throw new Error("manifest_sha256 mismatch.");
  }
  if (manifest.target_dependence !== DEPENDENCE_BY_MODE[manifest.match_mode]) {
    throw new Error("Target dependence declaration does not match the scoring rule.");
  }
  if (manifest.match_mode !== matchMode ||
      canonicalJson([...manifest.target_literals].sort()) !== canonicalJson([...targetLiterals].sort())) {
    throw new Error("CLI target literals or match mode differ from the frozen pre-registration.");
  }
  if (!isTimestamp(manifest.registered_at)) throw new Error("Manifest registered_at timestamp is invalid.");
  const receipt = verifyGitReceipt(manifest, repositoryRoot);
  if (!isTimestamp(manifest.registered_at) ||
      Date.parse(manifest.registered_at) !== Date.parse(receipt.commit_at)) {
    throw new Error("Manifest registered_at must equal the sealed hash-only Git commit timestamp.");
  }
  const registeredAt = Date.parse(receipt.commit_at);
  const windows = manifest.windows;
  for (const key of ["focal", "control"]) {
    if (registeredAt >= Date.parse(windows[key].start_at)) {
      throw new Error("The hash-only pre-registration commit did not precede the " + key + " window.");
    }
  }
  const focalDuration = Date.parse(windows.focal.end_at) - Date.parse(windows.focal.start_at);
  const controlDuration = Date.parse(windows.control.end_at) - Date.parse(windows.control.start_at);
  if (Math.abs(focalDuration - controlDuration) > 1000) {
    throw new Error("Focal and control windows are not duration-matched.");
  }
  if (closeout.protocol_id !== PROTOCOL_ID ||
      closeout.study_id !== manifest.study_id ||
      closeout.manifest_sha256 !== manifest.manifest_sha256 ||
      closeout.capture_complete !== true ||
      closeout.capture_attestation !== "operator_attests_all_eligible_exposures_in_both_predeclared_windows_are_present") {
    throw new Error("Closeout identity, manifest hash or complete-capture attestation is invalid.");
  }
  if (!isTimestamp(closeout.closed_at) ||
      Date.parse(closeout.closed_at) < Math.max(Date.parse(windows.focal.end_at), Date.parse(windows.control.end_at))) {
    throw new Error("Closeout must occur after both observation windows have ended.");
  }
  const focal = loadAndVerifyLog(focalPath, "focal");
  const control = loadAndVerifyLog(controlPath, "control");
  const pairs = [
    ["focal", focal, focalPath],
    ["control", control, controlPath]
  ];
  for (const [key, loaded, path] of pairs) {
    const summary = closeout.windows?.[key];
    if (!summary || summary.window_id !== windows[key].window_id ||
        summary.exposures_total !== loaded.rows.length ||
        summary.log_sha256 !== loaded.raw_sha256 ||
        summary.last_record_hash !== loaded.last_hash) {
      throw new Error("Closeout exposures_total or log hash does not match the " + key + " log.");
    }
    if (typeof summary.observation_effort_seconds !== "number" ||
        !Number.isFinite(summary.observation_effort_seconds) ||
        summary.observation_effort_seconds <= 0) {
      throw new Error("Actual observation effort is missing for " + key + ".");
    }
    for (let i = 0; i < loaded.rows.length; i += 1) {
      const row = loaded.rows[i];
      const observedAt = Date.parse(row.payload.observed_at);
      const recordedAt = Date.parse(row.recorded_at);
      if (observedAt < Date.parse(windows[key].start_at) ||
          observedAt > Date.parse(windows[key].end_at)) {
        throw new Error(key + " record " + (i + 1) + " falls outside its predeclared observation window.");
      }
      if (recordedAt < registeredAt) {
        throw new Error(key + " record " + (i + 1) + " was recorded before the registration receipt.");
      }
      if (!manifest.sampling_plan.source_types.includes(row.payload.source_type) ||
          !manifest.sampling_plan.capture_methods.includes(row.payload.capture_method)) {
        throw new Error(key + " record " + (i + 1) + " uses an undeclared source/capture stratum.");
      }
    }
  }
  const effortFocal = closeout.windows.focal.observation_effort_seconds;
  const effortControl = closeout.windows.control.observation_effort_seconds;
  const effortDifference = Math.abs(effortFocal - effortControl) / Math.max(effortFocal, effortControl);
  if (effortDifference > manifest.sampling_plan.max_effort_relative_difference) {
    throw new Error("Focal/control observation effort exceeds the predeclared tolerance.");
  }
  const focalStrata = strataSet(focal.rows), controlStrata = strataSet(control.rows);
  if (canonicalJson(focalStrata) !== canonicalJson(controlStrata)) {
    throw new Error("Focal/control source_type × capture_method strata differ; confirmatory permutation is blocked.");
  }
  return {
    valid: true,
    status: "preregistered_confirmatory",
    protocol_id: PROTOCOL_ID,
    study_id: manifest.study_id,
    manifest_sha256: manifest.manifest_sha256,
    registration_commit_sha: receipt.commit_sha,
    registration_commit_at: receipt.commit_at,
    target_set_sha256: manifest.target_set_sha256,
    match_rule_sha256: manifest.match_rule_sha256,
    sampling_plan_sha256: manifest.sampling_plan_sha256,
    target_dependence: manifest.target_dependence,
    focal_exposures_total: focal.rows.length,
    control_exposures_total: control.rows.length,
    focal_effort_seconds: effortFocal,
    control_effort_seconds: effortControl,
    effort_relative_difference: effortDifference,
    strata: focalStrata,
    complete_capture_attested: true,
    limitation: "The capture-complete field is an operator attestation; software verifies counts, hashes, timestamps and declared strata but cannot independently observe omitted real-world exposures."
  };
}

function printUsage() {
  console.error(
    "Usage:\n" +
    "  node observatory/G32-preregistration.mjs prepare <draft.json> <private-manifest.json> <observatory/preregistration-receipts/<study_id>.json>\n" +
    "  node observatory/G32-preregistration.mjs seal <private-manifest.json> <receipt-commit-sha>\n" +
    "  node observatory/G32-preregistration.mjs closeout <private-manifest.json> <private-focal.jsonl> <private-control.jsonl> <focal-effort-seconds> <control-effort-seconds> --capture-complete <private-closeout.json>\n" +
    "  node observatory/G32-preregistration.mjs validate <private-manifest.json> <private-closeout.json> <private-focal.jsonl> <private-control.jsonl>"
  );
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "prepare" && args.length === 3) {
    const result = prepareManifest(args[0], args[1], args[2]);
    console.log(JSON.stringify({
      prepared: true,
      study_id: result.manifest.study_id,
      manifest_sha256: result.manifest.manifest_sha256,
      target_set_sha256: result.manifest.target_set_sha256,
      match_rule_sha256: result.manifest.match_rule_sha256,
      commit_receipt_path: result.receipt_path,
      next_step: "Commit only the hash-only receipt file before either window starts, then run seal with that commit SHA."
    }, null, 2));
    return;
  }
  if (command === "seal" && args.length === 2) {
    const receipt = sealManifest(args[0], args[1]);
    console.log(JSON.stringify({ sealed: true, registration_receipt: receipt }, null, 2));
    return;
  }
  if (command === "closeout" && args.length === 7 && args[5] === "--capture-complete") {
    const closeout = createCloseout(args[0], args[1], args[2], args[3], args[4], args[6], true);
    console.log(JSON.stringify({
      closeout_created: true,
      study_id: closeout.study_id,
      focal_exposures_total: closeout.windows.focal.exposures_total,
      control_exposures_total: closeout.windows.control.exposures_total
    }, null, 2));
    return;
  }
  if (command === "validate" && args.length === 4) {
    const manifest = loadJson(args[0], "G32 manifest");
    const result = validateStudy({
      manifestPath: args[0], closeoutPath: args[1], focalPath: args[2], controlPath: args[3],
      targetLiterals: manifest.target_literals, matchMode: manifest.match_mode
    });
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  printUsage();
  process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(); }
  catch (error) {
    console.error("G32 pre-registration gate: " + error.message);
    process.exitCode = 1;
  }
}
