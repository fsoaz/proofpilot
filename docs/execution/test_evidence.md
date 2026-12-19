# Test evidence

## Production rehearsal

Run ID `901dfddf-3a40-42fb-952b-6a6923a7cf47` finished **Verified**. Both candidates were scripted and tested in Chromium inside rootless Podman.

| Stage | Observed |
| --- | --- |
| Baseline | Archive control absent as expected. Existing task completion passed. |
| Attempt 1 | Archiving and Archive view passed before reload. Persistence failed. Two dependent checks were skipped. |
| Attempt 2 | All eight acceptance checks passed after saving archive state. |
| Evidence | Baseline and candidate screenshots loaded. The diff included the added persistence call. The candidate trace downloaded and had a ZIP signature. |

The verified candidate hash was `c124e3b700fef4eebaf801337a77a2683622dc24719956dd6b82bf938231dc78`. The original artifacts were saved under `.proofpilot/runs/901dfddf-3a40-42fb-952b-6a6923a7cf47/` in the implementation workspace. This directory is local and ignored by Git. Run Rehearsal to reproduce the evidence in another checkout.

## Other checks

- `npm test` passed all six regression tests. Type checking and the Next.js production build passed.
- Dashboard browser testing covered refresh during a run, concurrent-start rejection, attempt switching, trace download, history, and a 390 px viewport.
- A worker process was stopped during verification and restarted. The run returned `INTERRUPTED` with its saved baseline. A fresh run started from the original fixture, verified, and remained available after another worker restart.
- Eve's health and info endpoints responded locally. Credentialed model generation was unverified because the workspace had no AI Gateway key. [Live AI validation steps](current_task.md)

## Live validation preflight, 2026-12-01 UTC

Rehearsal ran from clean commit `a3b12fa7f04a25c862e0fd0877b4d345a2810342` on Fedora Linux 45 with Node 26.13.1, locked dependencies and rootless Podman 6.2.1. The rebuilt verifier image ID was `165406d71c566baec5215eb586932b5b485062580585422279ab443bbc464a8b`.

The dashboard API started run `851ded4d-40de-4123-8d50-7f2006a46929`. Attempt 1 failed persistence and skipped the two dependent checks. Attempt 2 passed all eight and reached VERIFIED after 19.3 seconds total. Its verified hash matched the earlier rehearsal. The manifest and browser artifacts are under `.proofpilot/runs/851ded4d-40de-4123-8d50-7f2006a46929/`.

Live generation and verification were blocked. The smoke command exited at the missing AI_GATEWAY_API_KEY check. Credentialed requests and live dashboard runs both totaled zero. Live repair was unobserved.

## OpenRouter smoke attempt, 2026-12-03 UTC

The direct HTTP generator was configured for OpenRouter using model `deepseek/deepseek-v4.1-flash-1017` (DeepSeek V4.1 Flash 1017). The environment check confirmed `OPENROUTER_API_KEY` was present, `AI_GATEWAY_API_KEY` was absent, and `PROOFPILOT_GENERATOR=openrouter`; the secret value was not printed or recorded. The smoke command was `npm run smoke:live`.

The request targeted `https://openrouter.ai/api/v1/chat/completions` with the existing strict JSON Schema patch format. It did not reach the provider: Node's fetch failed during DNS lookup with `getaddrinfo EAI_AGAIN openrouter.ai`. No candidate, provider response, or model usage data was returned, so generation and browser verification remain unverified. Because the connection failed before an HTTP response, provider-side billing cannot be confirmed from this run. The local project runtime was Node `v22.23.1`, while `.node-version` specifies `26.13.1`.

