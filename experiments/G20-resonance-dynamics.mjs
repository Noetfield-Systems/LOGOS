#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function normalRandom(random) {
  const u1 = Math.max(Number.EPSILON, random());
  const u2 = random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function sampleSplitNormal(mean, sigmaMinus, sigmaPlus, random) {
  if (![mean, sigmaMinus, sigmaPlus].every(Number.isFinite) || sigmaMinus < 0 || sigmaPlus < 0) {
    throw new RangeError("Invalid split-normal parameters");
  }
  const z = normalRandom(random);
  return mean + z * (z < 0 ? sigmaMinus : sigmaPlus);
}

function quantile(sorted, probability) {
  if (!sorted.length) throw new RangeError("Cannot calculate quantile of empty sample");
  const position = (sorted.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  const fraction = position - lower;
  return sorted[lower] * (1 - fraction) + sorted[upper] * fraction;
}

function summarize(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(1, values.length - 1);
  return {
    mean,
    standardDeviation: Math.sqrt(variance),
    q025: quantile(sorted, 0.025),
    q16: quantile(sorted, 0.16),
    median: quantile(sorted, 0.5),
    q84: quantile(sorted, 0.84),
    q975: quantile(sorted, 0.975),
    minimum: sorted[0],
    maximum: sorted.at(-1)
  };
}

function validateInput(input) {
  if (!Array.isArray(input.planets) || input.planets.length < 2) throw new Error("At least two planets are required");
  const ids = new Set();
  for (const planet of input.planets) {
    if (!planet.id || ids.has(planet.id)) throw new Error("Planet ids must be present and unique");
    ids.add(planet.id);
    if (!Number.isFinite(planet.periodDays) || planet.periodDays <= 0) throw new RangeError("Orbital periods must be positive");
    if (!Number.isFinite(planet.sigmaMinusDays) || !Number.isFinite(planet.sigmaPlusDays) || planet.sigmaMinusDays < 0 || planet.sigmaPlusDays < 0) {
      throw new RangeError("Each planet needs nonnegative marginal uncertainties");
    }
  }
  if (!Number.isInteger(input.monteCarlo?.draws) || input.monteCarlo.draws < 1000) throw new RangeError("At least 1000 Monte Carlo draws are required");
  for (const pair of input.adjacentPairs ?? []) {
    if (!ids.has(pair.inner) || !ids.has(pair.outer) || pair.inner === pair.outer || !(pair.p > 0 && pair.q > 0)) {
      throw new Error("Invalid adjacent-pair specification");
    }
  }
}

export function monteCarloPeriodRatios(input, jointPosteriorSamples = null) {
  validateInput(input);
  const random = mulberry32(input.monteCarlo.seed);
  const planetById = Object.fromEntries(input.planets.map(planet => [planet.id, planet]));
  const samples = Object.fromEntries((input.adjacentPairs ?? []).map(pair => [pair.id, []]));
  const tolerance = input.monteCarlo.ratioWindowAbsolute;
  if (jointPosteriorSamples !== null && (!Array.isArray(jointPosteriorSamples) || jointPosteriorSamples.length < 2)) {
    throw new RangeError("Joint posterior input must contain at least two rows");
  }

  for (let draw = 0; draw < input.monteCarlo.draws; draw += 1) {
    const periods = {};
    if (jointPosteriorSamples) {
      const row = jointPosteriorSamples[Math.floor(random() * jointPosteriorSamples.length)];
      for (const planet of input.planets) {
        const value = row[planet.id];
        if (!Number.isFinite(value) || value <= 0) throw new RangeError(`Invalid joint posterior period for ${planet.id}`);
        periods[planet.id] = value;
      }
    } else {
      for (const planet of input.planets) {
        periods[planet.id] = sampleSplitNormal(
          planet.periodDays, planet.sigmaMinusDays, planet.sigmaPlusDays, random
        );
      }
    }
    for (const pair of input.adjacentPairs) {
      const ratio = periods[pair.outer] / periods[pair.inner];
      samples[pair.id].push(ratio);
    }
  }

  const results = input.adjacentPairs.map(pair => {
    const ratios = samples[pair.id];
    const stats = summarize(ratios);
    const target = pair.p / pair.q;
    const hits = tolerance == null ? null : ratios.filter(value => Math.abs(value - target) <= tolerance).length;
    return {
      id: pair.id,
      inner: planetById[pair.inner].name,
      outer: planetById[pair.outer].name,
      targetRatio: target,
      pointRatio: planetById[pair.outer].periodDays / planetById[pair.inner].periodDays,
      pointRelativeDeviationPct: 100 * ((planetById[pair.outer].periodDays / planetById[pair.inner].periodDays) / target - 1),
      monteCarlo: stats,
      configuredWindow: tolerance == null ? null : {
        absoluteTolerance: tolerance,
        probabilityWithinWindow: hits / ratios.length,
        interpretation: jointPosteriorSamples
          ? "descriptive fraction of joint posterior period rows inside the configured commensurability window; not a probability that the system is dynamically resonant"
          : "descriptive period-commensurability probability under the stated marginal-error model; not a probability that the system is dynamically resonant"
      }
    };
  });

  return {
    method: jointPosteriorSamples
      ? "Monte Carlo resampling of correlated joint-posterior rows"
      : "Monte Carlo propagation of catalogued marginal period uncertainties using a split-normal approximation",
    draws: input.monteCarlo.draws,
    seed: input.monteCarlo.seed,
    sampleMode: jointPosteriorSamples ? "joint_posterior_rows_sampled_with_replacement" : "independent_marginal_split_normal_approximation",
    posteriorSampleRows: jointPosteriorSamples ? jointPosteriorSamples.length : null,
    dependenceAssumption: jointPosteriorSamples
      ? "cross-planet dependencies retained by sampling each period vector from one common posterior row"
      : input.monteCarlo.dependence,
    results
  };
}

const wrapDegrees = value => ((value + 180) % 360 + 360) % 360 - 180;

export function evaluateResonantArgument(sample, definition) {
  let total = 0;
  for (const [body, coefficient] of Object.entries(definition.lambdaCoefficients ?? {})) {
    const value = sample.bodies?.[body]?.lambdaDeg;
    if (!Number.isFinite(value)) throw new Error(`Missing mean longitude for ${body}`);
    total += coefficient * value;
  }
  for (const [body, coefficient] of Object.entries(definition.pericenterCoefficients ?? {})) {
    const value = sample.bodies?.[body]?.pericenterDeg;
    if (!Number.isFinite(value)) throw new Error(`Missing pericenter longitude for ${body}`);
    total += coefficient * value;
  }
  for (const [name, coefficient] of Object.entries(definition.auxiliaryAngleCoefficients ?? {})) {
    const value = sample.auxiliaryAnglesDeg?.[name];
    if (!Number.isFinite(value)) throw new Error(`Missing auxiliary angle ${name}`);
    total += coefficient * value;
  }
  return wrapDegrees(total);
}

export function unwrapDegrees(values) {
  if (!Array.isArray(values) || values.length < 2 || values.some(value => !Number.isFinite(value))) {
    throw new RangeError("At least two finite angular samples are required");
  }
  const result = [values[0]];
  for (let index = 1; index < values.length; index += 1) {
    const previousWrapped = wrapDegrees(result[index - 1]);
    const delta = wrapDegrees(values[index] - previousWrapped);
    result.push(result[index - 1] + delta);
  }
  return result;
}

export function summarizeAngleSeries(samples, definition) {
  if (!Array.isArray(samples) || samples.length < 3) throw new RangeError("At least three angle samples are required");
  let previousTime = -Infinity;
  for (const sample of samples) {
    if (!Number.isFinite(sample.time) || sample.time <= previousTime) {
      throw new Error("Angle-series time values must be finite and strictly increasing");
    }
    previousTime = sample.time;
  }
  const wrapped = samples.map(sample => evaluateResonantArgument(sample, definition));
  const unwrapped = unwrapDegrees(wrapped);
  const minimum = Math.min(...unwrapped);
  const maximum = Math.max(...unwrapped);
  const span = maximum - minimum;
  const sine = wrapped.reduce((sum, value) => sum + Math.sin(value * Math.PI / 180), 0);
  const cosine = wrapped.reduce((sum, value) => sum + Math.cos(value * Math.PI / 180), 0);
  const center = Math.atan2(sine, cosine) * 180 / Math.PI;
  const amplitudes = wrapped.map(value => Math.abs(wrapDegrees(value - center)));
  const observedFullRotation = span >= 360;
  return {
    id: definition.id,
    label: definition.sourceLabel ?? definition.id,
    sampleCount: samples.length,
    startTime: samples[0].time,
    endTime: samples.at(-1).time,
    centerDeg: wrapDegrees(center),
    maximumDistanceFromCircularCenterDeg: Math.max(...amplitudes),
    unwrappedSpanDeg: span,
    observedFullRotation,
    windowBehavior: observedFullRotation ? "full_rotation_observed_in_supplied_window" : "no_full_rotation_observed_in_supplied_window",
    inferenceBoundary: observedFullRotation
      ? "Circulation is observed in this finite interval; interpret with sampling cadence and model uncertainty."
      : "The angle is bounded in this supplied interval only. This is compatible with libration but does not establish resonance or exclude slower circulation."
  };
}

export async function runG20({ jointPosteriorSamples = null } = {}) {
  const input = JSON.parse(await readFile(new URL("./G20-resonance-input.json", import.meta.url), "utf8"));
  const literature = JSON.parse(await readFile(new URL("./G20-published-angle-assessments.json", import.meta.url), "utf8"));
  validateInput(input);
  return {
    experiment: "G20-B",
    title: "Kepler-223 uncertainty screen and published resonance-angle assessment",
    status: "executed_uncertainty_screen_and_literature_assessment",
    provenance: input.dataSource,
    periodUncertaintyAnalysis: monteCarloPeriodRatios(input, jointPosteriorSamples),
    angleFramework: {
      method: "General integer linear combinations of mean longitudes, pericenters and externally derived auxiliary angles; circular wrapping and unwrapping for sampled series.",
      definitions: input.angleDefinitions,
      dataStatus: "No new N-body ephemeris or mean-longitude time series was supplied to this run; the analyzer is implemented and tested on controlled test series only."
    },
    publishedDynamicalAssessments: literature,
    conclusion: jointPosteriorSamples
      ? "The period-ratio Monte Carlo samples correlated joint-posterior rows. Dynamical conclusions below are attributed to the cited published N-body and phase-space studies; they are not re-created by this script."
      : "The period-ratio Monte Carlo quantifies proximity under independent marginal period-error assumptions. Dynamical conclusions below are attributed to the cited published N-body and phase-space studies; they are not re-created by this script."
  };
}

export function parseJointPosteriorCsv(text, planetIds) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 3) throw new RangeError("Posterior CSV must contain a header and at least two rows");
  const header = lines[0].split(",").map(value => value.trim());
  const positions = Object.fromEntries(planetIds.map(id => {
    const index = header.indexOf(id);
    if (index < 0) throw new Error("Posterior CSV is missing column " + id);
    return [id, index];
  }));
  return lines.slice(1).map((line, rowIndex) => {
    const values = line.split(",");
    const row = {};
    for (const id of planetIds) {
      const value = Number(values[positions[id]]);
      if (!Number.isFinite(value) || value <= 0) {
        throw new Error("Invalid period at posterior row " + (rowIndex + 2) + ", column " + id);
      }
      row[id] = value;
    }
    return row;
  });
}

async function readPosteriorCsv(path, planetIds) {
  return parseJointPosteriorCsv(await readFile(path, "utf8"), planetIds);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const posteriorFlag = process.argv.indexOf("--posterior-csv");
  let jointPosteriorSamples = null;
  if (posteriorFlag >= 0) {
    const csvPath = process.argv[posteriorFlag + 1];
    if (!csvPath) throw new Error("--posterior-csv requires a path");
    const input = JSON.parse(await readFile(new URL("./G20-resonance-input.json", import.meta.url), "utf8"));
    jointPosteriorSamples = await readPosteriorCsv(csvPath, input.planets.map(planet => planet.id));
  }
  console.log(JSON.stringify(await runG20({ jointPosteriorSamples }), null, 2));
}
