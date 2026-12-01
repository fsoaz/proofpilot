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
