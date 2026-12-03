# ProofPilot — repository instructions

## Purpose and scope

ProofPilot verifies AI-generated changes to the bundled Relay task board using independent browser checks and records evidence for the exact tested candidate. The MVP supports one local user, one active run, and one fixed feature request. Rehearsal is scripted; Live AI is model-generated. Both use the same authorization and verification pipeline.

Before changing code, read the relevant implementation and tests, plus the applicable documentation:
- [Product](docs/context/product.md), [architecture](docs/context/architecture.md), and [roadmap](docs/context/roadmap.md) for scope and design.
- [Conventions](docs/standards/conventions.md), [API rules](docs/standards/api_rules.md), and [testing](docs/standards/testing.md) for component contracts.
- [Current task](docs/execution/current_task.md), [work log](docs/execution/work_log.md), and [test evidence](docs/execution/test_evidence.md) for ongoing work and observed results.

Use the current implementation, package scripts, and tests to verify documentation claims. Report discrepancies rather than silently assuming stale documentation is correct. Update affected documentation when behavior changes.

## Engineering discipline

- Evaluate proposed solutions independently; challenge weak assumptions with concrete technical evidence and recommend alternatives when warranted. Revise conclusions when new evidence justifies it.
- Prefer correctness, security, reliability, maintainability, simplicity, and measured performance. Address root causes; consider edge cases, regressions, compatibility, and failure modes.
- For nontrivial changes, inspect the relevant flow, identify risks and trade-offs, and establish a concise plan. Ask only when unresolved ambiguity materially affects the outcome; otherwise state consequential assumptions.
- Keep diffs focused. Preserve existing behavior and user changes outside the requested scope. Avoid speculative abstractions, unrelated refactoring, dependencies, and architectural changes without justification.
- Do not commit secrets, rewrite history, merge changes, or perform destructive operations without authorization.

## Repository map

| Path | Responsibility |
| --- | --- |
| `app/` | Next.js dashboard, styles, and same-origin runs API proxy |
| `runner/` | Persistent worker, generation, patch authorization, execution, verifier orchestration, storage, and Node tests |
| `agent/` | Eve configuration and candidate-generation instructions |
| `fixture/`, `rehearsal/` | Original Relay board and scripted candidates |
| `shared/` | Run protocol, local configuration, deterministic seed |
| `verifier/`, `Containerfile` | Trusted Playwright checks and isolated Chromium image |
| `scripts/` | Local service startup and credentialed generation smoke |
| `.github/workflows/ci.yml` | Automated type checking, regression tests, and production build |

The worker owns execution and run storage; the dashboard starts and observes runs. Preserve that boundary and the ability to restart the dashboard independently.

## Security and verification invariants

Treat generated patches, candidate code, model responses, and candidate-produced output as untrusted.

- Authorize only structured full-file replacements of `index.html`, `styles.css`, and `app.js`. Preserve rejection of malformed or duplicate replacements, non-allowlisted paths, unchanged candidates, symlinks, and size violations (32 KiB per file, 64 KiB total).
- Keep acceptance checks, deterministic seed, verifier configuration, run state, and evidence reporting outside candidate control. Never weaken assertions, hard-code verdicts, or alter seed data to make a candidate pass.
- Run candidates only inside the isolated browser runtime: fresh rootless Podman container, non-root user, read-only filesystem, no external network or host mounts, no model credentials, dropped capabilities, no new privileges, deny-by-default seccomp with the existing targeted Chromium allowance, and bounded CPU, memory, processes, and time. Keep Chromium sandboxed; do not introduce an insecure fallback.
- Preserve loopback-only services, host/origin validation, request limits, and registered-artifact access. Keep provider credentials out of browser bundles, candidate inputs, logs, and evidence.
- Use `shared/protocol.ts` as the source of truth for statuses, check IDs, and run contracts. Keep candidate origin separate from the verification verdict.
- Require a matching tested source hash, all eight required checks passing, and committed evidence before reporting `VERIFIED`. Preserve atomic manifest/artifact writes and cumulative diffs against the original source. Never equate successful generation or patch authorization with browser verification.
- Preserve cumulative repairs from the latest accepted candidate, the two-attempt Rehearsal and three-attempt Live AI limits, and the distinction between assertion exhaustion (`FAILED`), infrastructure errors or exhaustion without a valid candidate reaching browser verification (`ERROR`), and recovery of unfinished runs (`INTERRUPTED`). Rejected patches consume an attempt without modifying the accepted source.

## Development commands

Use the Node version in `.node-version`, npm, and committed lockfiles. Browser verification requires Linux with rootless Podman, seccomp, and Chromium user namespaces.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run build:verifier` | Build the verifier image; rebuild after changes to verifier code, dependencies, seed, or Containerfile |
| `npm run dev` | Start worker and dashboard at http://127.0.0.1:3000 |
| `npm run worker` / `npm run dashboard` | Start services separately |
| `npm run typecheck` | TypeScript validation |
| `npm test` | Node regression tests |
| `npm run build` / `npm start` | Build / run the production dashboard |
| `npm run smoke:live` | Generate and authorize one real structured patch; not browser verification |

Configure Live AI through `.env.local` using `.env.example` and the README. `PROOFPILOT_GENERATOR` accepts `openrouter` (requires `OPENROUTER_API_KEY`), `gateway` or `eve` (require `AI_GATEWAY_API_KEY`). Direct providers require HTTPS access; Eve also requires its local service running. With no selector, OpenRouter is the default unless only the Gateway key is configured, in which case Eve is selected. Keep generated evidence in the ignored `.proofpilot/` directory.

## Coding conventions

Match nearby code: two-space indentation, double quotes, semicolons, camelCase functions and variables, PascalCase components and types, and `.mts` for Node runner modules. Reuse shared contracts rather than duplicating status strings or check definitions. Place runner regression tests in `runner/*.test.mts`. Keep lockfile changes intentional.

## Validation and evidence

- For code changes, run the CI checks: `npm run typecheck`, `npm test`, and `npm run build`. Add focused regression coverage for changed behavior and bug fixes. There is no dedicated lint script; do not invent one.
- For fixture, rehearsal, verifier, seed, or run lifecycle changes, rebuild the verifier when needed and run Rehearsal. Expect attempt 1 to fail `persistence` with dependent checks skipped; attempt 2 must pass all eight. Confirm registered screenshots, diffs, and traces are accessible.
- For recovery changes, interrupt and restart the worker; confirm unfinished runs become `INTERRUPTED` with committed evidence preserved. For dashboard/API changes, exercise affected flows and failure states; include screenshots for visible changes.
- For provider/generation changes, run the credentialed smoke and, when authorized credentials and infrastructure are available, a full dashboard Live AI run. Record actual generator, model, provider, verdict, and evidence location. A smoke pass or isolated candidate verification is not proof of a verified dashboard run.
- Report the exact checks run, their observed results, and any skipped or blocked checks with reasons. Do not fabricate test results, benchmarks, screenshots, or evidence. For documentation-only changes, review links, commands, and consistency with source; runtime checks are not normally necessary.

## Delivery

Use short imperative commit subjects (e.g. `docs: refine agent guidelines`). In the final summary or PR, describe behavior changes, important decisions, risks, assumptions, validation results, and remaining gaps. Link related issues when available. Update execution notes when they materially affect ongoing work, and record only observed evidence.
