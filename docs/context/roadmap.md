# Roadmap

## Implemented in the local MVP

- Fixed Relay archive request and eight Playwright acceptance checks.
- Scripted fail-then-pass rehearsal, plus Eve and direct OpenRouter and AI Gateway adapters for Live AI.
- Persistent local worker, bounded repairs, independent candidate verification, and interruption recovery.
- Run history, screenshots, source diffs, check results, and trace downloads.

## Security milestones

- **Accepted:** request-size limits and evidence cache headers through both local HTTP entry points. [Acceptance record](../execution/test_evidence.md#security-increment-acceptance-for-dbfd36e)
- **Next:** credential isolation and bounded generation across direct providers and Eve. [Current task](../execution/current_task.md)
- **Before an external pilot:** establish trusted verifier builds, transactional evidence publication and validation, scenario variation, and real isolation regression checks. Local authentication, storage limits, diagnostic handling, image and secret scanning, and repository governance also remain open.

## Pending demo validation

The credentialed OpenRouter smoke produced a valid structured patch with reasoning disabled. A targeted repair incorporating Chromium feedback passed all eight acceptance checks. A verified Live AI dashboard run remains pending. [OpenRouter repair evidence](../execution/test_evidence.md#openrouter-archive-navigation-repair-2026-12-03-utc)

## Deferred

- Additional verified feature requests or third-party repositories.
- Multiple simultaneous runs and resuming unfinished work after a worker restart.
- Embedded trace viewer, hosted deployment, and advanced observability.
