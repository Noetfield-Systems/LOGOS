#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const input = JSON.parse(await readFile(new URL("./G20-kepler223-periods.json", import.meta.url), "utf8"));
if (!Array.isArray(input.planets) || input.planets.length !== 4) {
  throw new Error("G20-A requires exactly four sourced Kepler-223 period records");
}
for (const planet of input.planets) {
  if (!Number.isFinite(planet.period_days) || planet.period_days <= 0) {
    throw new RangeError("Every orbital period must be a positive finite number");
  }
}

const targets = [4 / 3, 3 / 2, 4 / 3];
const comparisons = input.planets.slice(1).map((outer, index) => {
  const inner = input.planets[index];
  const ratio = outer.period_days / inner.period_days;
  const target = targets[index];
  const relativeDeviationPct = 100 * (ratio / target - 1);
  assert.ok(Math.abs(ratio - target) < 0.002, `${outer.name}/${inner.name}: ratio outside literature-screen window`);
  return {
    pair: `${outer.name} / ${inner.name}`,
    outerPeriodDays: outer.period_days,
    innerPeriodDays: inner.period_days,
    outerToInnerPeriodRatio: ratio,
    targetRatio: target,
    relativeDeviationPct
  };
});

const result = {
  experiment: input.experiment,
  title: "Kepler-223 adjacent orbital-period ratio arithmetic",
  status: "executed_literature_data_arithmetic",
  provenance: {
    system: input.system,
    unit: input.unit,
    catalog: input.catalog,
    source: input.source,
    accessed: input.accessed,
    note: input.note
  },
  comparisons,
  interpretation: {
    result: "The catalogued central periods are close to the 4:3, 3:2 and 4:3 commensurabilities.",
    boundary: "This calculation checks ratios only. It does not establish dynamical resonance, infer a shared mechanism with musical harmony, propagate uncertainties, fit ephemerides or perform an N-body simulation. The resonance interpretation is grounded separately in Mills et al. (2016), which modeled transit-timing variations as resonant-angle librations and tested long-term stability."
  }
};
console.log(JSON.stringify(result, null, 2));
