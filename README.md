# ProofPilot

ProofPilot tests a change to Relay, a bundled task board, in Chromium. The current request is **Archive completed tasks**. Choose scripted edits or model-generated edits, then inspect the checks, screenshots, diffs, and Playwright traces for each tested candidate.

## Run locally

Use Linux with rootless Podman, seccomp enabled, and user namespaces available to Chromium. Use npm and the Node.js version in [`.node-version`](.node-version) (26.13.1). From the repository root, run

```sh
npm ci
npm run build:verifier
npm run dev
```

Open [the dashboard](http://127.0.0.1:3000) and choose **Run rehearsal**. No provider key is needed. Use a trusted local machine. The services bind to loopback and have no user login. Only one run can be active at a time.

### Walk through Rehearsal

1. Open the **Before** screenshot to inspect the original board.
2. Select **Attempt 1** and **Checks**. Archiving works in memory. Reload restores the completed tasks to the active board, so `persistence` fails and two dependent checks are skipped.
3. Select **Attempt 2**. The repair saves the archive state. Expect all eight checks to pass. Compare screenshots, find the added save call in **Code diff**, and download the trace.
4. Reopen the run from **Run history**. The worker saves evidence in `.proofpilot/runs/<run-id>/` by default. Set `PROOFPILOT_DATA_DIR` on the worker to use another run directory.

## Live AI

Live AI sends the feature request, current fixture or candidate source, and feedback to the selected model service. Both the smoke command and dashboard runs can incur provider charges.

1. Use [`.env.example`](.env.example) as a template for an ignored `.env.local` in the project root. Set `PROOFPILOT_GENERATOR` and the corresponding key. The example explicitly selects OpenRouter.
2. For a direct provider, run `npm run smoke:live` with HTTPS access to the provider. For Eve, first start `npm run worker` and leave it running in another terminal. The smoke requests one patch, authorizes it, and prints the model, changed filenames, and candidate hash. It does not run Chromium.
3. Start the dashboard and worker with the chosen configuration. If the worker is already running with that configuration, use `npm run dashboard` alone. Restart the worker after configuration changes.
4. Choose **Live AI** and follow the timeline. A first-attempt pass ends the run. The worker can request up to two repairs. See [Live AI exit criteria](docs/execution/current_task.md#live-ai-exit-criteria) for how to validate the full flow.

| Selector | Credential | Route and configured model |
| --- | --- | --- |
| `openrouter` | `OPENROUTER_API_KEY` | OpenRouter, `deepseek/deepseek-v4.1-flash-1017` |
| `gateway` | `AI_GATEWAY_API_KEY` | Direct Vercel AI Gateway, `openai/gpt-5.4` |
| `eve` | `AI_GATEWAY_API_KEY` | Local Eve service via AI Gateway, `openai/gpt-5.4` |

With the selector unset, the worker chooses Eve if only the Gateway key is present. Otherwise it selects OpenRouter. If Live AI is unavailable, check the selected provider and key against this table. The dashboard currently shows a Gateway-specific hint for all configuration failures.

## Development

- **Combined startup.** `npm run dev` starts the worker and dashboard. The launcher also starts Eve when selected and configured. If the dashboard or worker exits, the launcher stops the other services.
- **Independent startup.** Run `npm run worker` and `npm run dashboard` in separate terminals to restart the dashboard during an active run. Restarting the worker marks unfinished runs `INTERRUPTED` and preserves committed evidence.
- **Local production build.** Run `npm run build`, then `npm start` for the combined services.
- **Verifier changes.** Repeat `npm run build:verifier` after editing the verifier, its dependencies, the seed, or the Containerfile. The worker uses the locally built image.

Run `npm run typecheck`, `npm test`, and `npm run build` for the main CI checks. The Node tests cover request bodies, provider routing, patch authorization, repair sequencing, attempt exhaustion, infrastructure errors, and recovery. CI also audits both npm lockfiles. See [testing procedures](docs/standards/testing.md) for real browser and HTTP acceptance.

## Project documentation

- [Product and verdict rules](docs/PRODUCT.md) · [Architecture and data flow](docs/ARCHITECTURE.md) · [Runs API](docs/standards/api_rules.md)
- [Roadmap](docs/ROADMAP.md) · [Technical debt](docs/TECHNICAL_DEBT.md) · [Recorded test evidence](docs/execution/test_evidence.md)
- [Engineering instructions](AGENTS.md) · [Development conventions](docs/standards/conventions.md)
