# Engineering handoff

## Current state at `344b71f`

This handoff documents the tested application at `344b71f`. It introduces no application, prompt, dependency, or verifier changes.

- [Baseline](test_evidence.md#validation-baseline-at-344b71f) covers CI, local Rehearsal, and environment differences. The earlier [HTTP acceptance](test_evidence.md#security-increment-acceptance-for-dbfd36e) was recorded in `5809f46`.
- OpenRouter demonstrated a [credentialed smoke and dashboard pass](test_evidence.md#openrouter-dashboard-verification-2026-12-12-utc). In [five additional runs](test_evidence.md#five-openrouter-dashboard-runs-2026-12-12-utc), four verified. Run 5 repaired a real checkbox assertion automatically. Run 2 exposed the open verifier bug below.
- Preserve the [architecture](../ARCHITECTURE.md). The worker owns execution and storage. Both modes share patch authorization, cumulative repairs, isolated Chromium checks, and evidence rules. Keep the seed and eight checks independent of the model. A verdict applies only to the tested scenario.

## Reproduce ambiguous Archive controls

In run `afa5dd45-a7c2-4a47-a1f9-0b63fe8d0ff1`, attempt 3 matched two disabled per-task Archive buttons. Playwright raised a strict mode error during the click, and the worker recorded `ERROR`. Only the baseline and attempt 2 retained browser evidence.

The [Engineering Squad v2 handoff for PP-001](PP-001-handoff.json) pins the original specification and acceptance criteria. The verifier now requires one Archive button before navigating. The [validation record](test_evidence.md#archive-control-regression-and-rehearsal-2026-12-19-utc) covers the reproduced failure, the repaired candidate, exhaustion, and both HTTP acceptance paths.

## Next security increment

**Still open.** Isolate credentials across [startup modes](../../scripts/start.mts) with synthetic keys, including independent Next.js startup. Keep Rehearsal credential-free. The [direct adapters](../../runner/generators.mts) cap responses at 1 MiB. Establish equivalent bounds, cancellation, and cleanup for Eve. Test maximum valid patches and oversized responses, then repeat HTTP acceptance. See [technical debt](../TECHNICAL_DEBT.md) for remaining pilot risks.

## Live AI exit criteria

For future provider changes, follow the [Live AI setup](../../README.md#live-ai) with authorized credentials and provider access. Record the smoke hash separately from the dashboard run. Confirm all eight checks, matching verified and evidence hashes, accessible artifacts, and actual model and provider. Count a browser repair only when the failed assertion reaches the next attempt and the repaired candidate verifies.
