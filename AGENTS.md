# ProofPilot — repository instructions

## Purpose and scope

ProofPilot verifies AI-generated changes to the bundled Relay task board using independent browser checks and records evidence for the exact tested candidate. The MVP supports one local user, one active run, and one fixed feature request. Rehearsal uses scripted edits. Live AI uses model-generated edits. Both use the same authorization and verification pipeline.

Before changing code, read the relevant implementation and tests, plus the applicable documentation:
- [Product](docs/PRODUCT.md) and [architecture](docs/ARCHITECTURE.md) describe the supported scenario and implementation.
- [Roadmap](docs/ROADMAP.md) and [technical debt](docs/TECHNICAL_DEBT.md) distinguish planned work from proposed remedies and open decisions.
- [Conventions](docs/standards/conventions.md), [API rules](docs/standards/api_rules.md), and [testing](docs/standards/testing.md) for component contracts.
- [Current task](docs/execution/current_task.md), [work log](docs/execution/work_log.md), and [test evidence](docs/execution/test_evidence.md) for ongoing work and observed results.

Use the current implementation, package scripts, and tests to verify documentation claims. Report discrepancies rather than silently assuming stale documentation is correct. Update affected documentation when behavior changes. Keep setup in the [README](README.md), API and testing procedures in `docs/standards/`, and dated observations in `docs/execution/`. Preserve the distinction between observed results, intended behavior, and proposals.

## Engineering discipline

- Evaluate proposed solutions independently; challenge weak assumptions with concrete technical evidence and recommend alternatives when warranted. Revise conclusions when new evidence justifies it.
- Prefer correctness, security, reliability, maintainability, simplicity, and measured performance. Address root causes; consider edge cases, regressions, compatibility, and failure modes.
- For nontrivial changes, inspect the relevant flow, identify risks and trade-offs, and establish a concise plan. Ask only when unresolved ambiguity materially affects the outcome; otherwise state consequential assumptions.
- Keep diffs focused. Preserve existing behavior and user changes outside the requested scope. Avoid speculative abstractions, unrelated refactoring, dependencies, and architectural changes without justification.
- Never expose or commit secrets. Obtain explicit authorization before committing, pushing, merging, rewriting history, or making destructive changes. Use the GitHub CLI for GitHub work and prefix new branches with `fs/`.

## Engineering Squad workflow

- Use [Engineering Squad v1.0.0](https://github.com/fsoaz/engineering-squad/tree/v1.0.0) at commit `34661fc260c660f2c576df95f9426c0deb985d257aeca0f252043e2bc3240f95` from its separate checkout. Read the framework's `AGENTS.md`, relevant Skills, and their bundled references at that revision. Follow this repository's architecture, security boundaries, and validation commands for ProofPilot changes.
- Use Fast for routine reversible work. Keep scope, acceptance criteria, checks, and closeout in one short record. Use Standard for work requiring a specification, a protocol v2 handoff and report, and review. Use Critical for changes to credentials, sensitive data, permissions, or other material risks. Require explicit planning approval, independent security review, and human delivery approval for Critical work.
- Keep task records in `docs/execution/`. Pin the framework, application base, and specification revisions. Map each acceptance criterion to evidence for the exact reviewed candidate. Record actual checks and explain any that could not run. Validate formal handoffs before execution and handoff and report pairs before review. Obtain explicit authorization for commits, pushes, and delivery as required by the repository instructions.

## Repository map

| Path | Responsibility |
| --- | --- |
| `app/` | Next.js dashboard, styles, and same-origin runs API proxy |
| `runner/` | Persistent worker, generation, patch authorization, execution, verifier orchestration, storage, and Node tests |
| `agent/` | Eve configuration and candidate-generation instructions |
| `fixture/`, `rehearsal/` | Original Relay board and scripted candidates |
| `shared/` | Run protocol, local configuration, deterministic seed |
| `verifier/`, `Containerfile` | Trusted Playwright checks and isolated Chromium image |
| `scripts/` | Local service startup and credentialed generation smoke, and Rehearsal acceptance |
| `.github/workflows/ci.yml` | Automated type checking, regression tests, production build, and dependency audits |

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

## Development environment

Follow the [README](README.md) for prerequisites, commands, and provider selection. Use the pinned Node version and npm lockfiles. Keep local credentials in `.env.local` and generated evidence under the ignored `.proofpilot/` directory. Rebuild the verifier after changes to its code, dependencies, seed, or Containerfile.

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
