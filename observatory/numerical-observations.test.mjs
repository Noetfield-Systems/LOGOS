import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const directory = mkdtempSync(join(tmpdir(), "logos-numeric-observations-"));
const privateFile = join(directory, "observations.jsonl");
const run = (...args) =>
  execFileSync(process.execPath, ["observatory/numerical-observations.mjs", privateFile, ...args], {
    encoding: "utf8"
  }).trim();

try {
  const first = {
    observed_at: "2026-12-14T08:11:00-08:00",
    value: "00369",
    source_type: "vehicle_plate",
    capture_method: "photograph",
    context: "Synthetic test record",
    note: "Leading zeros must remain unchanged.",
    owner_interpretation: "Founder-supplied interpretation stays in its own field.",
    media_ref: "private-media/frame-001.jpg",
    related_tags: ["3-6-9", "test"]
  };
  const second = {
    observed_at: "2026-12-14T11:11:00-08:00",
    value: "11:11",
    source_type: "clock",
    capture_method: "direct"
  };
  const third = {
    observed_at: "2026-12-14T11:12:00-08:00",
    value: "AMBER",
    source_type: "traffic_signal",
    capture_method: "direct",
    related_tags: ["G31:test", "signal:anon-01"]
  };

  run("add", JSON.stringify(first));
  run("add", JSON.stringify(second));
  run("add", JSON.stringify(third));

  const verification = JSON.parse(run("verify"));
  assert.equal(verification.valid, true);
  assert.equal(verification.records, 3);

  const stats = JSON.parse(run("stats"));
  assert.equal(stats.records, 3);
  assert.equal(stats.exact_values.find((x) => x.value === "00369").count, 1);
  assert.equal(stats.exact_values.find((x) => x.value === "11:11").count, 1);
  assert.equal(stats.source_types.find((x) => x.value === "vehicle_plate").count, 1);
  assert.equal(stats.source_types.find((x) => x.value === "traffic_signal").count, 1);
  assert.equal(stats.literal_digit_presence["3"], 1);
  assert.equal(stats.literal_digit_presence["6"], 1);
  assert.equal(stats.literal_digit_presence["9"], 1);

  const stored = readFileSync(privateFile, "utf8").split("\n").filter(Boolean).map(JSON.parse);
  assert.equal(stored[0].payload.value, "00369");
  assert.equal(stored[0].payload.owner_interpretation, first.owner_interpretation);
  assert.equal(stored[0].payload.media_ref, first.media_ref);

  assert.throws(() => run("add", JSON.stringify({
    ...second,
    observed_at: "2026-12-14T11:11:00"
  })));
  assert.throws(() => run("add", JSON.stringify({
    ...second,
    unexpected: "field"
  })));
  assert.throws(() => execFileSync(process.execPath, [
    "observatory/numerical-observations.mjs",
    resolve("observatory/should-not-write.jsonl"),
    "verify"
  ], { encoding: "utf8" }));

  writeFileSync(privateFile, readFileSync(privateFile, "utf8").replace('"value":"11:11"', '"value":"11:12"'));
  assert.throws(() => run("verify"));

  console.log("PASS numerical observation recorder: exact formatting, private-path enforcement, validation, stats and hash-chain tamper detection");
} finally {
  rmSync(directory, { recursive: true, force: true });
}
