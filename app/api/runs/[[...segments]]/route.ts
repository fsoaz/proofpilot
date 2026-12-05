import { boundedText, BodyLimitError } from "../../../../shared/body";
import { isLoopbackHost, workerUrl } from "../../../../shared/local";

type Context = { params: Promise<{ segments?: string[] }> };

async function proxy(request: Request, context: Context) {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  if (!isLoopbackHost(host) || (origin !== null && origin !== `http://${host}`)) {
    return Response.json({ error: "Use the local dashboard." }, { status: 403 });
  }
  const { segments = [] } = await context.params;
  const path = segments.map(encodeURIComponent).join("/");
  const destination = `${workerUrl}/runs${path ? "/" + path : ""}`;
  const write = request.method === "POST";
  let body: string | undefined;
  if (write) {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return Response.json({ error: "Expected application/json." }, { status: 415 });
    }
    if (Number(request.headers.get("content-length")) > 1024) {
      return Response.json({ error: "Request is too large." }, { status: 413 });
    }
    try {
      body = await boundedText(request.body, 1024, AbortSignal.timeout(5000));
    } catch (error) {
      const oversized = error instanceof BodyLimitError;
      return Response.json({ error: oversized ? "Request is too large." : "Request body unavailable." }, { status: oversized ? 413 : 408 });
    }
  }
  try {
    const worker = await fetch(destination, {
      method: request.method,
      body,
      headers: write ? { "Content-Type": request.headers.get("content-type") ?? "" } : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return new Response(worker.body, { status: worker.status, headers: worker.headers });
  } catch {
    return Response.json({ error: "The local worker is unavailable." }, { status: 503 });
  }
}

export const GET = proxy;
export const POST = proxy;
