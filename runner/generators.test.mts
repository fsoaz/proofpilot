import assert from "node:assert/strict";
import { test } from "node:test";
import { type Source } from "../shared/protocol.ts";
import { configureLiveGenerator } from "./generators.mts";

const source: Source = { "index.html": "", "styles.css": "", "app.js": "" };
const credentials = { OPENROUTER_API_KEY: "test-openrouter", AI_GATEWAY_API_KEY: "test-gateway" };

test("selects OpenRouter automatically and preserves the Eve default for Gateway-only credentials", () => {
  const openrouter = configureLiveGenerator(credentials);
  assert.ok(!("error" in openrouter));
  assert.equal(openrouter.kind, "openrouter");

  const eve = configureLiveGenerator({ AI_GATEWAY_API_KEY: credentials.AI_GATEWAY_API_KEY });
  assert.ok(!("error" in eve));
  assert.equal(eve.kind, "eve");
  assert.equal(eve.model, "openai/gpt-5.4");
});

test("requires the selected provider's credentials and rejects unknown providers", () => {
  assert.deepEqual(configureLiveGenerator({ PROOFPILOT_GENERATOR: "openrouter", AI_GATEWAY_API_KEY: credentials.AI_GATEWAY_API_KEY }), {
    error: "Set OPENROUTER_API_KEY in .env.local to use OpenRouter.",
  });
  for (const kind of ["gateway", "eve"]) {
    const result = configureLiveGenerator({ PROOFPILOT_GENERATOR: kind, OPENROUTER_API_KEY: credentials.OPENROUTER_API_KEY });
    assert.ok("error" in result);
    assert.match(result.error, /AI_GATEWAY_API_KEY/);
  }
  assert.deepEqual(configureLiveGenerator({ ...credentials, PROOFPILOT_GENERATOR: "typo" }), {
    error: "Set PROOFPILOT_GENERATOR to openrouter, gateway, or eve.",
  });
});

test("uses the explicitly configured endpoint, key and model when both credentials are present", async (t) => {
  const cases = [
    { kind: "openrouter", name: "OpenRouter", endpoint: "https://openrouter.ai/api/v1/chat/completions", model: "deepseek/deepseek-v4.1-flash-1017", key: credentials.OPENROUTER_API_KEY },
    { kind: "gateway", name: "AI Gateway", endpoint: "https://ai-gateway.vercel.sh/v1/chat/completions", model: "openai/gpt-5.4", key: credentials.AI_GATEWAY_API_KEY },
  ];
  const output = { explanation: "Update fixture", replacements: [{ path: "app.js", content: "render();" }] };
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({
    provider: "test-provider",
    choices: [{ message: { content: JSON.stringify(output) } }],
  }));

  for (const [index, { kind, name, endpoint, model, key }] of cases.entries()) {
    const config = configureLiveGenerator({ ...credentials, PROOFPILOT_GENERATOR: kind });
    assert.ok(!("error" in config));
    assert.equal(config.name, name);
    assert.equal(config.model, model);
    assert.deepEqual(await config.generate(source, "Feedback", 1), { output, model, provider: "test-provider" });
    const [url, init] = fetch.mock.calls[index].arguments;
    assert.equal(url, endpoint);
    assert.equal(new Headers(init?.headers).get("Authorization"), `Bearer ${key}`);
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, model);
    assert.equal(body.response_format.type, "json_schema");
    assert.equal(body.response_format.json_schema.strict, true);
    assert.equal(body.max_completion_tokens, 7000);
    if (kind === "openrouter") {
      assert.deepEqual(body.reasoning, { effort: "none" });
      assert.deepEqual(body.provider, { only: ["deepinfra/fp8"], require_parameters: true });
    } else {
      assert.ok(!Object.hasOwn(body, "reasoning"));
      assert.ok(!Object.hasOwn(body, "provider"));
    }
  }
  assert.equal(fetch.mock.callCount(), cases.length);
});

test("reports OpenRouter DNS failures without trying another provider", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    throw new TypeError("fetch failed", { cause: { code: "EAI_AGAIN" } });
  });
  const config = configureLiveGenerator({ ...credentials, PROOFPILOT_GENERATOR: "openrouter" });
  assert.ok(!("error" in config));
  await assert.rejects(
    config.generate(source, "", 1),
    /OpenRouter request to https:\/\/openrouter\.ai\/api\/v1\/chat\/completions failed \(DNS EAI_AGAIN\)/,
  );
  assert.equal(fetch.mock.callCount(), 1);
});
