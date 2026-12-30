import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  analyzeStudy, appendAttempt, buildSchedule, canonicalJson,
  countTargetMinuteSlots, createCloseout, displayValueAt,
  hypergeometricUpperTail, prepareStudy, sealStudy, sha256, validateSchedule
} from './G34-clock-study.mjs';

function closeTo(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance,
    'expected ' + actual + ' to be within ' + tolerance + ' of ' + expected);
}
function git(repo, args) {
  return execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: 'pipe' }).trim();
}
function setupRepo(root) {
  mkdirSync(root, { recursive: true });
  git(root, ['init']);
  git(root, ['config', 'user.name', 'G34 Test']);
  git(root, ['config', 'user.email', 'g34-test@example.invalid']);
}
function config(studyId, start, end, checks = 30) {
  return {
    study_id: studyId,
    start_at: start,
    end_at: end,
    time_zone: 'America/Vancouver',
    display_format: '12h',
    checks,
    max_delay_seconds: 30
  };
}
function writeJson(path, value) {
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
}

const spring = countTargetMinuteSlots({
  start_at: '2026-03-08T08:00:00.000Z',
  end_at: '2026-03-09T07:00:00.000Z',
  time_zone: 'America/Vancouver',
  display_format: '12h'
});
assert.equal(spring.total_minute_slots, 23 * 60);
assert.equal(spring.target_minute_slots, 2);
const fall = countTargetMinuteSlots({
  start_at: '2026-11-01T07:00:00.000Z',
  end_at: '2026-11-02T08:00:00.000Z',
  time_zone: 'America/New_York',
  display_format: '24h'
});
assert.equal(fall.total_minute_slots, 25 * 60);
assert.equal(fall.target_minute_slots, 1);
const ordinary = countTargetMinuteSlots({
  start_at: '2026-12-01T08:00:00.000Z',
  end_at: '2026-12-02T08:00:00.000Z',
  time_zone: 'America/Vancouver',
  display_format: '12h'
});
assert.equal(ordinary.total_minute_slots, 1440);
assert.equal(ordinary.target_minute_slots, 2);
assert.equal(displayValueAt('2026-12-01T19:11:00.000Z', 'America/Vancouver', '12h'), '12:11');
assert.equal(displayValueAt('2026-12-01T19:11:00.000Z', 'America/Vancouver', '24h'), '12:11');
assert.equal(displayValueAt('2026-12-01T09:11:00.000Z', 'America/Vancouver', '12h'), '2:11');
const bcPermanentTime = countTargetMinuteSlots({
  start_at: '2026-11-01T07:00:00.000Z',
  end_at: '2026-11-02T07:00:00.000Z',
  time_zone: 'America/Vancouver',
  display_format: '24h'
});
assert.equal(bcPermanentTime.total_minute_slots, 1440);
assert.equal(bcPermanentTime.target_minute_slots, 1);

const pop = 10, targets = 2, draws = 3;
closeTo(hypergeometricUpperTail(pop, targets, draws, 1), 8 / 15);
closeTo(hypergeometricUpperTail(pop, targets, draws, 2), 1 / 15);
assert.equal(hypergeometricUpperTail(10, 0, 3, 0), 1);
assert.equal(hypergeometricUpperTail(10, 2, 3, 0), 1);
assert.throws(() => hypergeometricUpperTail(10, 11, 3, 0), /Inconsistent/);
const exactDetection = 1 - ((1380 * 1379) / (1440 * 1439));
closeTo(hypergeometricUpperTail(1440, 2, 60, 1), exactDetection, 1e-10);

const start = '2035-01-01T08:00:00.000Z';
const end = '2035-01-03T08:00:00.000Z';
const scheduleA = buildSchedule(config('g34-study-main', start, end, 50), {
  seedHex: 'a'.repeat(64),
  generatedAt: '2026-12-30T00:00:00.000Z'
});
const scheduleB = buildSchedule(config('g34-study-main', start, end, 50), {
  seedHex: 'a'.repeat(64),
  generatedAt: '2026-12-30T00:00:00.000Z'
});
assert.equal(scheduleA.schedule_sha256, scheduleB.schedule_sha256);
assert.equal(scheduleA.attempts.length, 50);
assert.equal(new Set(scheduleA.attempts.map(item => item.planned_at)).size, 50);
assert.deepEqual(scheduleA.attempts.map(item => Date.parse(item.planned_at)),
  [...scheduleA.attempts.map(item => Date.parse(item.planned_at))].sort((a,b)=>a-b));
const tampered = { ...scheduleA, attempts: scheduleA.attempts.slice(1) };
assert.throws(() => validateSchedule(tampered), /Schedule SHA-256 mismatch/);
const tzdbMismatch = { ...scheduleA, runtime: { ...scheduleA.runtime, tzdb: 'intentionally-different' } };
delete tzdbMismatch.schedule_sha256;
tzdbMismatch.schedule_sha256 = sha256(canonicalJson(tzdbMismatch));
assert.throws(() => validateSchedule(tzdbMismatch), /different ICU\\/tzdb runtime/);
assert.throws(() => buildSchedule(config('g34-invalid-date','2035-02-30T08:00:00.000Z',end,1), {
  seedHex:'e'.repeat(64),generatedAt:'2026-12-30T00:00:00.000Z'
}), /explicit timezone|minute/);

