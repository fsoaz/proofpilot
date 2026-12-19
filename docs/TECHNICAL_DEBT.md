# Technical debt

The first column records current implementation facts. The second describes possible consequences. Remedies are proposals unless included in the [roadmap](ROADMAP.md) or [current task](execution/current_task.md). The grouping reflects the existing security milestones and suggested follow-up priorities.

## Current security increment

| Observed behavior | Risk | Proposed remediation |
| --- | --- | --- |
| The [launcher](../scripts/start.mts) loads local credentials and spawns children without narrowing their environment. | Unrelated host processes can receive provider keys. This observation does not establish exposure to browser clients or candidates. | Limit credentials by process and provider. Check combined and independent startup with synthetic keys, including framework environment loading. |
| [Direct generators](../runner/generators.mts) cap response bodies at 1 MiB. Eve uses abort signals and best-effort session cleanup without an equivalent application-level byte bound. | Resource usage and cancellation behavior may differ by adapter. SDK guarantees remain unconfirmed. | Establish equivalent bounds and verify maximum valid patches, oversized responses, deadlines, and cleanup. |

## Before wider use

| Observed behavior | Risk | Proposed remediation |
| --- | --- | --- |
| The [image build](../Containerfile) and [worker](../runner/verifier.mts) use tags. The worker checks local image availability. | A historical verdict cannot establish which reviewed verifier build ran. | Verify image identity and record the build and scenario revision with each run. |
| The [store](../runner/store.mts) writes files atomically one at a time. The [manifest](../shared/protocol.ts) records source hashes and artifact names without artifact digests or a baseline source snapshot. | Partial writes or later file loss can leave incomplete evidence. Reconstructing a candidate depends on finding the original fixture. | Validate complete evidence sets before publication, record artifact digests, and define how to recover the original source. |
| [Browser checks](../verifier/browser.mjs) use one seed, viewport, and action sequence. List checks use counts and title matches. | A passing result can miss incorrect behavior on other inputs or task identities. | Add varied developer-owned scenarios and stronger identity checks while keeping Rehearsal reproducible. |
| The [worker](../runner/worker.mts) and [proxy](../app/api/runs/%5B%5B...segments%5D%5D/route.ts) rely on loopback and header checks without caller identity. | Other local clients may access evidence or start billable work. | Define the deployment trust boundary and caller authorization before shared access. |
| [CI](../.github/workflows/ci.yml) runs Node tests, build checks, and audits. [Real acceptance](../scripts/accept-rehearsal.mts) requires a separate local run. | Container, Chromium, and HTTP regressions can pass CI. | Exercise real Rehearsal and isolation controls on a compatible runner. |

## Reliability and maintenance follow-up

| Observed behavior | Risk | Proposed remediation |
| --- | --- | --- |
| [History and recovery](../runner/store.mts) parse all manifests without schema validation. The [dashboard](../app/page.tsx) polls history every 1.25 seconds. There is no retention limit. | A malformed manifest can prevent startup. Storage and repeated reads grow with run count. | Handle invalid records individually, validate persisted data, define retention, and measure history costs before changing storage. |
| The [orchestrator](../runner/execute.mts) saves error messages and provider metadata. The [verifier adapter](../runner/verifier.mts) includes truncated diagnostics. | Unexpected values or sensitive details may reach evidence and the dashboard. | Validate provider metadata and define diagnostic redaction at persistence boundaries. |
| The [dashboard](../app/page.tsx#L184) always suggests a Gateway key when Live AI is unavailable. The [worker](../runner/worker.mts) reports configuration acceptance, independent of service health. | Users may configure the wrong key or assume an unavailable provider is ready. | Give provider-specific setup guidance and distinguish configuration from observed connectivity. |

## Engineering Squad compatibility

The v1.0.0 paired validator rejects brackets in literal report paths, including the [Next.js runs proxy](../app/api/runs/%5B%5B...segments%5D%5D/route.ts). A parent-directory allowance cannot make the exact changed path valid in a report. Resolve this in the framework before using a formal v2 report for a change to that route.
