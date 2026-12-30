#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const MINUTES_PER_DAY = 24 * 60;
const MATCHING_MINUTES_BY_FORMAT = Object.freeze({
  '12h': 2, // 11:11 a.m. and 11:11 p.m.
  '24h': 1  // 11:11 only once per 24-hour display cycle
});

function requireFormat(format) {
  if (!Object.hasOwn(MATCHING_MINUTES_BY_FORMAT, format)) {
    throw new Error('format must be exactly "12h" or "24h".');
  }
}

function requireInteger(value, field, minimum = 0) {
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new Error(field + ' must be a safe integer greater than or equal to ' + minimum + '.');
  }
}

export function probabilityPerRandomLook(format) {
  requireFormat(format);
  return MATCHING_MINUTES_BY_FORMAT[format] / MINUTES_PER_DAY;
}

export function probabilityAtLeastOne(checks, format) {
  requireInteger(checks, 'checks');
  const p = probabilityPerRandomLook(format);
  if (checks === 0) return 0;
  // log1p/expm1 retain precision when p is small.
  return -Math.expm1(checks * Math.log1p(-p));
}

export function expectedMatches(checks, format) {
  requireInteger(checks, 'checks');
  return checks * probabilityPerRandomLook(format);
}

export function checksRequired(targetProbability, format) {
  requireFormat(format);
  if (typeof targetProbability !== 'number' || !Number.isFinite(targetProbability) ||
      targetProbability <= 0 || targetProbability >= 1) {
    throw new Error('targetProbability must be strictly between 0 and 1.');
  }
  const p = probabilityPerRandomLook(format);
  return Math.ceil(Math.log1p(-targetProbability) / Math.log1p(-p));
}

export function buildBaseline({ format, days = 365, checksPerDay = [1, 5, 10, 20] }) {
  requireFormat(format);
  requireInteger(days, 'days', 1);
  if (!Array.isArray(checksPerDay) || checksPerDay.length === 0 ||
      checksPerDay.some(value => !Number.isSafeInteger(value) || value < 1)) {
    throw new Error('checksPerDay must be a nonempty array of positive safe integers.');
  }

  const p = probabilityPerRandomLook(format);
  return {
    model: 'uniform-independent-random-clock-look-v1',
    target_display: '11:11',
    display_format: format,
    matching_minute_slots_per_day: MATCHING_MINUTES_BY_FORMAT[format],
    minute_slots_per_day: MINUTES_PER_DAY,
    probability_per_random_look: p,
    days,
    assumptions: [
      'Each check is selected independently and uniformly from all 1,440 minute-of-day slots.',
      'The clock is continuously running and displays minute-level time without a seconds-only sampling rule.',
      'Every scheduled check is attempted and its result is recorded, including missed checks.',
      'The display format remains fixed throughout the observation period.'
    ],
    annual_detection_by_checks_per_day: checksPerDay.map(perDay => {
      const checks = days * perDay;
      return {
        checks_per_day: perDay,
        total_random_checks: checks,
        expected_target_hits: expectedMatches(checks, format),
        probability_at_least_one: probabilityAtLeastOne(checks, format)
      };
    }),
    required_checks: {
      at_least_50_percent_detection: checksRequired(0.5, format),
      at_least_95_percent_detection: checksRequired(0.95, format)
    },
    inference_warning: 'This is a probability of noticing the display at a random check, not a probability that the clock displays 11:11 during the day. The clock displays it deterministically once (24h) or twice (12h) per day. Non-random or clustered checks require a different model.'
  };
}

function cli() {
  const [, , format, daysArg = '365', checksArg = '1,5,10,20'] = process.argv;
  if (!format) {
    throw new Error('Usage: node observatory/G34-clock-baseline.mjs <12h|24h> [days=365] [checks-per-day=1,5,10,20]');
  }
  const days = Number(daysArg);
  const checksPerDay = checksArg.split(',').map(value => Number(value));
  console.log(JSON.stringify(buildBaseline({ format, days, checksPerDay }), null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    cli();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