The OpenRouter model identifier was confirmed against [OpenRouter's DeepSeek model listing](https://openrouter.ai/deepseek/), which lists `deepseek/deepseek-v4.1-flash-1017` and a listed rate of $0.05/M input tokens and $0.15/M output tokens at the time checked. No raw key or credential was included in this evidence.

### Retry

A second invocation of `npm run smoke:live` failed with the same DNS resolution error, `getaddrinfo EAI_AGAIN openrouter.ai`, before receiving an HTTP response. Neither attempt produced a candidate or provider usage data.

## OpenRouter smoke outside the sandbox, 2026-12-03 UTC

Ran `PROOFPILOT_GENERATOR=openrouter npm run smoke:live` on Node 26.13.1 from the working tree based on `e42565f`. The process ran outside the sandbox that produced `EAI_AGAIN` and used `OPENROUTER_API_KEY` from `.env.local`. The smoke sent one request with no retries, using the Relay fixture and the `candidate_patch` strict JSON Schema.

| Measurement | Result |
| --- | --- |
| Request started | `2026-12-03T02:16:53.593Z` |
| Endpoint | `POST https://openrouter.ai/api/v1/chat/completions` |
| Requested and returned model | `deepseek/deepseek-v4.1-flash-1017` |
| Serving provider | Cohere |
| HTTP status and time to read the response | `200` in 41.072 seconds |
| Completion token limit and finish reason | 7,000 and `length` |
| Prompt tokens | 1,413, with 0 cached |
| Completion tokens | 7,000, all reported as reasoning tokens |
| Total tokens | 8,413 |
| Cost reported in `usage.cost` | USD 0.002962495 |
| Smoke exit status | `1` |

The response confirmed connectivity, authentication, and model routing. The completion reached its full token limit in reasoning and yielded no usable structured patch. Local authorization stopped with `PatchError: Expected an explanation and one to three file replacements.` There were no changed files or candidate hash. Live browser verification and feedback-driven repair remain pending.

The local evidence is in the ignored `.proofpilot/openrouter-smoke.ZZMyKX/` directory. `request.json` holds response metadata and the generation ID for activity lookup, and `stdout.log` and `stderr.log` hold the command output. The logs omit the API key and the request and response bodies. [OpenRouter usage accounting](https://openrouter.ai/docs/cookbook/administration/usage-accounting)

### Routing regression checks

On the same working tree, all 10 Node tests, TypeScript checking, and the production build passed on Node 26.13.1. The worker returned HTTP `422` when OpenRouter was selected without its key, even with an AI Gateway key present. Rehearsal run `28dbe7de-646d-4135-b8f1-4de24aad46b5` reached `VERIFIED`. Attempt 1 failed `persistence` and skipped two dependent checks. Attempt 2 passed all eight browser checks. The Rehearsal manifest and artifacts are under `.proofpilot/provider-routing.8HadSf/28dbe7de-646d-4135-b8f1-4de24aad46b5/`.

## OpenRouter smoke with low reasoning effort, 2026-12-03 UTC

Ran `PROOFPILOT_GENERATOR=openrouter npm run smoke:live` on Node 26.13.1 outside the sandbox. The smoke sent a single `POST` to `https://openrouter.ai/api/v1/chat/completions` with strict JSON Schema, `reasoning.effort: "low"`, `provider.require_parameters: true`, and the same 7,000-token completion limit.

| Measurement | Result |
| --- | --- |
| Request started | `2026-12-03T02:32:01.259Z` |
| Requested and returned model | `deepseek/deepseek-v4.1-flash-1017` |
| Serving provider | DeepInfra |
| HTTP status and time to read the response | `200` in 46.575 seconds |
| Finish reason | `length` |
| Prompt tokens | 1,413, with 0 cached |
| Completion tokens | 7,000, including 5,153 reasoning tokens |
| Total tokens | 8,413 |
| Response message content | 5,943 bytes |
| Cost reported in `usage.cost` | USD 0.002196474 |
| Smoke exit status | `1` |

The response contained message content and reached the completion limit. Patch authorization returned `PatchError: Expected an explanation and one to three file replacements.` A candidate hash and a live browser verdict remain pending. The earlier request was served by Cohere, so the change in reasoning token count cannot be attributed to the effort setting alone.

The metadata and command output are in the ignored `.proofpilot/openrouter-smoke-low.suMzJr/` directory. The evidence captures the response content size and omits the content itself and the credential.

All 10 Node tests and TypeScript checking passed. The request test covers both the OpenRouter arguments and the AI Gateway payload. Rehearsal run `e234061f-8309-4b65-96d3-d776abbdbf67` failed `persistence` on attempt 1 and reached `VERIFIED` with all eight browser checks passing on attempt 2. Its manifest and artifacts are under `.proofpilot/openrouter-low-rehearsal.n5sXon/e234061f-8309-4b65-96d3-d776abbdbf67/`.

## OpenRouter smoke with reasoning disabled, 2026-12-03 UTC

Ran `PROOFPILOT_GENERATOR=openrouter npm run smoke:live` on Node 26.13.1 outside the sandbox. The smoke sent one request to the OpenRouter Chat Completions endpoint with strict JSON Schema, the 7,000-token completion limit, `reasoning.effort: "none"`, and `provider.only: ["deepinfra/fp8"]` with `require_parameters: true`.

| Measurement | Result |
| --- | --- |
| Request started | `2026-12-03T02:38:27.248Z` |
| Requested and returned model | `deepseek/deepseek-v4.1-flash-1017` |
| Serving provider | DeepInfra |
| HTTP status and time to read the response | `200` in 11.091 seconds |
| Finish reason | `stop` |
| Prompt tokens | 1,388, with 0 cached |
| Completion tokens | 2,339, with 0 reasoning tokens |
| Total tokens | 3,727 |
| Response message content | 7,683 bytes |
| Cost reported in `usage.cost` | USD 0.00082369 |
| Smoke exit status | `0` |
| Changed files | `index.html`, `styles.css`, and `app.js` |
| Candidate SHA-256 | `d19cebc56ca0e551aeeb5aff56396b5837ea59e3dc1118fb786ad66d49fe1d27` |

Local patch authorization and application passed. The trusted Chromium verifier ran on the same candidate hash in rootless Podman, with one original-fixture baseline and one candidate verification. The baseline showed the expected missing archive control and working task completion.

| Browser result | Checks |
| --- | --- |
| Passed | `control`, `moved`, `retained`, `completion` |
| Failed | `visible` |
| Skipped after the failure | `persistence`, `explicit`, `duplicates` |

The candidate rendered an `Archived tasks` section and omitted the `Archive` button used to open the archive view. Chromium timed out after 2,500 ms waiting for the button. The browser verdict was `FAILED`. The smoke and offline browser verification used one model request total and ended before repair.

The ignored `.proofpilot/openrouter-smoke-none.VOMnn7/` directory contains the request metadata, smoke logs, accepted candidate source, browser verdict, diff, screenshots, and traces. All 10 Node tests and TypeScript checking passed, including the assertions for OpenRouter's routing and reasoning fields.

## OpenRouter archive navigation repair, 2026-12-03 UTC

Called the existing OpenRouter generator directly with the saved candidate from the preceding smoke and the exact Chromium failure for `visible`. The request used Node 26.13.1, strict JSON Schema, the same 7,000-token completion limit, `reasoning.effort: "none"`, and `provider.only: ["deepinfra/fp8"]` with `require_parameters: true`.

| Measurement | Result |
| --- | --- |
| Request started | `2026-12-03T02:45:52.278Z` |
| Endpoint | `POST https://openrouter.ai/api/v1/chat/completions` |
| Model and serving provider | `deepseek/deepseek-v4.1-flash-1017` via DeepInfra |
| HTTP status and time to read the response | `200` in 11.656 seconds |
| Finish reason | `stop` |
| Prompt tokens | 2,566, with 0 cached |
| Completion tokens | 2,409, with 0 reasoning tokens |
| Total tokens | 4,975 |
| Response message content | 8,068 bytes |
| Cost reported in `usage.cost` | USD 0.000959714 |
| Files replaced by the repair | `app.js`, `styles.css` |
| Parent SHA-256 | `d19cebc56ca0e551aeeb5aff56396b5837ea59e3dc1118fb786ad66d49fe1d27` |
| Repaired SHA-256 | `1f4261a807194d4b6dc2f79018a7339deb5d11f4392c6b0d57942784edaf9b9a` |

Local authorization and application passed. The repair populated `#views` with the two navigation buttons and switched the visibility of the active and archive regions. The trusted verifier ran the repaired candidate in Chromium inside rootless Podman in 3.232 seconds and returned the repaired candidate hash.

### Feedback sent to the generator

```text
Failed check: Archived tasks appear in the Archive view.
locator.click: Timeout 2500ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Archive', exact: true })

Repair the supplied candidate. Use the existing #views navigation to render two native buttons with exact accessible names "Active" and "Archive". They switch the visible region between "Active tasks" and "Archived tasks". A restore button on an individual task is separate from the global "Active" control.

Start on the active board. Clicking "Archive completed" moves completed items and keeps the active board open. Clicking "Archive" shows only the archived list, and clicking "Active" returns to the active board. Keep the navigation available in both views.

Preserve the existing task storage, checkbox behavior, and duplicate prevention. After reloading, switching to Archive must show the same archived tasks. Return complete replacements only for files that need to change.
```

### Chromium results before and after repair

| Check | Initial candidate | Repaired candidate |
| --- | --- | --- |
| `control` | Passed | Passed |
| `moved` | Passed | Passed |
| `retained` | Passed | Passed |
| `visible` | Failed | Passed |
| `persistence` | Skipped | Passed |
| `completion` | Passed | Passed |
| `explicit` | Skipped | Passed |
| `duplicates` | Skipped | Passed |
| **Verdict** | **FAILED · 4/8** | **VERIFIED · 8/8** |

### Aggregate metrics

| Metric | Initial candidate and repair | All four recorded HTTP 200 runs |
| --- | ---: | ---: |
| OpenRouter requests | 2 | 4 |
| Prompt tokens | 3,954 | 6,780 |
| Completion tokens | 4,748 | 18,748 |
| Reasoning tokens included in completion | 0 | 12,153 |
| Total tokens | 8,702 | 25,528 |
| Sum of measured response times | 22.747 s | 110.394 s |
| Sum of provider-reported costs | USD 0.001783404 | USD 0.006942373 |

The response time totals cover each HTTP request through reading its response body. The repaired candidate's 3.232-second Chromium verification was measured separately. Earlier DNS failures yielded no provider usage records.

### Local artifacts

The repair files are in the Git-ignored `.proofpilot/openrouter-archive-repair.KexPsx/` directory.

| Files | Contents |
| --- | --- |
| `request.json`, `feedback.txt` | Request and response metadata, OpenRouter generation ID, and the exact feedback |
| `repair.json`, `candidate.json` | Changed files, parent and repaired hashes, and the patched source |
| `browser.json` | Eight check results, matched candidate hash, verifier duration, and verdict |
| `repair.diff`, `candidate.diff` | Changes against the parent candidate and against the original fixture |
| `candidate.png`, `candidate.zip` | Chromium screenshot and Playwright trace |

The repair and Chromium check ran directly through the generator and verifier. A verified Live AI dashboard run remains pending.

## Security increment acceptance for dbfd36e

Accepted the request-size and artifact-cache behavior of product commit `dbfd36ed6d34fd715828abaebbc14b28510e9ad8` using Node 26.13.1 and the production dashboard API. Type checking, all 12 Node tests, and the production build passed. Root and verifier npm audits each reported zero vulnerabilities. The installed local verifier image ID observed before execution was `165406d71c566baec5215eb586932b5b485062580585422279ab443bbc464a8b`.

| Entry point | Rehearsal run ID | Result |
| --- | --- | --- |
| Dashboard proxy | `9da483cf-5ca6-4ee2-ace5-305a24156abd` | VERIFIED |
| Direct worker | `497b89c5-dea9-4d0e-9117-b76909e13c2e` | VERIFIED |

Both routes rejected chunked 1,025-byte requests with HTTP 413 and the history remained empty. Each accepted a 1,024-byte request. In both runs, attempt 1 passed five checks, failed persistence and skipped explicit and duplicates. Attempt 2 passed all eight. Both verified hashes matched the passing attempt and each other: `c124e3b700fef4eebaf801337a77a2683622dc24719956dd6b82bf938231dc78`. Baseline and attempt screenshots and traces, plus both attempt diffs, downloaded through both routes with the expected file signatures or diff hunks and Cache-Control no-store.

Local evidence is under `.proofpilot/accept-dbfd36e.NCOf8V/<run-id>/`. Follow the [acceptance procedure](../standards/testing.md#security-increment-acceptance) to produce fresh evidence. This milestone covers Rehearsal and the tested HTTP boundaries. Credentialed generation, verifier provenance and external pilot approval remain open.

## Validation baseline at 344b71f

- [GitHub Actions](https://github.com/fsoaz/proofpilot/actions/runs/47558931765) passed clean installation, type checking, all 12 Node tests, production build, and both npm audits. The audits reported zero vulnerabilities at that time. No lint or coverage gate is configured.
- Local Node 26.13.1 checks passed type checking, 12 tests and build. The [acceptance script](../../scripts/accept-rehearsal.mts) verified Rehearsal via dashboard `e18d07d1-f2be-4734-ab87-45f3cb00ab12` and worker `20cb7b2d-d654-4de4-b28b-5a0fbc3f88c3`. Both reproduced the historical passing hash. Temporary artifacts may expire.
- Local browser runs used existing dependencies after a clean install was blocked. The default shell reported Node 22.23.4. Installed diff, Eve, lucide-react, @types/node, and @types/react differed from the lockfile. Clean-install browser acceptance remains outstanding.
- A temporary Ollama adapter using `qwen3:4b` encountered two transport errors or timeouts. A narrower JavaScript-only prompt exhausted three attempts with `FAILED` in run `1455c5c9-2141-4295-a399-f427a4065b06`. No native Ollama integration was added.

## OpenRouter dashboard verification, 2026-12-12 UTC

Run `2b67dd6b-7fc5-471e-9eb1-076a9907fe50` reached **VERIFIED** in 27.004 seconds (02:21:55–02:22:22 UTC). Playwright selected Live AI and clicked Run Live AI in the production dashboard. The worker used the original prompt, patch rules, and isolated Chromium verifier. Both attempts reported OpenRouter, `deepseek/deepseek-v4.1-flash-1017`, and DeepInfra.

- The separate smoke initially hit sandbox DNS failure. With HTTPS access it authorized a three-file patch with hash `4bd18f13aad94e8dcad942c3e8490ddf9920933bf02fae9ab95a1e411c24b289`.
- Dashboard attempt 1 failed patch authorization with “Expected an explanation and one to three file replacements.” It produced no candidate browser evidence. The worker passed the rejection to attempt 2 automatically.
- Attempt 2 changed `index.html` and `app.js`. All eight checks passed. Reapplying the stored diff to the fixture in memory reproduced the evidence and verified SHA-256 `6a866ce0a3e4e387313dbafd0b73e44c3c6f4704bb047703511261ea01318dd7`.
- All five registered artifacts were retrieved via the proxy with valid signatures or diff hunks and no-store headers. Both traces passed ZIP integrity checks. The dashboard showed Verified and eight checks, rendered the diff, and downloaded the trace.

Local evidence is under `.proofpilot/runs/2b67dd6b-7fc5-471e-9eb1-076a9907fe50/`. The dashboard capture is `.proofpilot/dashboard-2b67dd6b-7fc5-471e-9eb1-076a9907fe50.png`. This run demonstrated automatic recovery from patch rejection. No browser assertion failed, so automatic repair of a Chromium failure remains unobserved in a dashboard run.

Environment: application source at `344b71f`, Node 26.13.1, existing verifier image `165406d71c566baec5215eb586932b5b485062580585422279ab443bbc464a8b`. The production build and worker used the existing local dependency versions, including diff 8.0.4, Eve 1.1.0 and lucide-react 1.76.0. A clean lockfile installation was not tested in this run.

## Five OpenRouter dashboard runs, 2026-12-12 UTC

Five new sequential Live AI submissions used the preceding dashboard environment and unchanged application source, prompt, three-attempt limit, and verifier. The earlier smoke and dashboard run are excluded. All nine generation attempts reported OpenRouter, `deepseek/deepseek-v4.1-flash-1017`, and DeepInfra. Services restarted between runs 2 and 3. No failed run was replaced.

| Run ID | Seconds | Attempts in order | Verdict |
| --- | ---: | --- | --- |
| `7f649927-9470-42d6-b1ca-e2a8ddda86a1` | 24.542 | Patch rejected → 8/8 | VERIFIED |
| `afa5dd45-a7c2-4a47-a1f9-0b63fe8d0ff1` | 44.048 | Patch rejected → visible failed → ambiguous Archive buttons | ERROR |
| `7ca3648e-aed3-466f-89cb-ffd8f99398da` | 17.935 | 8/8 | VERIFIED |
| `53fc3521-8761-4fc5-8b30-63fbe3f30f56` | 18.442 | 8/8 | VERIFIED |
| `f0767fd7-ca0f-4962-8d2d-25f27b418c5d` | 34.943 | completion failed → 8/8 | VERIFIED |

Four of five verified, including two on the first attempt. The mean was 1.8 attempts and 27.982 seconds per run, with a median of 24.542 seconds from creation to terminal event across all five. One of two runs with a browser assertion failure subsequently verified. These are observations from a small sample. The manifests do not report costs.

- Run 2 timed out looking for Archive. After feedback, two disabled per-task buttons matched that exact name. Playwright raised a strict mode error at [the Archive click](../../verifier/browser.mjs#L117). The verifier exited before returning attempt 3 evidence. The worker retained the baseline and attempt 2 records.
- Run 5 timed out locating the checkbox named Run launch QA. The next input included the exact assertion details. The model changed the checkbox accessible name from a longer phrase to the task title. Chromium passed all eight checks without manual guidance. The verified hash was `2b2c2362529b7e58d948a841e1685957218535f5ad2a9d33f54f6e6508c8b4c5`.

Each follow-up input matched the preceding rejection or failed assertions. All 28 registered artifacts were retrieved through the dashboard proxy with no-store headers and checked for signatures or diff hunks. All 11 trace archives passed ZIP integrity checks. Reapplying all six recorded candidate diffs to the original fixture reproduced their hashes. All four verified hashes matched their passing candidates. Evidence is under `.proofpilot/runs/<run-id>/` with dashboard captures at `.proofpilot/dashboard-<run-id>.png`.

### OpenRouter session cost

The user reported a session total of **USD 0.0087** from OpenRouter. No itemized billing data was supplied to separate the smoke, the initial dashboard run, and the five-run batch.

## Archive control regression and Rehearsal, 2026-12-19 UTC

[PP-001](PP-001-handoff.json) used Node 26.13.1, a clean `npm ci` in a temporary checkout, and rootless Podman with seccomp. The verifier image was rebuilt in temporary storage and had image ID `5dd24d9b9342179d515ba78b1938b7d747b695e5fc4f1d4009296541a903e317`. The tested `verifier/browser.mjs` had SHA-256 `f559a5d4a57d570fde67dc7adccacc389aef39b71fd6a14bafbdf0b9d0c540fe`.

| Check | Observed result |
| --- | --- |
| Engineering Squad v1.0.0 `validate_handoff.py` | Passed Draft 2020-12 schema and declared-context checks. |
| `npm run typecheck`, `npm test`, `npm run build` | Passed, including all 12 Node tests. |
| `node scripts/accept-archive-controls.mts` on the original verifier | Reproduced the Playwright strict mode error in run `17632e86-117d-4039-8e64-298014cec5fd`. The worker reported `ERROR` and retained only the baseline artifacts. |
| Archive control regression on the rebuilt verifier (`AC-1`, `AC-2`) | In both runs, the first candidate failed `visible`, skipped `persistence`, `explicit`, and `duplicates`, and retained a screenshot and trace. The assertion reached the next repair. Run `29cb4619-1b84-4ed5-a6cf-b7ca96d998d3` reached `VERIFIED` after repair. Run `174c866a-5378-49ed-914e-e110a9f3ea00` reached `FAILED` after both candidates were ambiguous. The Node suite also passed the verifier setup failure test, which requires `ERROR`. |
| `node scripts/accept-rehearsal.mts` (`AC-3`) | Dashboard run `5c1e5ed4-d6fb-4c49-b0c9-c17617a25d60` and worker run `447d3bbd-3744-43d7-ad84-14b077a5545c` each rejected oversized submissions, failed `persistence` on attempt 1, and passed all eight checks on attempt 2. Both returned the historical verified hash `c124e3b700fef4eebaf801337a77a2683622dc24719956dd6b82bf938231dc78`. All expected artifacts were accessible through both routes. |
| Scope and evidence review | The fixture, seed, acceptance definitions, worker verdict logic, and lockfiles were unchanged. The implementation session reviewed the diff and manifests, verified the retained ZIP archives, and compared the tested source with the working copy. |

Manifests and artifacts are retained locally under `.proofpilot/PP-001-joamjojm/`. These runs used scripted candidates and no provider credentials.
