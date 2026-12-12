# Architecture

The Next.js dashboard on `127.0.0.1:3000` calls a separate Node worker on port `4318` through a same-origin API proxy. The worker owns execution and run storage. Eve runs on port `4319` when Live AI is configured to use it. Launch the worker and dashboard separately when testing a dashboard restart during an active run.

| Component | Responsibility |
| --- | --- |
| [Dashboard](../app/page.tsx) | Starts runs, polls status, and renders provenance and evidence. |
| [Runs proxy](../app/api/runs/%5B%5B...segments%5D%5D/route.ts) | Checks host, origin, and submission limits before forwarding to the worker. See the [API contract](standards/api_rules.md). |
| [Worker](../runner/worker.mts) | Admits one active run and delegates generation, validation, and browser verification. |
| [Orchestrator](../runner/execute.mts) | Records transitions, passes feedback into repairs, and determines the verdict. |
| [Candidate generators](../runner/generators.mts) | Produce structured full-file replacements from the [Rehearsal script](../rehearsal/archive.js), direct OpenRouter or AI Gateway calls, or [Eve](../agent/agent.ts). |
| [Patch validator](../runner/patch.mts) | Authorizes replacements and applies them to an in-memory copy. Each repair starts from the latest accepted candidate. |
| [Verifier adapter](../runner/verifier.mts) | Prepares the container, sends source over stdin, and validates the returned checks, hash, and artifact signatures. |
| [Browser verifier](../verifier/browser.mjs) | Runs trusted checks and captures screenshots and traces for the exact source delivered to Chromium. |
| [Run store](../runner/store.mts) | Persists manifests and registered artifacts under `.proofpilot/runs` by default. |

## Run lifecycle

The dashboard posts a mode. The worker checks its in-memory admission flag and generator configuration, saves a new manifest, and returns a run ID with HTTP 202. The browser polls the workspace and selected run. Closing a browser tab leaves the worker running. The [launcher](../scripts/start.mts) supervises combined startup, so use independent processes for dashboard restarts.

The diagram shows the candidate loop. See [verdict rules](PRODUCT.md#what-a-verdict-means) for exhaustion, errors, and restart recovery.

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> BASELINING
    BASELINING --> GENERATING
    GENERATING --> VALIDATING_PATCH
    VALIDATING_PATCH --> APPLYING: authorized replacements
    APPLYING --> VERIFYING
    VERIFYING --> VERIFIED: all checks pass and evidence is committed
    VERIFYING --> REPAIRING: assertions fail and attempts remain
    VALIDATING_PATCH --> REPAIRING: patch rejected and attempts remain
    REPAIRING --> VALIDATING_PATCH
```

The worker reads the [original fixture](../fixture/) and checks that the seeded board supports completion and lacks the archive action. The generator receives the current source and feedback. Live AI sends these to the configured model service. A valid patch replaces one to three allowlisted files in memory, with limits of 32 KiB per file and 64 KiB per patch. The repository fixture stays unchanged.

## Evidence and data flow

The [shared protocol](../shared/protocol.ts) defines runs, attempts, events, checks, and evidence. There is no database.

1. The verifier hashes the ordered source filenames and contents with SHA-256. The worker independently computes the expected hash and checks the returned check IDs and statuses. A patch hash identifies the replacement list separately from the tested source hash.
2. The worker writes a PNG and ZIP trace for the baseline and each completed browser attempt. Candidate attempts also get a unified diff against the original fixture. A rejected patch records a reason without browser evidence.
3. Each run directory contains `manifest.json` with the lifecycle, attempts, evidence references, and artifact media types. `PROOFPILOT_DATA_DIR` overrides the default runs directory. Each file is synced and atomically renamed individually. Only registered artifacts are served.
4. The worker saves evidence before recording a passing verdict and `verifiedHash`. Startup marks unfinished manifests interrupted. The [store](../runner/store.mts) reads manifests to produce history summaries.

Relay task state is separate. The original board and scripted repair use browser `localStorage`. A reload stays in the same context and origin. A new verification starts with a fresh context and the developer-owned [seed](../shared/seed.mjs).

## Execution boundary

The candidate consists of three allowlisted static files. Tests and deterministic seed data are developer-owned. Each verification launches a fresh rootless Podman container with no external network, host mounts, or model credentials. Chromium remains sandboxed under a seccomp profile derived from the local Podman default, with a targeted allowance for Chromium's sandbox `chroot`. The verifier serves only the fixture on a dedicated loopback origin, blocks Service Workers and off-origin requests, and applies process, memory, and time limits.

The [image](../Containerfile) runs as a non-root user with a read-only filesystem, dropped capabilities, and no new privileges. The worker selects a local tag. The services rely on a trusted local host and have no user authentication. See [technical debt](TECHNICAL_DEBT.md) for image provenance, credential inheritance, and evidence integrity limits.
