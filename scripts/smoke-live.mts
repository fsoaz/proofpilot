import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { configureLiveGenerator } from "../runner/generators.mts";
import { applyPatch, authorizePatch, readSource, sourceHash } from "../runner/patch.mts";

if (existsSync(".env.local")) loadEnvFile(".env.local");
const live = configureLiveGenerator();
if ("error" in live) {
  console.error(live.error);
  process.exit(1);
}
const source = await readSource("fixture");
const result = await live.generate(source, "There is no Archive completed action.", 1);
const patch = authorizePatch(result.output);
const candidate = applyPatch(source, patch);
console.log(JSON.stringify({
  generator: live.name,
  model: result.model,
  provider: result.provider,
  changed: patch.replacements.map(({ path }) => path),
  candidateHash: sourceHash(candidate),
}, null, 2));