const root = mkdtempSync(join(tmpdir(), 'g34-clock-test-'));
const repo = join(root, 'repo');
const privateDir = join(root, 'private');
mkdirSync(privateDir, { recursive: true });
setupRepo(repo);
const schedulePath = join(privateDir, 'schedule.json');
const manifestPath = join(privateDir, 'manifest.json');
const logPath = join(privateDir, 'attempts.jsonl');
const closeoutPath = join(privateDir, 'closeout.json');
try {
  const schedule = buildSchedule(config('g34-lifecycle-001', start, end, 40), {
    seedHex: 'b'.repeat(64),
    generatedAt: '2026-12-30T00:00:00.000Z'
  });
  writeJson(schedulePath, schedule);
  const prepared = prepareStudy(schedulePath, manifestPath, repo);
  assert.equal(prepared.receipt.protocol_id, 'G34');
  git(repo, ['add', 'observatory/preregistration-receipts/G34-g34-lifecycle-001.json']);
  git(repo, ['-c', 'user.name=G34 Test', '-c', 'user.email=g34-test@example.invalid',
    'commit', '-m', 'Register G34 test study']);
  const commit = git(repo, ['rev-parse', 'HEAD']);
  sealStudy(manifestPath, commit, repo);

  for (const item of schedule.attempts) {
    const value = displayValueAt(item.planned_at, schedule.time_zone, schedule.display_format);
    const actual = item.planned_at;
    const recorded = new Date(Date.parse(actual) + 5000).toISOString();
    appendAttempt(schedulePath, logPath, item.attempt_id, {
      status: 'observed',
      actual_at: actual,
      observed_value: value,
      recorded_at: recorded
    }, repo);
  }
  assert.throws(() => appendAttempt(schedulePath, logPath, schedule.attempts[0].attempt_id, {
    status: 'observed',
    actual_at: schedule.attempts[0].planned_at,
    observed_value: displayValueAt(schedule.attempts[0].planned_at, schedule.time_zone, schedule.display_format)
  }, repo), /already been recorded/);

  const closedAt = new Date(Date.parse(end) + 60000).toISOString();
  const closeout = createCloseout(manifestPath, schedulePath, logPath, closeoutPath, repo, closedAt);
  assert.equal(closeout.attempts_recorded, 40);
  assert.equal(closeout.attempts_missed, 0);
  const report = analyzeStudy(manifestPath, schedulePath, logPath, closeoutPath, repo);
  assert.equal(report.status, 'inferential_analysis_eligible');
  assert.equal(report.attempts_planned, 40);
  assert.equal(report.attempts_observed, 40);
  assert.equal(report.attempts_missed, 0);
  assert.ok(Number.isFinite(report.hypergeometric_upper_tail_p_value));
  assert.ok(report.hypergeometric_upper_tail_p_value >= 0 && report.hypergeometric_upper_tail_p_value <= 1);

  const sourceRows = readFileSync(logPath, 'utf8').trim().split(/\\r?\\n/).map(line => JSON.parse(line));
  let previousHash = null;
  const missedRows = sourceRows.map((row, index) => {
    const { hash, ...body } = row;
    body.previous = previousHash;
    if (index === 0) {
      body.status = 'missed';
      body.actual_at = null;
      body.observed_value = null;
      body.missed_reason = 'Synthetic missed-attempt regression.';
    }
    const nextHash = sha256(canonicalJson(body));
    previousHash = nextHash;
    return { ...body, hash: nextHash };
  });
  const missedLogPath = join(privateDir, 'missed-attempts.jsonl');
  const missedCloseoutPath = join(privateDir, 'missed-closeout.json');
  writeFileSync(missedLogPath, missedRows.map(row => JSON.stringify(row)).join('\\n') + '\\n');
  createCloseout(manifestPath, schedulePath, missedLogPath, missedCloseoutPath, repo, closedAt);
  const missedReport = analyzeStudy(manifestPath, schedulePath, missedLogPath, missedCloseoutPath, repo);
  assert.equal(missedReport.status, 'descriptive_only_due_to_missed_attempts');
  assert.equal(missedReport.hypergeometric_upper_tail_p_value, null);
  assert.equal(missedReport.attempts_missed, 1);

  const logText = readFileSync(logPath, 'utf8');
  const logRows = logText.trim().split(/\r?\n/).map(line => JSON.parse(line));
  logRows[0].observed_value = logRows[0].observed_value === '11:11' ? '00:00' : '11:11';
  writeFileSync(logPath, logRows.map(row => JSON.stringify(row)).join('\n') + '\n');
  assert.throws(() => analyzeStudy(manifestPath, schedulePath, logPath, closeoutPath, repo), /hash-chain mismatch/);
} finally {
  rmSync(root, { recursive: true, force: true });
}

console.log('PASS G34 clock study: IANA timezone windows, DST transitions, uniform unique scheduling, hash-only preregistration, append-only chain, closeout, exact hypergeometric tail and tamper detection');
