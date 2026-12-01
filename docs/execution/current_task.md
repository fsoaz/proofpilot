# Current task

The local ProofPilot MVP is implemented. The remaining demo validation is a credentialed Live AI run. Rehearsal, the production dashboard, and worker recovery have been tested. [Test evidence](test_evidence.md)

## Live AI exit criteria

1. Set `AI_GATEWAY_API_KEY` in `.env.local`, start the worker, and run `npm run smoke:live`.
2. Start **Live AI** in the dashboard and observe a model-generated candidate reaching browser verification. If its checks fail, confirm the assertion is recorded and passed into the next attempt.
3. Record the generator, configured model, browser outcome, and evidence location in [Test evidence](test_evidence.md). A live run can verify with its first candidate.

The December 1 UTC preflight reached the credential check. Resume with the live smoke command after configuring the key and restarting the worker. Allow 15 minutes to observe one fresh dashboard run with its existing three-attempt limit. Confirm VERIFIED, all eight checks, matching verified and attempt evidence hashes, and readable diff, screenshot and trace. Record repair only if the worker passed a failed assertion into a later model request and the resulting repair verified. [Preflight evidence](test_evidence.md#live-validation-preflight-2026-12-01-utc)
