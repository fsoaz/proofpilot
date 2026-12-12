# Roadmap

## Implemented in the local MVP

- Fixed Relay archive request and eight Playwright acceptance checks.
- Scripted fail-then-pass rehearsal, plus Eve and direct OpenRouter and AI Gateway adapters for Live AI.
- Persistent local worker, bounded repairs, independent candidate verification, and interruption recovery.
- Run history, screenshots, source diffs, check results, and trace downloads.

## Open verifier bug

**Recommended next** — reproduce ambiguous Archive controls with a deterministic browser regression. Preserve a failed check and evidence when the candidate presents multiple matches. The current verifier exits with `ERROR`. [Handoff and acceptance criteria](execution/current_task.md#reproduce-ambiguous-archive-controls)

## Planned security work and accepted baseline

- **Accepted at `dbfd36e`** — request-size limits and evidence cache headers through both local HTTP entry points. [Acceptance record](execution/test_evidence.md#security-increment-acceptance-for-dbfd36e)
- **Next security increment, open** — credential isolation and bounded generation across direct providers and Eve. [Current task](execution/current_task.md)
- **Before an external pilot** — establish trusted verifier builds, transactional evidence publication and validation, scenario variation, and real isolation regression checks. Local authentication, storage limits, diagnostic handling, image and secret scanning, and repository governance also remain open.

## Demo validation

The credentialed OpenRouter smoke produced a valid structured patch with reasoning disabled. A direct repair using Chromium feedback and additional navigation instructions passed all eight acceptance checks. [OpenRouter repair evidence](execution/test_evidence.md#openrouter-archive-navigation-repair-2026-12-03-utc)

The [OpenRouter dashboard run](execution/test_evidence.md#openrouter-dashboard-verification-2026-12-12-utc) verified all eight checks on attempt 2 after a patch rejection. Four of [five subsequent dashboard runs](execution/test_evidence.md#five-openrouter-dashboard-runs-2026-12-12-utc) verified, including an automatic repair after a failed completion check. Ambiguous Archive buttons caused a verifier error in the remaining run.

## Deferred, without a delivery commitment

- Additional verified feature requests or third-party repositories.
- Multiple simultaneous runs and resuming unfinished work after a worker restart.
- Embedded trace viewer, hosted deployment, and advanced observability.

## Unresolved decisions

- What should a verdict guarantee beyond the current scenario, and who defines acceptance criteria for new requests?
- Will future use remain on a trusted local machine or require shared access? What source and diagnostic data may leave that environment?
- How long should evidence remain available, and what must be reproducible after the fixture or verifier changes?

The [technical debt register](TECHNICAL_DEBT.md) describes current limitations and proposed remedies. The [current task](execution/current_task.md) lists prerequisites, validation steps, and Live AI exit criteria.
