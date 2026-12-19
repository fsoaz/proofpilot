# Testing

| Check | Command or action |
| --- | --- |
| Patch authorization, cumulative repair, attempt limits, and recovery | `npm test` |
| TypeScript interfaces | `npm run typecheck` |
| Production compilation | `npm run build` |
| Real browser verification | Run Rehearsal from the dashboard after `npm run build:verifier`. |
| Credentialed patch generation | Run `npm run smoke:live` with the selected provider configured (only Eve requires a local service), then run Live AI in the dashboard. |

## Browser acceptance

The [trusted verifier](../../verifier/browser.mjs) begins every candidate attempt with deterministic fixture data in a fresh Chromium context. The reload step stays in the same context and origin to exercise the app's actual storage.

| Check | Expected behavior |
| --- | --- |
| `control` | Seeded tasks start on the active board and the archive action can be invoked. |
| `moved` | All initially completed tasks leave the active board. |
| `retained` | Incomplete tasks remain on the active board. |
| `visible` | The Archive view contains exactly the moved tasks. |
| `persistence` | Reload preserves both the active list and the archived list. |
| `completion` | The user can still complete a task. |
| `explicit` | A newly completed task remains active until the user explicitly archives it. |
| `duplicates` | Repeating the archive operation preserves one copy of each archived task. |

For Rehearsal, expect attempt 1 to fail `persistence` and skip its dependent checks. Attempt 2 must pass all eight. Review both attempts and confirm screenshots, the unified diff, and the trace are accessible. To test recovery, interrupt the worker after a baseline has been saved, restart it, and confirm the run is marked **Interrupted** with its baseline evidence available.

### Ambiguous Archive controls

After rebuilding the verifier with `npm run build:verifier`, run `node scripts/accept-archive-controls.mts` on the same rootless Podman host. The script uses a deterministic candidate that shows two Archive buttons after archiving. It checks that `visible` fails, dependent checks skip, and the failed attempt retains a screenshot and trace. It also checks that repair feedback leads to `VERIFIED` for an unambiguous candidate and that persistent ambiguity yields `FAILED`. The script prints the temporary evidence directory and run IDs. No provider key or dashboard is needed.

## Security increment acceptance

Use the pinned Node version and a Linux host with the rootless verifier image. Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. Create the ignored parent directory with `mkdir -p .proofpilot`. Ensure loopback ports 3000 and 4318 are free. In separate terminals at the repository root, run:

1. `PROOFPILOT_DATA_DIR=$(mktemp -d "$PWD/.proofpilot/accept.XXXXXX") node runner/worker.mts`
2. `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3000`
3. `node scripts/accept-rehearsal.mts`

The check requires empty run history. It submits chunked requests to the worker and production dashboard proxy, checks rejection at 1,025 bytes before admission, then runs a 1,024-byte Rehearsal through each entry point. It checks both attempts, the verified hash, and screenshot, trace and diff responses through both HTTP layers. The script prints both run IDs. Stop the two services after the check. Keep the generated manifests and artifacts in the ignored data directory.
