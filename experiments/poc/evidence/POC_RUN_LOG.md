# POC run log

- Authorization: DEC-025 (2026-12-06)
- Branch: poc/phase0-technical-validation
- Base: fc89b6cf358b6eb7d48278ef8102dd9cb1e5bf6c
- Current implementation includes initial Expo/Flutter harnesses, NestJS synthetic session authorization and security/data-integrity unit cases.
- Evidence is recorded per exact commit; do not carry results forward to later commits without rerunning.

## Verified run — 2026-12-06

- Workflow: **FYNX isolated POC validation**, run **#12**, run ID **47693936155**.
- Exact tested head: `8c4e392cac7d11b9a124fefcad4d9e441e551cca`.
- Result: all three jobs completed successfully: `expo`, `flutter`, `backend`.
- Runner: GitHub-hosted Ubuntu 26.04.1, image `ubuntu-26.04` version `20261129.15.1`; runner version `2.338.2`.
- Node jobs: Node.js **22.18.0**. The workflow captures npm version in job output; this log does not infer an npm version.
- Flutter job: Flutter **3.38.1 stable**, Dart **3.10.0**.

| Job | Exact checks completed | Result |
|---|---|---|
| Expo | `npm install --no-audit --no-fund`; `npm run typecheck`; `npm run export:android` | PASS. Android JS bundle exported to `dist` (570 modules). This is not a native Android APK/device test. |
| Flutter | `flutter pub get`; `flutter analyze`; `flutter test` | PASS. Static analysis and widget tests completed. No physical-device run is evidenced. |
| Backend | `npm install --no-audit --no-fund`; `npm run typecheck`; `npm run test:security` | PASS. This does not include the separate dependency-free contract suite added later. |

- Job log references:
  - Expo job: `146222588443`
  - Flutter job: `146222588706`
  - Backend job: `146222588722`
- The exact workflow run can be inspected at: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47693936155

## Follow-on change after run #12

- Commit `4af1b36cd68b5537e9812bdebf50b8b525244630` adds `npm run test:contracts` to the backend CI job.
- This new CI step has **not yet been validated** at this new commit. Await the new workflow result before marking it passed.
- The five dependency-free contract tests previously ran locally with Node `v22.16.0`: 5 passed, 0 failed. They cover owner-scoped access, process-local idempotency, single-process inventory reservation, balanced ledger entries, and fresh explicit AI-action confirmation. They do not prove database or multi-process guarantees.

## Shared Product/UX task contract

- Product/UX supplied `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md` at source commit `def7892d1f93c7b42a21c98608b84a2445969ae2`.
- It defines TASK-01 through TASK-12 and common synthetic personas/fixtures, navigation/back/deep-link expectations, media, messaging, acting identity, marketplace, concurrency, revoked access and accessibility cases.
- The document labels itself **proposed** and requests Project Lead/POC-owner approval. Treat it as the supplied shared baseline for implementation, but do not claim the UX acceptance baseline is formally approved until that decision is recorded.
- Neither mobile harness currently implements these 12 tasks. Comparative task execution is **NOT STARTED**.

## Remaining status

| Area | Version / environment | Evidence |
|---|---|---|
| Expo / React Native | CI Node 22.18.0; package versions in manifest | Typecheck and Android JS bundle export passed at exact run #12 head; task parity, native builds and device tests unverified. |
| Flutter / Dart | Flutter 3.38.1; Dart 3.10.0 | Analyze and widget tests passed at exact run #12 head; task parity and physical-device tests unverified. |
| NestJS | Manifest pins; Node 22.18.0 | Typecheck and Jest security suite passed at exact run #12 head; HTTP integration and persistent DB tests unverified. |
| Domain contract tests | Node 22.16.0 local run | 5 passed locally; newly added CI step awaits validation. |
| PostgreSQL / Redis | Local disposable Compose definition | Containers, adapters and benchmark not run. Queue benchmark source still exits without a result because adapters are not wired. |
| Media / messaging / realtime | Mock/isolated only | Persistence, reconnect, replay, access revocation and upload recovery unverified. |
| Native builds / devices | No device evidence | Unverified. |

No test or build result is carried from one commit to another. No paid/cloud services, production credentials, real customer data or live payment providers were used. Keep this PR draft and all experiments under `experiments/poc/`.
