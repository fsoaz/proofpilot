import { boundedText } from "../shared/body.ts";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { feature, type Source } from "../shared/protocol.ts";
import { patchSchema } from "./patch.mts";

const gatewayModel = "openai/gpt-5.4";
const liveProviders = {
  openrouter: {
    name: "OpenRouter",
    model: "deepseek/deepseek-v4.1-flash-1017",
    key: "OPENROUTER_API_KEY",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
  },
  gateway: {
    name: "AI Gateway",
    model: gatewayModel,
    key: "AI_GATEWAY_API_KEY",
    endpoint: "https://ai-gateway.vercel.sh/v1/chat/completions",
  },
  eve: {
    name: "Eve via AI Gateway",
    model: gatewayModel,
    key: "AI_GATEWAY_API_KEY",
  },
} as const;
const eveUrl = "http://127.0.0.1:4319";

export type Generation = { output: unknown; model?: string; provider?: string };
export type Generator = (source: Source, feedback: string, attempt: number) => Promise<Generation>;

type LiveConfiguration = { error: string } | {
  kind: keyof typeof liveProviders;
  name: string;
  model: string;
  generate: Generator;
};

export function configureLiveGenerator(env: Record<string, string | undefined> = process.env): LiveConfiguration {
  const kind = env.PROOFPILOT_GENERATOR || (env.AI_GATEWAY_API_KEY && !env.OPENROUTER_API_KEY ? "eve" : "openrouter");
  if (kind !== "openrouter" && kind !== "gateway" && kind !== "eve") {
    return { error: "Set PROOFPILOT_GENERATOR to openrouter, gateway, or eve." };
  }
  const provider = liveProviders[kind];
  const apiKey = env[provider.key];
  if (!apiKey) return { error: `Set ${provider.key} in .env.local to use ${provider.name}.` };

  const generate: Generator = (source, feedback) => {
    const message = `Feature request: ${feature.request}\n\nFeedback: ${feedback}\n\nCurrent files:\n${JSON.stringify(source)}`;
    return "endpoint" in provider
      ? generateDirect(provider, apiKey, message)
      : generateWithEve(`${instructions}\n\n${message}`);
  };
  return { kind, name: provider.name, model: provider.model, generate };
}

export function rehearsalGenerator(root: string): Generator {
  return async (source, _feedback, attempt) => {
    const initial = attempt === 1;
    const content = initial
      ? await readFile(join(root, "rehearsal/archive.js"), "utf8")
      : source["app.js"].replace("/* persist archive */", "save();");
    return {
      output: {
        explanation: initial
          ? "Add Active and Archive views and move completed tasks into the archive in memory."
          : "Save tasks when archiving so their archived state survives a reload.",
        replacements: [{ path: "app.js", content }],
      },
    };
  };
}

const instructions = [
  "You are ProofPilot's candidate generator. Return a structured explanation and complete file replacements.",
  "Modify only the supplied HTML, CSS and JavaScript. Do not use tools, external resources or inline scripts/styles.",
  "Keep task seed data from /seed.json. Use browser storage for persistence. Reuse existing accessible labels and task titles.",
  'Expose buttons named "Archive completed", "Archive" and "Active". Keep semantic task list items, named task checkboxes on the active board, and regions named "Active tasks" and "Archived tasks".',
  "Only explicitly archived items should leave the board. Archive actions must be safe to repeat.",
].join(" ");

async function generateDirect(
  { name, model, endpoint }: typeof liveProviders.openrouter | typeof liveProviders.gateway,
  apiKey: string,
  message: string,
): Promise<Generation> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: instructions }, { role: "user", content: message }],
      response_format: { type: "json_schema", json_schema: { name: "candidate_patch", strict: true, schema: patchSchema } },
      max_completion_tokens: 7000,
      ...(endpoint === liveProviders.openrouter.endpoint && {
        reasoning: { effort: "none" },
        provider: { only: ["deepinfra/fp8"], require_parameters: true },
      }),
    }),
    signal: AbortSignal.timeout(100_000),
  }).catch((error: unknown) => {
    const cause = error instanceof Error ? error.cause : undefined;
    const code = typeof cause === "object" && cause && "code" in cause ? cause.code : undefined;
    const detail = code === "EAI_AGAIN" || code === "ENOTFOUND" ? ` (DNS ${code})` : "";
    throw new Error(`${name} request to ${endpoint} failed${detail}.`, { cause: error });
  });
  if (!response.ok) throw new Error(`${name} returned HTTP ${response.status}.`);
  const data = JSON.parse(await boundedText(response.body, 1024 * 1024, AbortSignal.timeout(100_000)));
  let output: unknown;
  try {
    output = JSON.parse(data.choices?.[0]?.message?.content ?? "null");
  } catch {
    output = null;
  }
  return { output, model: data.model ?? model, provider: response.headers.get("x-ai-gateway-provider") ?? data.provider ?? undefined };
}

async function generateWithEve(message: string): Promise<Generation> {
  const { Client } = await import("eve/client");
  const client = new Client({ baseUrl: eveUrl });
  const signal = AbortSignal.timeout(100_000);
  const { session, delivery } = await client.sessions.create({ message, outputSchema: patchSchema, signal });
  try {
    const result = await delivery.result({ signal });
    if (result.status === "failed") throw new Error("Eve could not complete generation. Check the local Eve logs and AI Gateway configuration.");
    return { output: result.data, model: gatewayModel };
  } finally {
    await session.end({ reason: "Candidate generation finished", signal: AbortSignal.timeout(3000) }).catch(() => {});
  }
}
