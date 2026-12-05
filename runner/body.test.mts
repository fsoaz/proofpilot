import assert from "node:assert/strict";
import test from "node:test";
import { boundedText, BodyLimitError } from "../shared/body.ts";

test("counts UTF-8 bytes and preserves split characters", async () => {
  const bytes = new TextEncoder().encode("é");
  function stream() {
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 1));
        controller.enqueue(bytes.slice(1));
        controller.close();
      },
    });
  }
  const signal = new AbortController().signal;
  assert.equal(await boundedText(stream(), 2, signal), "é");
  await assert.rejects(boundedText(stream(), 1, signal), BodyLimitError);
});

test("cancels a pending body read at the deadline", async () => {
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({ cancel() { cancelled = true; } });
  const controller = new AbortController();
  const read = boundedText(body, 1024, controller.signal);
  controller.abort();
  await assert.rejects(read, { name: "AbortError" });
  assert.equal(cancelled, true);
});
