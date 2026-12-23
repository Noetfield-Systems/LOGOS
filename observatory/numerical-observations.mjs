#!/usr/bin/env node
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

const [filePath, command, payloadJson] = process.argv.slice(2);
if (!filePath || !command) {
  throw new Error("Usage: numerical-observations.mjs <private-jsonl-path> <add|verify|stats> [json]");
}

const resolvedPath = resolve(filePath);
const checkout = resolve(process.cwd());
if (resolvedPath === checkout || resolvedPath.startsWith(checkout + "/")) {
  throw new Error("Private observation data must be stored outside the Git checkout.");
}

const SOURCE_TYPES = new Set([
  "clock", "vehicle_plate", "building_number", "phone_number", "receipt",
  "address", "route_identifier", "document", "screen", "traffic_signal", "other"
]);
const CAPTURE_METHODS = new Set([
  "direct", "photograph", "video_frame", "transcription", "imported"
]);
const ALLOWED_FIELDS = new Set([
  "observed_at", "value", "source_type", "capture_method", "context",
  "note", "owner_interpretation", "media_ref", "related_tags"
]);

const digest = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");

function loadRows() {
  if (!existsSync(resolvedPath)) return [];
  const text = readFileSync(resolvedPath, "utf8");
  const lines = text.split("\n").filter((line) => line.length > 0);
  return lines.map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (error) {
      throw new Error(`Invalid JSON on line ${index + 1}: ${error.message}`);
    }
  });
}

function verifyRows(rows) {
  let previous = null;
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new Error(`Invalid record shape on line ${index + 1}`);
    }
    const { hash, ...body } = row;
    if (body.previous !== previous || digest(body) !== hash) {
      throw new Error(`Hash-chain mismatch on line ${index + 1}`);
    }
    previous = hash;
  }
  return previous;
}

function validatePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Observation must be a JSON object.");
  }
  for (const key of Object.keys(payload)) {
    if (!ALLOWED_FIELDS.has(key)) throw new Error(`Unknown field: ${key}`);
  }
  if (typeof payload.observed_at !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(payload.observed_at) ||
      !Number.isFinite(Date.parse(payload.observed_at))) {
    throw new Error("observed_at must be an ISO-8601 timestamp with an explicit timezone.");
  }
  if (typeof payload.value !== "string" || payload.value.trim().length === 0 || payload.value.length > 128) {
    throw new Error("value must be a nonempty string of at most 128 characters; formatting and leading zeros are preserved.");
  }
  if (!SOURCE_TYPES.has(payload.source_type)) {
    throw new Error(`source_type must be one of: ${[...SOURCE_TYPES].join(", ")}`);
  }
  if (!CAPTURE_METHODS.has(payload.capture_method)) {
    throw new Error(`capture_method must be one of: ${[...CAPTURE_METHODS].join(", ")}`);
  }
  for (const field of ["context", "note", "owner_interpretation", "media_ref"]) {
    if (payload[field] !== undefined &&
        (typeof payload[field] !== "string" || payload[field].length > (field === "media_ref" ? 2048 : 4000))) {
      throw new Error(`${field} must be a string within its length limit.`);
    }
  }
  if (payload.related_tags !== undefined &&
      (!Array.isArray(payload.related_tags) ||
       !payload.related_tags.every((tag) => typeof tag === "string" && tag.length > 0 && tag.length <= 64))) {
    throw new Error("related_tags must be an array of nonempty strings up to 64 characters.");
  }
}

const rows = loadRows();
const lastHash = verifyRows(rows);

if (command === "verify") {
  console.log(JSON.stringify({ valid: true, records: rows.length, last_hash: lastHash }));
  process.exit(0);
}

if (command === "stats") {
  const countBy = (key) => {
    const counts = new Map();
    for (const row of rows) {
      const value = row.payload[key];
      if (value !== undefined) counts.set(value, (counts.get(value) || 0) + 1);
    }
    return [...counts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || String(a.value).localeCompare(String(b.value)));
  };
  const digitPresence = {};
  for (const digit of ["3", "6", "9"]) {
    digitPresence[digit] = rows.filter((row) => row.payload.value.includes(digit)).length;
  }
  const result = {
    records: rows.length,
    first_observed_at: rows[0]?.payload.observed_at ?? null,
    last_observed_at: rows.at(-1)?.payload.observed_at ?? null,
    exact_values: countBy("value"),
    source_types: countBy("source_type"),
    capture_methods: countBy("capture_method"),
    literal_digit_presence: digitPresence,
    note: "Descriptive counts only. No causal, symbolic or metaphysical interpretation is inferred."
  };
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}

if (command !== "add") throw new Error("Unknown command. Use add, verify or stats.");
if (payloadJson === undefined) throw new Error("add requires a JSON observation object.");

const payload = JSON.parse(payloadJson);
validatePayload(payload);
const body = {
  version: 1,
  type: "numerical_observation",
  recorded_at: new Date().toISOString(),
  previous: lastHash,
  payload
};
const hash = digest(body);
appendFileSync(resolvedPath, JSON.stringify({ ...body, hash }) + "\n", { mode: 0o600 });
console.log(JSON.stringify({ saved: true, observation_id: hash, records: rows.length + 1 }));
