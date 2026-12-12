# Product

ProofPilot gives developers browser evidence for AI-generated code changes. A developer starts a run, follows the candidate and any repairs, and inspects the behavior that passed or failed.

## Current scope

One local user can run one fixed request against the bundled Relay task board. The dashboard shows run history, a timeline, candidate origin, attempt-level checks, before and after screenshots, cumulative source diffs, and downloadable Playwright traces. [Local setup and walkthrough](../README.md)

| Mode | Candidate origin | Attempt limit | Expected flow |
| --- | --- | --- | --- |
| Rehearsal | Scripted | 2 | The first edit archives in memory and fails after reload. The second saves the archive and should pass. |
| Live AI | Model-generated | 3 | The model proposes an edit and may receive rejection or assertion feedback with the current source. Success ends the run immediately. |

Both modes use the same patch authorization and browser checks. A rejected patch consumes an attempt and leaves the latest accepted source intact. The worker uses that source for the next repair.

## Intended Relay behavior

The original board supports completing tasks and lacks an archive action. The requested change is **Archive completed tasks**.

- Invoking the archive action moves completed tasks into the Archive view and leaves incomplete tasks active.
- Reloading preserves the active and archived lists.
- Completing another task still works. It remains active until explicitly archived.
- Repeating the archive action preserves one copy of each archived task.

The [acceptance checklist](standards/testing.md#browser-acceptance) maps these rules to the eight [protocol check IDs](../shared/protocol.ts).

## What a verdict means

| Result | Rule |
| --- | --- |
| `VERIFIED` | All eight checks passed, the returned hash matched the submitted candidate, and the worker saved its evidence. |
| `FAILED` | Attempts ran out with unresolved browser assertions, including when later patches were rejected. |
| `ERROR` | An infrastructure or unexpected baseline error occurred, or attempts ran out without a valid candidate reaching browser verification. |
| `INTERRUPTED` | Worker startup found an unfinished run. Previously committed evidence remains available. |

A verdict covers the recorded candidate in the tested Chromium scenario. It makes no claim about other datasets, browsers, or general code quality. Candidate origin is reported separately. See the [roadmap](ROADMAP.md) for Live AI results and open decisions about broader use.
