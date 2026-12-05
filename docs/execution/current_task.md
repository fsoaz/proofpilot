# Current task

## Accepted baseline

Product commit `dbfd36e` passed the request-size and artifact-cache acceptance check through the production dashboard proxy and direct worker. Commit `21f0eb0` records the executable check and the two Rehearsal runs. [Evidence](test_evidence.md#security-increment-acceptance-for-dbfd36e) · [Reproduction steps](../standards/testing.md#security-increment-acceptance)

## Next security increment

Isolate provider credentials across the worker, dashboard, and Eve. Test combined and independent startup with synthetic credentials and preserve credential-free Rehearsal. The direct HTTP adapters already cap response bodies at 1 MiB. Establish equivalent bounds, cancellation, and cleanup for Eve, and test maximum-size valid patches and oversized responses. Repeat the baseline acceptance check and record the tested revision before accepting this increment.

## Pending Live AI validation

The December 3 UTC OpenRouter smoke produced a valid candidate. One targeted repair used the archive visibility failure as feedback and produced a candidate that passed all eight Chromium checks. A verified Live AI run through the dashboard remains pending. [OpenRouter repair evidence](test_evidence.md#openrouter-archive-navigation-repair-2026-12-03-utc)

## Live AI exit criteria

1. The structured patch smoke passed and printed a candidate hash. To reproduce it, run `PROOFPILOT_GENERATOR=openrouter npm run smoke:live` with Node 26.13.1, `OPENROUTER_API_KEY` configured, and HTTPS access to `openrouter.ai`.
2. Start the worker with the same provider configuration and run **Live AI** in the dashboard. Confirm `VERIFIED`, all eight checks, matching verified and attempt evidence hashes, and a readable diff, screenshot, and trace.
3. Record the model, provider, browser verdict, and evidence location in [Test evidence](test_evidence.md). If a browser check fails, verify that the worker passes the assertion into the next model request. Record a successful repair only when the resulting candidate verifies.
