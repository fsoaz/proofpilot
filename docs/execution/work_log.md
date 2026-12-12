# Work log

| Milestone | What changed |
| --- | --- |
| Scope and architecture | Chose the bundled Relay board, one archive request, and two execution modes. Adopted a persistent worker and explicit recovery and verdict rules after review. |
| Fixture and verifier | Added deterministic seed data, eight browser checks, screenshot and trace capture, and the offline rootless Podman image. A targeted seccomp adjustment allowed Chromium to start with its sandbox enabled on the test host. |
| Run orchestration | Added structured patch authorization, cumulative candidates, a bounded repair loop, atomic local persistence, and the Eve and direct Gateway adapters. |
| Dashboard | Added mode selection, run history, repair timeline, screenshot comparison, diff, check results, and trace downloads. |
| Verification | Confirmed the production rehearsal's reload failure and passing repair, exclusive run admission, dashboard refresh, and worker interruption recovery. |
| Security acceptance | Validated the request-size boundary and evidence cache headers through both HTTP routes against product commit `dbfd36e`. Commit `5809f46` records the reproducible check. |
| Live AI | [OpenRouter dashboard run](test_evidence.md#openrouter-dashboard-verification-2026-12-12-utc) passed all eight checks after automatic recovery from a rejected patch. |
| Live AI repeatability | [Five dashboard runs](test_evidence.md#five-openrouter-dashboard-runs-2026-12-12-utc) demonstrated automatic repair after a browser failure and exposed a verifier error on ambiguous controls. |

See [Test evidence](test_evidence.md) for results and [Current task](current_task.md) for the open verifier bug, prerequisites, and next security increment.
