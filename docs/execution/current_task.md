# Engineering handoff

## Current state at `344b71f`

This handoff documents the tested application at `344b71f`. It introduces no application, prompt, dependency, or verifier changes.

- [Baseline](test_evidence.md#validation-baseline-at-344b71f) covers CI, local Rehearsal, and environment differences. The earlier [HTTP acceptance](test_evidence.md#security-increment-acceptance-for-dbfd36e) was recorded in `5809f46`.
- OpenRouter demonstrated a [credentialed smoke and dashboard pass](test_evidence.md#openrouter-dashboard-verification-2026-12-12-utc). In [five additional runs](test_evidence.md#five-openrouter-dashboard-runs-2026-12-12-utc), four verified. Run 5 repaired a real checkbox assertion automatically. Run 2 exposed the open verifier bug below.
- Preserve the [architecture](../ARCHITECTURE.md). The worker owns execution and storage. Both modes share patch authorization, cumulative repairs, isolated Chromium checks, and evidence rules. Keep the seed and eight checks independent of the model. A verdict applies only to the tested scenario.

## Reproduce ambiguous Archive controls

**Recommended next action, still open.** In run `afa5dd45-a7c2-4a47-a1f9-0b63fe8d0ff1`, attempt 3 matched two disabled per-task Archive buttons. The [click](../../verifier/browser.mjs#L117) raised a Playwright strict mode error outside the [handled assertion types](../../verifier/browser.mjs#L82). The worker recorded `ERROR`. Only the baseline and attempt 2 have evidence. The failing source cannot be reconstructed from those diffs.

1. Use Node 26.13.1 and a clean `npm ci` in a separate checkout. Confirm Linux, rootless Podman, seccomp, Chromium user namespaces, and free ports 3000 and 4318. No provider key is needed.
2. Build the verifier with `npm run build:verifier`. Add a deterministic regression using a test-only candidate with two Archive buttons after archiving. Exercise the real isolated verifier. Keep the original fixture and Rehearsal unchanged.
3. Require one unambiguous control before clicking. Expect `visible` to fail with actionable feedback and dependent checks to skip. Preserve screenshot and trace, allow repair when attempts remain, and expect `FAILED` on assertion exhaustion. Keep unexpected infrastructure failures as `ERROR`. Do not select an arbitrary match or catch all exceptions.
4. Check [result validation](../../runner/verifier.mts) and [verdict handling](../../runner/execute.mts). Rebuild the image after verifier edits. Run `npm run typecheck`, `npm test`, `npm run build`, the new regression, and [both HTTP acceptance paths](../standards/testing.md#security-increment-acceptance). Record revision and evidence before closing.

## Next security increment

**Still open.** Isolate credentials across [startup modes](../../scripts/start.mts) with synthetic keys, including independent Next.js startup. Keep Rehearsal credential-free. The [direct adapters](../../runner/generators.mts) cap responses at 1 MiB. Establish equivalent bounds, cancellation, and cleanup for Eve. Test maximum valid patches and oversized responses, then repeat HTTP acceptance. See [technical debt](../TECHNICAL_DEBT.md) for remaining pilot risks.

## Live AI exit criteria

For future provider changes, follow the [Live AI setup](../../README.md#live-ai) with authorized credentials and provider access. Record the smoke hash separately from the dashboard run. Confirm all eight checks, matching verified and evidence hashes, accessible artifacts, and actual model and provider. Count a browser repair only when the failed assertion reaches the next attempt and the repaired candidate verifies.
