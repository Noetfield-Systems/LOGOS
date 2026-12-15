import assert from "node:assert/strict";
import { runG20, evaluateResonantArgument, unwrapDegrees, summarizeAngleSeries, monteCarloPeriodRatios, parseJointPosteriorCsv } from "./G20-resonance-dynamics.mjs";

const result = await runG20();
const replay = await runG20();
assert.deepEqual(result, replay, "G20-B deterministic replay");
const archived = JSON.parse(await (await import("node:fs/promises")).readFile(new URL("./G20-resonance-results.json", import.meta.url), "utf8"));
assert.deepEqual(result, archived, "G20-B archived result replay");
assert.equal(result.periodUncertaintyAnalysis.draws, 100000);
assert.equal(result.periodUncertaintyAnalysis.results.length, 3);
assert.deepEqual(result.periodUncertaintyAnalysis.results.map(x => x.id), ["b-c", "c-d", "d-e"]);
for (const pair of result.periodUncertaintyAnalysis.results) {
  assert.ok(pair.monteCarlo.q025 < pair.monteCarlo.median);
  assert.ok(pair.monteCarlo.median < pair.monteCarlo.q975);
  assert.ok(pair.configuredWindow.probabilityWithinWindow > 0.999);
  assert.match(pair.configuredWindow.interpretation, /not a probability that the system is dynamically resonant/);
}
assert.equal(result.publishedDynamicalAssessments.kepler223.results.length, 6);
assert.equal(result.publishedDynamicalAssessments.galilean.results.length, 4);
assert.equal(result.angleFramework.dataStatus.includes("No new N-body"), true);
console.log("PASS G20-B Monte Carlo period-ratio propagation, published assessment ingestion and deterministic replay");

assert.deepEqual(unwrapDegrees([170, 179, -179, -170]), [170, 179, 181, 190]);
const testDefinition = {
  id: "test",
  lambdaCoefficients: { X: 1 },
  sourceLabel: "lambda_X"
};
const single = evaluateResonantArgument({
  bodies: { X: { lambdaDeg: 725 } }
}, testDefinition);
assert.equal(single, 5);

const wrap = value => ((value + 180) % 360 + 360) % 360 - 180;
const librating = Array.from({ length: 121 }, (_, i) => ({
  time: i,
  bodies: { X: { lambdaDeg: wrap(178 + 25 * Math.sin(2 * Math.PI * i / 20)) } }
}));
const librationSummary = summarizeAngleSeries(librating, testDefinition);
assert.equal(librationSummary.observedFullRotation, false);
assert.equal(librationSummary.windowBehavior, "no_full_rotation_observed_in_supplied_window");
assert.match(librationSummary.inferenceBoundary, /does not establish resonance/);

const circulating = Array.from({ length: 73 }, (_, i) => ({
  time: i,
  bodies: { X: { lambdaDeg: wrap(i * 10) } }
}));
const circulationSummary = summarizeAngleSeries(circulating, testDefinition);
assert.equal(circulationSummary.observedFullRotation, true);
assert.equal(circulationSummary.windowBehavior, "full_rotation_observed_in_supplied_window");

assert.throws(() => summarizeAngleSeries([
  { time: 1, bodies: { X: { lambdaDeg: 0 } } },
  { time: 1, bodies: { X: { lambdaDeg: 1 } } },
  { time: 2, bodies: { X: { lambdaDeg: 2 } } }
], testDefinition), /strictly increasing/);
console.log("PASS G20-B resonant-angle construction, wrap/unwrap, bounded-window and circulation diagnostics");


const csv = "sample,b,c,d,e\\n0,10,20,30,40\\n1,20,40,60,80\\n";
const jointRows = parseJointPosteriorCsv(csv, ["b", "c", "d", "e"]);
assert.equal(jointRows.length, 2);
assert.deepEqual(jointRows[0], { b: 10, c: 20, d: 30, e: 40 });
const baseInput = JSON.parse(await (await import("node:fs/promises")).readFile(new URL("./G20-resonance-input.json", import.meta.url), "utf8"));
const jointInput = {
  ...baseInput,
  monteCarlo: { ...baseInput.monteCarlo, draws: 5000 },
  adjacentPairs: [{ id: "synthetic-perfect-correlation", inner: "b", outer: "c", p: 2, q: 1 }]
};
const jointResult = monteCarloPeriodRatios(jointInput, jointRows);
assert.equal(jointResult.sampleMode, "joint_posterior_rows_sampled_with_replacement");
assert.equal(jointResult.posteriorSampleRows, 2);
assert.equal(jointResult.results[0].monteCarlo.standardDeviation, 0);
assert.equal(jointResult.results[0].monteCarlo.median, 2);
assert.equal(jointResult.results[0].configuredWindow.probabilityWithinWindow, 1);
assert.match(jointResult.dependenceAssumption, /dependencies retained/);
assert.throws(() => parseJointPosteriorCsv("sample,b,c\\n0,10,20\\n1,11,21", ["b", "c", "d"]), /missing column d/);
console.log("PASS G20-B correlated joint-posterior row sampling and CSV parsing");
