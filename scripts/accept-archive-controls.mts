import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { executeRun } from "../runner/execute.mts";
import { rehearsalGenerator } from "../runner/generators.mts";
import { applyPatch, authorizePatch, readSource, sourceHash } from "../runner/patch.mts";
import { RunStore } from "../runner/store.mts";
import { prepareVerifier } from "../runner/verifier.mts";
import { required, type Run } from "../shared/protocol.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const original = await readSource(join(root, "fixture"));
const generateRehearsal = rehearsalGenerator(root);
const first = applyPatch(original, authorizePatch((await generateRehearsal(original, "", 1)).output));
const repaired = applyPatch(first, authorizePatch((await generateRehearsal(first, "", 2)).output));
const ambiguous = repaired["app.js"].replace(
  '["Active", "Archive"].map',
  '["Active", "Archive", ...(tasks.some((task) => task.archived) ? ["Archive"] : [])].map',
);
assert.notEqual(ambiguous, repaired["app.js"], "The regression requires two Archive buttons after archiving.");

const store = new RunStore(await mkdtemp(join(tmpdir(), "proofpilot-archive-controls-")));
console.log(`Archive control regression evidence: ${store.root}`);

async function exercise(repair: boolean) {
  const run: Run = {
    id: randomUUID(), mode: "rehearsal", status: "CREATED", createdAt: new Date().toISOString(),
    attempts: [], events: [], artifacts: {},
  };
  await store.create(run);
  await executeRun(run, store, {
    original: async () => original,
    prepareVerifier,
    generatorName: "Archive control regression",
    generate: async (_source, feedback, attempt) => {
      let content = ambiguous;
      if (attempt === 2) {
        assert.ok(feedback.includes(required.visible));
        assert.match(feedback, /exactly one Archive button/i);
        content = repair ? repaired["app.js"] : `${ambiguous}\n// Keep the ambiguity in the second candidate.\n`;
      }
      return { output: { explanation: "Exercise Archive navigation", replacements: [{ path: "app.js", content }] } };
    },
  });

  const persisted = await store.read(run.id);
  assert.ok(persisted);
  const expected = repair ? "VERIFIED" : "FAILED";
  assert.equal(persisted.status, expected, persisted.events.at(-1)?.message);
  assert.equal(persisted.attempts.length, 2);
  const evidence = persisted.attempts[0].evidence;
  assert.ok(evidence);
  assert.equal(evidence.hash, sourceHash({ ...repaired, "app.js": ambiguous }));
  assert.equal(evidence.checks.find(({ id }) => id === "visible")?.status, "failed");
  for (const id of ["persistence", "explicit", "duplicates"]) {
    assert.equal(evidence.checks.find((check) => check.id === id)?.status, "skipped");
  }
  assert.ok(await store.readArtifact(persisted, evidence.screenshot));
  assert.ok(await store.readArtifact(persisted, evidence.trace));
  const finalEvidence = persisted.attempts[1].evidence;
  assert.ok(finalEvidence);
  assert.equal(finalEvidence.checks.find(({ id }) => id === "visible")?.status, repair ? "passed" : "failed");
  assert.equal(persisted.verifiedHash, repair ? sourceHash(repaired) : undefined);
  console.log(`${persisted.id} ${persisted.status}`);
}

await exercise(true);
await exercise(false);
