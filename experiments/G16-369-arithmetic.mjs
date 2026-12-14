#!/usr/bin/env node
import assert from "node:assert/strict";

function digitalRootBase(value, base) {
  if (!Number.isSafeInteger(value) || value < 1) throw new RangeError("value must be a positive safe integer");
  if (!Number.isInteger(base) || base < 2 || base > 36) throw new RangeError("base must be between 2 and 36");
  let n = value;
  while (n >= base) {
    let sum = 0;
    while (n > 0) {
      sum += n % base;
      n = Math.floor(n / base);
    }
    n = sum;
  }
  return n === 0 ? base - 1 : n;
}

function multiplicativeCycle(multiplier, modulus, start = 1) {
  const seen = new Map();
  const values = [];
  let value = start % modulus;
  while (!seen.has(value)) {
    seen.set(value, values.length);
    values.push(value);
    value = (value * multiplier) % modulus;
  }
  return {
    values,
    repeatedValue: value,
    preperiod: seen.get(value),
    period: values.length - seen.get(value)
  };
}

function decimalRepetend(numerator, denominator) {
  if (!Number.isInteger(numerator) || !Number.isInteger(denominator) || numerator < 0 || denominator < 1) {
    throw new RangeError("expected integer fraction with nonnegative numerator and positive denominator");
  }
  let remainder = numerator % denominator;
  const seen = new Map();
  const digits = [];
  while (remainder !== 0 && !seen.has(remainder)) {
    seen.set(remainder, digits.length);
    remainder *= 10;
    digits.push(Math.floor(remainder / denominator));
    remainder %= denominator;
  }
  return {
    digits: digits.join(""),
    preperiod: remainder === 0 ? digits.length : seen.get(remainder),
    period: remainder === 0 ? 0 : digits.length - seen.get(remainder)
  };
}

const baseChecks = [];
for (let base = 2; base <= 16; base += 1) {
  let checked = 0;
  for (let n = 1; n <= 10000; n += 1) {
    const expected = (n % (base - 1)) || (base - 1);
    assert.equal(digitalRootBase(n, base), expected, `base=${base}, n=${n}`);
    checked += 1;
  }
  baseChecks.push({ base, checked, pass: true });
}

const powersOfTwoMod9 = multiplicativeCycle(2, 9);
assert.deepEqual(powersOfTwoMod9.values, [1, 2, 4, 8, 7, 5]);
assert.equal(powersOfTwoMod9.period, 6);

const oneSeventh = decimalRepetend(1, 7);
assert.equal(oneSeventh.digits, "142857");
assert.equal(oneSeventh.period, 6);

const powersOfThree = Array.from({ length: 7 }, (_, index) => 3 ** index);
assert.deepEqual(powersOfThree, [1, 3, 9, 27, 81, 243, 729]);

const multiplesOfThree = Array.from({ length: 18 }, (_, index) => index + 1)
  .filter((n) => n % 3 === 0)
  .map((n) => ({ n, digitalRoot: digitalRootBase(n, 10) }));
assert.deepEqual([...new Set(multiplesOfThree.map((entry) => entry.digitalRoot))], [3, 6, 9]);

const result = {
  experiment: "G16",
  title: "Decimal 3-6-9 arithmetic and cross-base digital-root identity",
  status: "executed_exact_arithmetic",
  method: {
    digitalRootIdentity: "For positive n in base b, the digital root is congruent to n modulo (b-1), with residue 0 represented by b-1.",
    basesTested: "2 through 16",
    integersPerBase: 10000,
    totalAssertions: baseChecks.reduce((sum, item) => sum + item.checked, 0)
  },
  results: {
    baseChecks,
    powersOfTwoModulo9: powersOfTwoMod9,
    decimalRepetendOfOneSeventh: oneSeventh,
    powersOfThree,
    multiplesOfThreeDigitalRoots: multiplesOfThree
  },
  interpretation: {
    distinctStructures: [
      "1,2,4,8,7,5 is the powers-of-two cycle modulo 9.",
      "1,4,2,8,5,7 is the repeating decimal block of 1/7.",
      "3,6,9 are the possible decimal digital roots of positive multiples of 3."
    ],
    scope: "Exact arithmetic only. This experiment does not test observations in nature, personal number sightings, physical frequency, causation, synchronicity or metaphysical interpretations."
  }
};

console.log(JSON.stringify(result, null, 2));
