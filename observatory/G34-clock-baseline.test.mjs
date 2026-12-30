import assert from 'node:assert/strict';
import {
  buildBaseline,
  checksRequired,
  expectedMatches,
  probabilityAtLeastOne,
  probabilityPerRandomLook
} from './G34-clock-baseline.mjs';

const closeTo = (actual, expected, tolerance = 1e-10) =>
  assert.ok(Math.abs(actual - expected) <= tolerance,
    'expected ' + actual + ' to be within ' + tolerance + ' of ' + expected);

assert.equal(probabilityPerRandomLook('12h'), 1 / 720);
assert.equal(probabilityPerRandomLook('24h'), 1 / 1440);
assert.equal(probabilityAtLeastOne(0, '12h'), 0);
closeTo(probabilityAtLeastOne(1, '24h'), 1 / 1440);
closeTo(probabilityAtLeastOne(365, '12h'), 0.3979, 0.0001);
closeTo(probabilityAtLeastOne(365, '24h'), 0.2240, 0.0001);
closeTo(probabilityAtLeastOne(3650, '12h'), 0.9937, 0.0001);
closeTo(probabilityAtLeastOne(3650, '24h'), 0.9208, 0.0001);
assert.equal(checksRequired(0.5, '12h'), 499);
assert.equal(checksRequired(0.95, '12h'), 2156);
assert.equal(checksRequired(0.5, '24h'), 998);
assert.equal(checksRequired(0.95, '24h'), 4313);
assert.equal(expectedMatches(365, '12h'), 365 / 720);

const report = buildBaseline({ format: '12h', days: 365, checksPerDay: [1, 10] });
assert.equal(report.annual_detection_by_checks_per_day.length, 2);
assert.equal(report.annual_detection_by_checks_per_day[1].total_random_checks, 3650);
assert.throws(() => probabilityPerRandomLook('mixed'), /12h.*24h/);
assert.throws(() => probabilityAtLeastOne(-1, '12h'), /safe integer/);
assert.throws(() => checksRequired(1, '12h'), /strictly between/);
assert.throws(() => buildBaseline({ format: '24h', checksPerDay: [] }), /nonempty array/);

console.log('PASS G34 clock baseline: format-specific event probabilities, annual detection, threshold sample sizes and input validation');
