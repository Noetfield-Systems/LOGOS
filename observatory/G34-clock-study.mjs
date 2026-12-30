#!/usr/bin/env node
/**
 * G34-A clock observation instrument.
 * Schedule -> hash-only preregistration receipt -> seal -> append attempts
 * -> closeout -> exact finite-population analysis.
 *
 * Private schedules, manifests, attempt logs and closeouts must remain outside Git.
 * Only the hash-only receipt is committed to the repository before the study starts.
 */
import {
  appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync
} from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const PROTOCOL_ID = 'G34';
export const SCHEMA_VERSION = 2;
export const MATCH_LITERAL = '11:11';
export const SCHEDULE_ALGORITHM = 'G34-floyd-sample-utc-minute-slots-v1';
export const MODEL_ID = 'G34-finite-population-hypergeometric-minute-slots-v1';
const REPO_FULL_NAME = 'Noetfield-Systems/LOGOS';
const MAX_WINDOW_MINUTES = 400 * 24 * 60;
const MAX_CHECKS = 100000;

export function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort()
      .map(key => JSON.stringify(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}
export function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}
function hashObject(value) { return sha256(canonicalJson(value)); }
function isTimestamp(value) {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(Z|([+-])(\d{2}):(\d{2}))$/.exec(value);
  if (!match) return false;
  const [, yearText, monthText, dayText, hourText, minuteText, secondText, , , offsetHourText, offsetMinuteText] = match;
  const year = Number(yearText), month = Number(monthText), day = Number(dayText);
  const hour = Number(hourText), minute = Number(minuteText), second = Number(secondText);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day ||
      hour > 23 || minute > 59 || second > 59) return false;
  if (offsetHourText !== undefined) {
    const offsetHour = Number(offsetHourText), offsetMinute = Number(offsetMinuteText);
    if (offsetHour > 14 || offsetMinute > 59 || (offsetHour === 14 && offsetMinute !== 0)) return false;
  }
  return Number.isFinite(Date.parse(value));
}
function requireString(value, field) {
  if (typeof value !== 'string' || value.trim().length === 0) throw new Error(field + ' must be a nonempty string.');
}
function assertOutsideRepository(path, label, repositoryRoot) {
  const root = resolve(repositoryRoot);
  const full = resolve(path);
  const rel = relative(root, full);
  if (rel === '' || (!rel.startsWith('..' + sep) && rel !== '..' && !isAbsolute(rel))) {
    throw new Error(label + ' must remain outside the Git checkout.');
  }
}
function ensurePrivatePath(path, label, repositoryRoot) {
  assertOutsideRepository(path, label, repositoryRoot);
  return resolve(path);
}
function readJson(path, label) {
  if (!existsSync(path)) throw new Error(label + ' not found: ' + path);
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (error) { throw new Error('Invalid ' + label + ' JSON: ' + error.message); }
}
function validateStudyId(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(value)) {
    throw new Error('study_id must contain 3–80 safe filename characters.');
  }
}
function validateTimeZone(timeZone) {
  requireString(timeZone, 'time_zone');
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  } catch {
    throw new Error('time_zone must be a valid IANA time-zone identifier.');
  }
}
function makeFormatter(timeZone) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
}
export function displayValueAt(timestamp, timeZone, displayFormat) {
  if (!['12h', '24h'].includes(displayFormat)) throw new Error('display_format must be 12h or 24h.');
  validateTimeZone(timeZone);
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) throw new Error('Invalid timestamp.');
  const parts = Object.fromEntries(makeFormatter(timeZone).formatToParts(date)
    .filter(part => part.type === 'hour' || part.type === 'minute')
    .map(part => [part.type, part.value]));
  const hour24 = Number(parts.hour);
  const minute = Number(parts.minute);
  const hour = displayFormat === '12h' ? ((hour24 + 11) % 12) + 1 : hour24;
  const hourText = displayFormat === '12h' ? String(hour) : String(hour).padStart(2, '0');
  return hourText + ':' + String(minute).padStart(2, '0');
}
function minuteAligned(value, field) {
  if (!isTimestamp(value) || Date.parse(value) % 60000 !== 0) {
    throw new Error(field + ' must be an ISO-8601 timestamp aligned to an exact UTC minute.');
  }
  return Date.parse(value);
}
export function countTargetMinuteSlots({ start_at, end_at, time_zone, display_format }) {
  const start = minuteAligned(start_at, 'start_at');
  const end = minuteAligned(end_at, 'end_at');
  if (end <= start) throw new Error('end_at must be later than start_at.');
  const total = (end - start) / 60000;
  if (!Number.isSafeInteger(total) || total > MAX_WINDOW_MINUTES) {
    throw new Error('The UTC window must contain 1 to ' + MAX_WINDOW_MINUTES + ' minute slots.');
  }
  validateTimeZone(time_zone);
  if (!['12h', '24h'].includes(display_format)) throw new Error('display_format must be 12h or 24h.');
  const formatter = makeFormatter(time_zone);
  let target = 0;
  for (let i = 0; i < total; i += 1) {
    const date = new Date(start + i * 60000);
    const parts = Object.fromEntries(formatter.formatToParts(date)
      .filter(part => part.type === 'hour' || part.type === 'minute')
      .map(part => [part.type, part.value]));
    const h = Number(parts.hour);
    if (Number(parts.minute) === 11 && (display_format === '24h' ? h === 11 : h === 11 || h === 23)) target += 1;
  }
  return { total_minute_slots: total, target_minute_slots: target, target_probability: target / total };
}
function deterministicRandom(seedHex) {
  if (!/^[0-9a-f]{64}$/i.test(seedHex)) throw new Error('Internal seed must be 32-byte hex.');
  const key = Buffer.from(seedHex, 'hex');
  let counter = 0;
  return max => {
    if (!Number.isSafeInteger(max) || max < 1 || max > 0xffffffff) throw new Error('Random range is unsupported.');
    const range = 0x100000000;
    const limit = range - (range % max);
    while (true) {
      const digest = createHash('sha256').update(key).update(String(counter++)).digest();
      const draw = digest.readUInt32BE(0);
      if (draw < limit) return draw % max;
    }
  };
}
function floydSample(total, count, randomInt) {
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(count) || count < 1 || count > total) {
    throw new Error('checks must be an integer from 1 through the number of eligible minute slots.');
  }
  const selected = new Set();
  for (let j = total - count; j < total; j += 1) {
    const t = randomInt(j + 1);
    selected.add(selected.has(t) ? j : t);
  }
  return [...selected].sort((a, b) => a - b);
}
function scheduleCore(schedule) {
  const copy = { ...schedule };
  delete copy.schedule_sha256;
  return copy;
}
export function buildSchedule(config, options = {}) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Schedule config must be a JSON object.');
  validateStudyId(config.study_id);
  const start = minuteAligned(config.start_at, 'start_at');
  const end = minuteAligned(config.end_at, 'end_at');
  if (end <= start) throw new Error('end_at must be later than start_at.');
  const total = (end - start) / 60000;
  if (!Number.isSafeInteger(total) || total > MAX_WINDOW_MINUTES) throw new Error('Window exceeds the supported maximum of 400 days.');
  const checks = config.checks;
  if (!Number.isSafeInteger(checks) || checks < 1 || checks > Math.min(MAX_CHECKS, total)) {
    throw new Error('checks must be between 1 and min(100000, total minute slots).');
  }
  validateTimeZone(config.time_zone);
  if (!['12h', '24h'].includes(config.display_format)) throw new Error('display_format must be 12h or 24h.');
  const maxDelay = config.max_delay_seconds ?? 30;
  if (!Number.isSafeInteger(maxDelay) || maxDelay < 0 || maxDelay > 59) {
    throw new Error('max_delay_seconds must be an integer from 0 to 59 so every observation stays in its scheduled minute.');
  }
  const seedHex = options.seedHex ?? randomBytes(32).toString('hex');
  const randomInt = deterministicRandom(seedHex);
  const indices = floydSample(total, checks, randomInt);
  const schedule = {
    schema_version: SCHEMA_VERSION,
    protocol_id: PROTOCOL_ID,
    stream: 'G34-A-clock',
    study_id: config.study_id,
    generated_at: options.generatedAt instanceof Date ? options.generatedAt.toISOString() : (options.generatedAt ?? new Date().toISOString()),
    runtime: { node: process.version, icu: process.versions.icu ?? null, tzdb: process.versions.tz ?? null },
    time_zone: config.time_zone,
    display_format: config.display_format,
    target_display: MATCH_LITERAL,
    start_at: new Date(start).toISOString(),
    end_at: new Date(end).toISOString(),
    total_minute_slots: total,
    checks_requested: checks,
    sampling: {
      algorithm: SCHEDULE_ALGORITHM,
      selection: 'uniform_without_replacement_from_all_eligible_UTC_minute_slots',
      random_seed_commitment_sha256: sha256(seedHex),
      max_delay_seconds: maxDelay
    },
    private_random_seed_hex: seedHex,
    attempts: indices.map((index, i) => ({
      attempt_id: 'G34A-' + String(i + 1).padStart(6, '0'),
      planned_at: new Date(start + index * 60000).toISOString()
    }))
  };
  const counts = countTargetMinuteSlots(schedule);
  schedule.target_minute_slots = counts.target_minute_slots;
  schedule.target_probability_in_window = counts.target_probability;
  schedule.schedule_sha256 = hashObject(scheduleCore(schedule));
  return schedule;
}
export function validateSchedule(schedule) {
  if (schedule?.protocol_id !== PROTOCOL_ID || schedule?.stream !== 'G34-A-clock' ||
      schedule.schema_version !== SCHEMA_VERSION || schedule.sampling?.algorithm !== SCHEDULE_ALGORITHM) {
    throw new Error('Unsupported G34 clock schedule schema or algorithm.');
  }
  const expectedHash = hashObject(scheduleCore(schedule));
  if (schedule.schedule_sha256 !== expectedHash) throw new Error('Schedule SHA-256 mismatch.');
  validateStudyId(schedule.study_id);
  if (!isTimestamp(schedule.generated_at)) throw new Error('schedule.generated_at must be a valid explicit-offset timestamp.');
  if (!schedule.runtime || typeof schedule.runtime.node !== 'string' ||
      schedule.runtime.icu !== (process.versions.icu ?? null) ||
      schedule.runtime.tzdb !== (process.versions.tz ?? null)) {
    throw new Error('Schedule was generated under a different ICU/tzdb runtime. Re-run collection and analysis with the registered Node/ICU/tzdb environment.');
  }
  if (schedule.sampling?.selection !== 'uniform_without_replacement_from_all_eligible_UTC_minute_slots' ||
      !Number.isSafeInteger(schedule.sampling.max_delay_seconds) ||
      schedule.sampling.max_delay_seconds < 0 || schedule.sampling.max_delay_seconds > 59 ||
      !Array.isArray(schedule.attempts) || !Number.isSafeInteger(schedule.checks_requested) ||
      schedule.checks_requested < 1 || schedule.checks_requested > MAX_CHECKS) {
    throw new Error('Schedule sampling plan or attempt list is malformed.');
  }
  const start = minuteAligned(schedule.start_at, 'schedule.start_at');
  const end = minuteAligned(schedule.end_at, 'schedule.end_at');
  if (end <= start || schedule.attempts.length !== schedule.checks_requested) throw new Error('Schedule window or attempt count is invalid.');
  if (sha256(schedule.private_random_seed_hex ?? '') !== schedule.sampling.random_seed_commitment_sha256) throw new Error('Private schedule seed does not match its commitment.');
  if (new Set(schedule.attempts.map(item => item.attempt_id)).size !== schedule.attempts.length) throw new Error('Duplicate attempt IDs in schedule.');
  if (new Set(schedule.attempts.map(item => item.planned_at)).size !== schedule.attempts.length) throw new Error('Schedule must sample minute slots without replacement.');
  let previous = -1;
  for (let attemptIndex = 0; attemptIndex < schedule.attempts.length; attemptIndex += 1) {
    const item = schedule.attempts[attemptIndex];
    if (item.attempt_id !== 'G34A-' + String(attemptIndex + 1).padStart(6, '0')) throw new Error('Attempt IDs must follow the registered sequential identifier format.');
    const time = minuteAligned(item.planned_at, 'planned_at');
    const index = (time - start) / 60000;
    if (index < 0 || time >= end || index <= previous) throw new Error('Schedule attempts must be sorted, unique and inside the registered window.');
    previous = index;
  }
  const randomInt = deterministicRandom(schedule.private_random_seed_hex);
  const expectedIndices = floydSample(schedule.total_minute_slots, schedule.checks_requested, randomInt);
  const actualIndices = schedule.attempts.map(item => (Date.parse(item.planned_at) - start) / 60000);
  if (canonicalJson(expectedIndices) !== canonicalJson(actualIndices)) throw new Error('Schedule is not the uniform sample generated by its committed private seed.');
  const counts = countTargetMinuteSlots(schedule);
  if (counts.total_minute_slots !== schedule.total_minute_slots ||
      counts.target_minute_slots !== schedule.target_minute_slots ||
      Math.abs(counts.target_probability - schedule.target_probability_in_window) > 1e-14) {
    throw new Error('Schedule population counts do not match the actual time-zone window.');
  }
  return true;
}
function manifestCore(manifest) {
  const core = { ...manifest };
  delete core.manifest_sha256;
  delete core.registered_at;
  delete core.registration_receipt;
  return core;
}
export function prepareStudy(schedulePath, manifestPath, repositoryRoot = process.cwd()) {
  ensurePrivatePath(schedulePath, 'Private G34 schedule', repositoryRoot);
  ensurePrivatePath(manifestPath, 'Private G34 manifest', repositoryRoot);
  const schedule = readJson(schedulePath, 'G34 schedule');
  validateSchedule(schedule);
  const receiptPath = 'observatory/preregistration-receipts/G34-' + schedule.study_id + '.json';
  const manifest = {
    schema_version: SCHEMA_VERSION,
    protocol_id: PROTOCOL_ID,
    stream: schedule.stream,
    study_id: schedule.study_id,
    target_literal: MATCH_LITERAL,
    display_format: schedule.display_format,
    time_zone: schedule.time_zone,
    start_at: schedule.start_at,
    end_at: schedule.end_at,
    checks_requested: schedule.checks_requested,
    max_delay_seconds: schedule.sampling.max_delay_seconds,
    schedule_algorithm: SCHEDULE_ALGORITHM,
    analysis_model: MODEL_ID,
    runtime: schedule.runtime,
    schedule_sha256: schedule.schedule_sha256,
    total_minute_slots: schedule.total_minute_slots,
    target_minute_slots: schedule.target_minute_slots,
    target_probability_in_window: schedule.target_probability_in_window,
    receipt_path: receiptPath,
    prepared_at: new Date().toISOString(),
    registered_at: null,
    registration_receipt: null
  };
  manifest.manifest_sha256 = hashObject(manifestCore(manifest));
  const receipt = {
    schema_version: 1,
    protocol_id: PROTOCOL_ID,
    stream: schedule.stream,
    study_id: schedule.study_id,
    manifest_sha256: manifest.manifest_sha256,
    schedule_sha256: schedule.schedule_sha256,
    target_literal: MATCH_LITERAL,
    analysis_model: MODEL_ID
  };
  const receiptFullPath = resolve(repositoryRoot, receiptPath);
  mkdirSync(dirname(receiptFullPath), { recursive: true });
  writeFileSync(receiptFullPath, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
  mkdirSync(dirname(resolve(manifestPath)), { recursive: true });
  writeFileSync(resolve(manifestPath), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  return { manifest, receipt, receipt_path: receiptPath };
}
function gitOutput(args, repositoryRoot) {
  try { return execFileSync('git', args, { cwd: repositoryRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
  catch (error) { throw new Error('Git receipt verification failed: ' + (error.stderr?.toString?.().trim() || error.message)); }
}
export function sealStudy(manifestPath, commitSha, repositoryRoot = process.cwd()) {
  ensurePrivatePath(manifestPath, 'Private G34 manifest', repositoryRoot);
  const manifest = readJson(manifestPath, 'G34 manifest');
  if (manifest.protocol_id !== PROTOCOL_ID || manifest.manifest_sha256 !== hashObject(manifestCore(manifest))) {
    throw new Error('G34 manifest integrity check failed.');
  }
  if (!/^[0-9a-f]{40}$/i.test(commitSha)) throw new Error('commit SHA must be a full 40-character Git SHA.');
  const receiptText = gitOutput(['show', commitSha + ':' + manifest.receipt_path], repositoryRoot);
  const receipt = JSON.parse(receiptText);
  if (receipt.protocol_id !== PROTOCOL_ID || receipt.study_id !== manifest.study_id ||
      receipt.manifest_sha256 !== manifest.manifest_sha256 || receipt.schedule_sha256 !== manifest.schedule_sha256 ||
      receipt.target_literal !== MATCH_LITERAL || receipt.analysis_model !== MODEL_ID) {
    throw new Error('Committed hash-only G34 receipt does not match the private manifest.');
  }
  const commitAt = gitOutput(['show', '-s', '--format=%cI', commitSha], repositoryRoot);
  if (!isTimestamp(commitAt) || Date.parse(commitAt) >= Date.parse(manifest.start_at)) {
    throw new Error('G34 registration receipt commit must precede the observation window.');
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

export function validateAttemptRecords(schedule, rows, requireComplete = true) {
  const byId = new Map(schedule.attempts.map(item => [item.attempt_id, item]));
  const seen = new Set();
  for (const row of rows) {
    if (row.study_id !== schedule.study_id) throw new Error('Attempt study_id does not match the registered schedule.');
    const planned = byId.get(row.attempt_id);
    if (!planned || seen.has(row.attempt_id)) throw new Error('Attempt log has an unknown or duplicate attempt_id.');
    seen.add(row.attempt_id);
    if (row.planned_at !== planned.planned_at || !isTimestamp(row.recorded_at)) {
      throw new Error('Attempt provenance does not match the registered plan.');
    }
    if (row.status === 'observed') {
      if (!isTimestamp(row.actual_at) || typeof row.observed_value !== 'string') throw new Error('Observed attempt is missing its actual time/value.');
      const delay = Math.abs(Date.parse(row.actual_at) - Date.parse(planned.planned_at)) / 1000;
      if (Date.parse(row.actual_at) < Date.parse(planned.planned_at) ||
          Date.parse(row.actual_at) < Date.parse(schedule.start_at) || Date.parse(row.actual_at) >= Date.parse(schedule.end_at) ||
          delay > schedule.sampling.max_delay_seconds ||
          displayValueAt(row.actual_at, schedule.time_zone, schedule.display_format) !==
          displayValueAt(planned.planned_at, schedule.time_zone, schedule.display_format) ||
          row.observed_value !== displayValueAt(row.actual_at, schedule.time_zone, schedule.display_format) ||
          Date.parse(row.recorded_at) < Date.parse(row.actual_at)) {
        throw new Error('Observed attempt violates the preregistered time/value rule.');
      }
    } else if (row.status === 'missed') {
      requireString(row.missed_reason, 'missed_reason');
      if (Date.parse(row.recorded_at) < Date.parse(planned.planned_at)) throw new Error('A missed attempt must be recorded after its planned cue time.');
      if (row.actual_at !== null || row.observed_value !== null) throw new Error('Missed attempts cannot contain an observed time/value.');
    } else {
      throw new Error('Unknown attempt status.');
    }
  }
  if (requireComplete && seen.size !== schedule.attempts.length) throw new Error('Attempt log is incomplete; every scheduled attempt needs an observed or missed record.');
  return true;
}

function logCore(row) { const copy = { ...row }; delete copy.hash; return copy; }
export function loadAndVerifyAttempts(path) {
  if (!existsSync(path)) throw new Error('Attempt log not found: ' + path);
  const raw = readFileSync(path);
  const lines = raw.toString('utf8').split(/\r?\n/).filter(Boolean);
  const rows = lines.map((line, index) => {
    try { return JSON.parse(line); }
    catch (error) { throw new Error('Invalid attempt JSON on line ' + (index + 1) + ': ' + error.message); }
  });
  let previous = null;
  for (let i = 0; i < rows.length; i += 1) {
    const { hash, ...body } = rows[i];
    if (body.previous !== previous || sha256(canonicalJson(body)) !== hash) throw new Error('Attempt hash-chain mismatch on line ' + (i + 1));
    if (body.protocol_id !== PROTOCOL_ID || body.stream !== 'G34-A-clock' ||
        !['observed', 'missed'].includes(body.status)) throw new Error('Invalid G34 attempt record on line ' + (i + 1));
    previous = hash;
  }
  return { rows, raw_sha256: sha256(raw), last_hash: previous };
}
export function appendAttempt(schedulePath, logPath, attemptId, result, repositoryRoot = process.cwd()) {
  ensurePrivatePath(schedulePath, 'Private G34 schedule', repositoryRoot);
  ensurePrivatePath(logPath, 'Private G34 attempt log', repositoryRoot);
  const schedule = readJson(schedulePath, 'G34 schedule');
  validateSchedule(schedule);
  const attempt = schedule.attempts.find(item => item.attempt_id === attemptId);
  if (!attempt) throw new Error('Unknown attempt_id: ' + attemptId);
  const prior = existsSync(logPath) ? loadAndVerifyAttempts(logPath).rows : [];
  validateAttemptRecords(schedule, prior, false);
  if (prior.some(row => row.attempt_id === attemptId)) throw new Error('This attempt_id has already been recorded.');
  const core = {
    protocol_id: PROTOCOL_ID,
    stream: 'G34-A-clock',
    study_id: schedule.study_id,
    attempt_id: attemptId,
    planned_at: attempt.planned_at,
    recorded_at: (result.recorded_at ? new Date(result.recorded_at) : new Date()).toISOString(),
    status: result.status,
    actual_at: null,
    observed_value: null,
    missed_reason: null,
    previous: prior.length ? prior[prior.length - 1].hash : null
  };
  if (result.status === 'observed') {
    if (!isTimestamp(result.actual_at) || typeof result.observed_value !== 'string') throw new Error('Observed attempts require actual_at and observed_value.');
    const plannedMinute = displayValueAt(attempt.planned_at, schedule.time_zone, schedule.display_format);
    const actualMinute = displayValueAt(result.actual_at, schedule.time_zone, schedule.display_format);
    const delay = Math.abs(Date.parse(result.actual_at) - Date.parse(attempt.planned_at)) / 1000;
    if (Date.parse(result.actual_at) < Date.parse(attempt.planned_at) ||
        Date.parse(result.actual_at) < Date.parse(schedule.start_at) || Date.parse(result.actual_at) >= Date.parse(schedule.end_at) ||
        delay > schedule.sampling.max_delay_seconds || plannedMinute !== actualMinute) {
      throw new Error('Actual observation must occur within the registered delay and the same local displayed minute.');
    }
    if (result.observed_value !== actualMinute) {
      throw new Error('Observed display does not match the registered time zone and recorded actual timestamp.');
    }
    if (!Number.isFinite(Date.parse(core.recorded_at)) || Date.parse(core.recorded_at) < Date.parse(result.actual_at)) {
      throw new Error('recorded_at cannot precede actual_at.');
    }
    core.actual_at = result.actual_at;
    core.observed_value = result.observed_value;
  } else if (result.status === 'missed') {
    requireString(result.missed_reason, 'missed_reason');
    if (result.missed_reason.length > 240) throw new Error('missed_reason must be at most 240 characters.');
    core.missed_reason = result.missed_reason;
  } else {
    throw new Error('status must be observed or missed.');
  }
  const row = { ...core, hash: sha256(canonicalJson(core)) };
  mkdirSync(dirname(resolve(logPath)), { recursive: true });
  appendFileSync(logPath, JSON.stringify(row) + '\n', { flag: 'a' });
  return row;
}
export function verifySealedStudy(manifestPath, schedule, repositoryRoot = process.cwd()) {
  ensurePrivatePath(manifestPath, 'Private G34 manifest', repositoryRoot);
  validateSchedule(schedule);
  const manifest = readJson(manifestPath, 'G34 manifest');
  validateManifest(manifest);
  verifyReceipt(manifest, repositoryRoot);
  if (manifest.study_id !== schedule.study_id || manifest.schedule_sha256 !== schedule.schedule_sha256) {
    throw new Error('Sealed manifest does not match this private schedule.');
  }
  return { study_id: manifest.study_id, manifest_sha256: manifest.manifest_sha256, registered_at: manifest.registered_at };
}
function validateManifest(manifest) {
  if (manifest.protocol_id !== PROTOCOL_ID || manifest.stream !== 'G34-A-clock' ||
      manifest.analysis_model !== MODEL_ID || manifest.target_literal !== MATCH_LITERAL ||
      manifest.manifest_sha256 !== hashObject(manifestCore(manifest))) {
    throw new Error('Invalid or modified G34 manifest.');
  }
  if (!manifest.registration_receipt || !isTimestamp(manifest.registered_at)) {
    throw new Error('G34 must be sealed to a committed pre-registration receipt before analysis.');
  }
}
function verifyReceipt(manifest, repositoryRoot) {
  const receipt = manifest.registration_receipt;
  if (receipt.repository_full_name !== REPO_FULL_NAME || receipt.path !== manifest.receipt_path ||
      receipt.manifest_sha256 !== manifest.manifest_sha256 ||
      !/^[0-9a-f]{40}$/i.test(receipt.commit_sha)) throw new Error('Invalid G34 registration receipt metadata.');
  const committed = JSON.parse(gitOutput(['show', receipt.commit_sha + ':' + receipt.path], repositoryRoot));
  if (committed.protocol_id !== PROTOCOL_ID || committed.study_id !== manifest.study_id ||
      committed.manifest_sha256 !== manifest.manifest_sha256 || committed.schedule_sha256 !== manifest.schedule_sha256) {
    throw new Error('Git receipt content does not match manifest.');
  }
  const committedAt = gitOutput(['show', '-s', '--format=%cI', receipt.commit_sha], repositoryRoot);
  if (!isTimestamp(committedAt) || Date.parse(committedAt) !== Date.parse(receipt.commit_at) ||
      Date.parse(committedAt) !== Date.parse(manifest.registered_at) ||
      Date.parse(committedAt) >= Date.parse(manifest.start_at)) {
    throw new Error('Git registration commit timestamp is invalid or not before the study window.');
  }
}
export function createCloseout(manifestPath, schedulePath, logPath, closeoutPath, repositoryRoot = process.cwd(), closedAt = new Date().toISOString()) {
  for (const [path, label] of [[manifestPath, 'Private G34 manifest'], [schedulePath, 'Private G34 schedule'],
      [logPath, 'Private G34 attempts'], [closeoutPath, 'Private G34 closeout']]) {
    ensurePrivatePath(path, label, repositoryRoot);
  }
  const manifest = readJson(manifestPath, 'G34 manifest');
  validateManifest(manifest);
  verifyReceipt(manifest, repositoryRoot);
  const schedule = readJson(schedulePath, 'G34 schedule');
  validateSchedule(schedule);
  if (schedule.schedule_sha256 !== manifest.schedule_sha256) throw new Error('Schedule does not match registered manifest.');
  const log = loadAndVerifyAttempts(logPath);
  validateAttemptRecords(schedule, log.rows);
  if (!isTimestamp(closedAt) || Date.parse(closedAt) < Date.parse(manifest.end_at)) {
    throw new Error('Closeout timestamp must be at or after the registered observation window end.');
  }
  const observed = log.rows.filter(row => row.status === 'observed').length;
  const missed = log.rows.length - observed;
  const hits = log.rows.filter(row => row.status === 'observed' && row.observed_value === MATCH_LITERAL).length;
  const closeout = {
    schema_version: SCHEMA_VERSION,
    protocol_id: PROTOCOL_ID,
    stream: 'G34-A-clock',
    study_id: manifest.study_id,
    manifest_sha256: manifest.manifest_sha256,
    schedule_sha256: schedule.schedule_sha256,
    attempt_log_sha256: log.raw_sha256,
    last_attempt_hash: log.last_hash,
    attempts_planned: schedule.attempts.length,
    attempts_recorded: log.rows.length,
    attempts_observed: observed,
    attempts_missed: missed,
    target_hits_observed: hits,
    closed_at: closedAt,
    capture_complete: true
  };
  writeFileSync(resolve(closeoutPath), JSON.stringify(closeout, null, 2) + '\n', { flag: 'wx' });
  return closeout;
}

// Lanczos log-gamma is used for stable finite-population hypergeometric probabilities.
function logGamma(z) {
  const coefficients = [
    676.5203681218851, -1259.1392167224028, 771.3234287776531,
    -176.6150291621406, 12.507343278686905, -0.13857109526572012,
    9.984369578019572e-6, 1.5056327351493116e-7
  ];
  if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  let x = 0.99999999999980993;
  const shifted = z - 1;
  for (let i = 0; i < coefficients.length; i += 1) x += coefficients[i] / (shifted + i + 1);
  const t = shifted + coefficients.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}
function logChoose(n, k) {
  if (k < 0 || k > n) return -Infinity;
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
}
export function hypergeometricUpperTail(population, targetSlots, draws, observedHits) {
  for (const [value, name] of [[population, 'population'], [targetSlots, 'targetSlots'], [draws, 'draws'], [observedHits, 'observedHits']]) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error(name + ' must be a nonnegative safe integer.');
  }
  if (targetSlots > population || draws > population || observedHits > Math.min(draws, targetSlots)) {
    throw new Error('Inconsistent hypergeometric parameters.');
  }
  if (draws === 0 || targetSlots === 0) return observedHits === 0 ? 1 : 0;
  const max = Math.min(draws, targetSlots);
  const min = Math.max(0, draws - (population - targetSlots));
  if (observedHits <= min) return 1;
  if (observedHits > max) return 0;
  const denominator = logChoose(population, draws);
  const terms = [];
  for (let x = observedHits; x <= max; x += 1) {
    terms.push(logChoose(targetSlots, x) +
      logChoose(population - targetSlots, draws - x) - denominator);
  }
  let peak = -Infinity;
  for (const value of terms) if (value > peak) peak = value;
  let sum = 0;
  for (const value of terms) sum += Math.exp(value - peak);
  return Math.min(1, Math.exp(peak) * sum);
}
export function wilsonInterval(successes, total, z = 1.959963984540054) {
  if (!Number.isSafeInteger(successes) || !Number.isSafeInteger(total) ||
      successes < 0 || total < 1 || successes > total) throw new Error('Invalid Wilson interval counts.');
  const p = successes / total;
  const z2 = z * z;
  const denominator = 1 + z2 / total;
  const center = (p + z2 / (2 * total)) / denominator;
  const half = z * Math.sqrt((p * (1 - p) / total) + z2 / (4 * total * total)) / denominator;
  return [Math.max(0, center - half), Math.min(1, center + half)];
}
export function analyzeStudy(manifestPath, schedulePath, logPath, closeoutPath, repositoryRoot = process.cwd()) {
  for (const [path, label] of [[manifestPath, 'Private G34 manifest'], [schedulePath, 'Private G34 schedule'],
      [logPath, 'Private G34 attempts'], [closeoutPath, 'Private G34 closeout']]) {
    ensurePrivatePath(path, label, repositoryRoot);
  }
  const manifest = readJson(manifestPath, 'G34 manifest');
  validateManifest(manifest);
  verifyReceipt(manifest, repositoryRoot);
  const schedule = readJson(schedulePath, 'G34 schedule');
  validateSchedule(schedule);
  if (schedule.schedule_sha256 !== manifest.schedule_sha256) throw new Error('Schedule hash does not match preregistration.');
  const log = loadAndVerifyAttempts(logPath);
  const closeout = readJson(closeoutPath, 'G34 closeout');
  validateAttemptRecords(schedule, log.rows);
  if (closeout.protocol_id !== PROTOCOL_ID || closeout.stream !== 'G34-A-clock' ||
      closeout.study_id !== manifest.study_id || closeout.capture_complete !== true ||
      !isTimestamp(closeout.closed_at) || Date.parse(closeout.closed_at) < Date.parse(manifest.end_at) ||
      closeout.manifest_sha256 !== manifest.manifest_sha256 ||
      closeout.schedule_sha256 !== schedule.schedule_sha256 ||
      closeout.attempt_log_sha256 !== log.raw_sha256 ||
      closeout.last_attempt_hash !== log.last_hash ||
      closeout.attempts_recorded !== log.rows.length ||
      closeout.attempts_planned !== schedule.attempts.length ||
      closeout.attempts_observed !== log.rows.filter(row => row.status === 'observed').length ||
      closeout.attempts_missed !== log.rows.filter(row => row.status === 'missed').length ||
      closeout.target_hits_observed !== log.rows.filter(row => row.status === 'observed' && row.observed_value === MATCH_LITERAL).length) {
    throw new Error('G34 closeout does not match the private manifest, schedule and attempt log.');
  }
  const completed = log.rows.filter(row => row.status === 'observed');
  const missed = log.rows.length - completed.length;
  const hits = completed.filter(row => row.observed_value === MATCH_LITERAL).length;
  const population = schedule.total_minute_slots;
  const targets = schedule.target_minute_slots;
  const expected = schedule.checks_requested * targets / population;
  const complete = missed === 0 && completed.length === schedule.checks_requested;
  return {
    protocol_id: PROTOCOL_ID,
    stream: 'G34-A-clock',
    study_id: manifest.study_id,
    analysis_model: MODEL_ID,
    status: complete ? 'inferential_analysis_eligible' : 'descriptive_only_due_to_missed_attempts',
    assumptions: [
      'The scheduled minute slots were sampled uniformly without replacement from the registered UTC window.',
      'The display remained on the registered time zone and display format.',
      'Every observation was made within the same local displayed minute as its scheduled slot.',
      'The registration receipt was committed before the window; Git commit time is repository provenance, not a trusted third-party timestamp.',
      'No unscheduled target-conditioned checks were added to the primary sample.'
    ],
    time_zone: schedule.time_zone,
    display_format: schedule.display_format,
    start_at: schedule.start_at,
    end_at: schedule.end_at,
    total_minute_slots: population,
    target_minute_slots: targets,
    baseline_target_probability: targets / population,
    attempts_planned: schedule.checks_requested,
    attempts_observed: completed.length,
    attempts_missed: missed,
    target_hits: hits,
    observed_rate_completed: completed.length ? hits / completed.length : null,
    expected_hits_under_null: expected,
    observed_to_expected_ratio: expected > 0 ? hits / expected : null,
    wilson_95_percent_interval_completed: completed.length ? wilsonInterval(hits, completed.length) : null,
    hypergeometric_upper_tail_p_value: complete
      ? hypergeometricUpperTail(population, targets, schedule.checks_requested, hits)
      : null,
    inferential_warning: complete
      ? 'A small upper-tail probability would indicate an unusual count under this registered random-look model; it would not establish external messages, causation, manifestation or physical energy.'
      : 'Missed attempts can be non-random. The inferential p-value is suppressed; report descriptive counts and missingness only.',
    missingness_fraction: missed / schedule.checks_requested,
    schedule_sha256: schedule.schedule_sha256,
    attempt_log_sha256: log.raw_sha256,
    registration_commit: manifest.registration_receipt.commit_sha
  };
}
function cliUsage() {
  return [
    'G34-A clock instrument',
    '  schedule <private-config.json> <private-schedule.json>',
    '  prepare <private-schedule.json> <private-manifest.json> <repo-root>',
    '  seal <private-manifest.json> <receipt-commit-sha> <repo-root>',
    '  record <private-schedule.json> <private-attempts.jsonl> <attempt-id> <actual-ISO|--missed> <display|reason>',
    '  closeout <private-manifest.json> <private-schedule.json> <private-attempts.jsonl> <private-closeout.json> <repo-root>',
    '  analyze <private-manifest.json> <private-schedule.json> <private-attempts.jsonl> <private-closeout.json> <repo-root>'
  ].join('\n');
}
function cli() {
  const [command, ...args] = process.argv.slice(2);
  const root = process.cwd();
  let output;
  if (command === 'schedule') {
    if (args.length !== 2) throw new Error(cliUsage());
    const configPath = ensurePrivatePath(args[0], 'Private G34 config', root);
    const outputPath = ensurePrivatePath(args[1], 'Private G34 schedule', root);
    const schedule = buildSchedule(readJson(configPath, 'G34 schedule config'));
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, JSON.stringify(schedule, null, 2) + '\n', { flag: 'wx' });
    output = { schedule_sha256: schedule.schedule_sha256, attempts: schedule.checks_requested, time_zone: schedule.time_zone };
  } else if (command === 'prepare') {
    if (args.length !== 3) throw new Error(cliUsage());
    output = prepareStudy(args[0], args[1], args[2]);
  } else if (command === 'seal') {
    if (args.length !== 3) throw new Error(cliUsage());
    output = sealStudy(args[0], args[1], args[2]);
  } else if (command === 'record') {
    if (args.length !== 5) throw new Error(cliUsage());
    const [schedulePath, logPath, attemptId, actualAt, value] = args;
    output = actualAt === '--missed'
      ? appendAttempt(schedulePath, logPath, attemptId, { status: 'missed', missed_reason: value }, root)
      : appendAttempt(schedulePath, logPath, attemptId, { status: 'observed', actual_at: actualAt, observed_value: value }, root);
  } else if (command === 'closeout') {
    if (args.length !== 5) throw new Error(cliUsage());
    output = createCloseout(args[0], args[1], args[2], args[3], args[4]);
  } else if (command === 'analyze') {
    if (args.length !== 5) throw new Error(cliUsage());
    output = analyzeStudy(args[0], args[1], args[2], args[3], args[4]);
  } else if (command === 'help' || !command) {
    process.stdout.write(cliUsage() + '\n');
    return;
  } else {
    throw new Error(cliUsage());
  }
  process.stdout.write(JSON.stringify(output, null, 2) + '\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { cli(); }
  catch (error) { process.stderr.write(error.message + '\n'); process.exitCode = 1; }
}
