import assert from "node:assert/strict";
import { request } from "node:http";
import { setTimeout } from "node:timers/promises";
import { isTerminal, required, type Run } from "../shared/protocol.ts";

const dashboard = "http://127.0.0.1:3000/api/runs";
const worker = "http://127.0.0.1:4318/runs";

function submit(url: string, bytes: number): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = request(url, { method: "POST", headers: { "Content-Type": "application/json" } }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (part) => { body += part; });
      res.on("error", reject);
      res.on("end", () => resolve({ status: res.statusCode!, body }));
    });
    req.on("error", reject);
    req.setTimeout(15000, () => req.destroy(new Error("Submission timed out")));
    const json = JSON.stringify({ mode: "rehearsal" });
    req.write(json);
    req.end(" ".repeat(bytes - Buffer.byteLength(json)));
  });
}

async function get(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, 200);
  return response;
}

const initial = await (await get(dashboard)).json();
assert.deepEqual(initial.runs, [], "Use a fresh PROOFPILOT_DATA_DIR for acceptance.");
for (const url of [worker, dashboard]) {
  assert.equal((await submit(url, 1025)).status, 413);
}
assert.deepEqual((await (await get(dashboard)).json()).runs, []);

for (const url of [dashboard, worker]) {
  const result = await submit(url, 1024);
  assert.equal(result.status, 202);
  const { id } = JSON.parse(result.body);
  const deadline = Date.now() + 180000;
  let run: Run;
  do {
    assert.ok(Date.now() < deadline, "Rehearsal timed out");
    await setTimeout(500);
    run = await (await get(dashboard + "/" + id)).json();
  } while (!isTerminal(run.status));

  assert.equal(run.status, "VERIFIED");
  assert.equal(run.attempts.length, 2);
  const [first, second] = run.attempts.map((attempt) => attempt.evidence!);
  assert.deepEqual(first.checks.filter(c => c.status === "failed").map(c => c.id), ["persistence"]);
  assert.deepEqual(first.checks.filter(c => c.status === "skipped").map(c => c.id), ["explicit", "duplicates"]);
  assert.equal(first.checks.filter(c => c.status === "passed").length, 5);
  assert.deepEqual(second.checks.filter(c => c.status === "passed").map(c => c.id).sort(), Object.keys(required).sort());
  assert.equal(run.verifiedHash, second.hash);
  for (const name of [run.baseline!.screenshot, run.baseline!.trace, first.screenshot, first.trace, first.diff!, second.screenshot, second.trace, second.diff!]) {
    for (const base of [dashboard, worker]) {
      const response = await get(base + "/" + id + "/artifacts/" + name);
      assert.equal(response.headers.get("cache-control"), "no-store");
      const bytes = Buffer.from(await response.arrayBuffer());
      if (name.endsWith(".png")) assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
      else if (name.endsWith(".zip")) assert.equal(bytes.subarray(0, 4).toString("hex"), "504b0304");
      else assert.match(bytes.toString(), /@@/);
    }
  }
  console.log(url, id, run.status, run.verifiedHash);
}
