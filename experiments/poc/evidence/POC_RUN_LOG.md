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
- CI run #15 (run ID `47694844429`) validated this step at exact commit `181e3c583684c291446bae7e23a23d9b10b6b071`; all three jobs passed.
- The five dependency-free contract tests previously ran locally with Node `v22.16.0`: 5 passed, 0 failed. They cover owner-scoped access, process-local idempotency, single-process inventory reservation, balanced ledger entries, and fresh explicit AI-action confirmation. They do not prove database or multi-process guarantees.

## Shared Product/UX task contract

- Product/UX supplied `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md` at source commit `def7892d1f93c7b42a21c98608b84a2445969ae2`.
- It defines TASK-01 through TASK-12 and common synthetic personas/fixtures, navigation/back/deep-link expectations, media, messaging, acting identity, marketplace, concurrency, revoked access and accessibility cases.
- The document labels itself **proposed** and requests Project Lead/POC-owner approval. Treat it as the supplied shared baseline for implementation, but do not claim the UX acceptance baseline is formally approved until that decision is recorded.
- Commit `cae63928b3fbf8defb357805ee88418510497d7b` added an initial local task-lab surface to both Expo and Flutter, sharing `experiments/poc/contracts/phase0-fixtures.json`. It exposes controls for TASK-01–TASK-12, but it is still a deterministic state harness: real OS media picking, backend-backed profile/post/message flows, true cold/warm platform deep links, realtime sockets, device accessibility and full user-task acceptance have not been demonstrated. Product/UX script remains proposed pending Project Lead confirmation.

## Remaining status

| Area | Version / environment | Evidence |
|---|---|---|
| Expo / React Native | CI Node 22.18.0; package versions in manifest | Typecheck and Android JS bundle export passed at exact run #12 head; task parity, native builds and device tests unverified. |
| Flutter / Dart | Flutter 3.38.1; Dart 3.10.0 | Analyze and widget tests passed at exact run #12 head; task parity and physical-device tests unverified. |
| NestJS | Manifest pins; Node 22.18.0 | Typecheck and Jest security suite passed at exact run #12 head; HTTP integration and persistent DB tests unverified. |
| Domain contract tests | Node 22.18.0 CI run #15 at commit `181e3c5...` | Passed in CI; local earlier run also had 5/5 passing. |
| PostgreSQL / Redis | GitHub Actions disposable service containers; run #17 at commit `ce9368b...` | PostgreSQL transaction tests passed (40 concurrent inventory attempts; exactly one reservation; rollback; 40 duplicate event deliveries produce one effect). Queue smoke comparison failed: pg-boss processed 45/250 before timeout due to worker polling configuration, and that commit also had a pg-boss type error. Corrections are in the next commit and require a fresh run. |
| Media / messaging / realtime | Mock/isolated only | Persistence, reconnect, replay, access revocation and upload recovery unverified. |
| Native builds / devices | No device evidence | Unverified. |

No test or build result is carried from one commit to another. No paid/cloud services, production credentials, real customer data or live payment providers were used. Keep this PR draft and all experiments under `experiments/poc/`.


## Subsequent POC implementation and CI outcomes

### Commit `ce9368b70e89337a3c57c1431413abc4d5207613`

Added:
- Disposable PostgreSQL/Redis GitHub Actions service containers.
- A database-backed transaction test for last-unit reservation under 40 concurrent buyers, duplicate idempotency replay, rollback on insufficient stock, and 40 concurrent duplicate webhook-like event receipts producing one committed effect.
- A first pg-boss 10.3.2 vs BullMQ 5.58.5 no-op queue smoke benchmark.
- Queue experiment run instructions.

Run #17 (`47695358504`) completed **failure**:
- PostgreSQL transactional and idempotency tests passed.
- Queue benchmark timed out after pg-boss completed 45/250 jobs.
- Backend typecheck rejected the unsupported pg-boss `teamSize` work option.
- Expo and Flutter jobs passed at this exact commit (their previous simple harness versions only).

### Commit `cae63928b3fbf8defb357805ee88418510497d7b`

Added:
- Shared synthetic fixture file for USER-A/USER-B, SHOP-A/STAFF-A, CONVO-A, PRODUCT-A variants, valid/invalid media, NOTIF-A and valid/expired/revoked sessions.
- Initial matching TASK-01–TASK-12 local task-lab surfaces in Expo and Flutter.
- Task controls for local session changes, navigation/back, profile save failure, media state, duplicate post suppression, message reconnect/replay, deep-link simulation, role switching, product-context chat, access revocation and text scaling.
- Flutter widget tests for fixture/task presence, session transition and post publish state.

Run #19 push (`47695844400`) and run #20 pull request (`47695850529`) both completed **failure** at this exact commit:
- Expo TypeScript check failed on an unchecked optional fixture index.
- Backend TypeScript check correctly rejected `localConcurrency` as unsupported in pg-boss 10.3.2.
- Flutter analysis failed because the widget test referenced `Scrollable` without importing it.
- PostgreSQL integration test again passed; queue benchmark again timed out at 45/250 using the one-worker configuration.
- These failures are being fixed against the pinned API and exact error output; do not report either run as green.

### pg-boss 10.3.2 API correction

Pinned package types and the 10.3.2 upstream worker documentation were inspected. This release does **not** have `teamSize` or `localConcurrency` in `work()` options. Each call to `work()` registers one polling worker; `pollingIntervalSeconds` must be at least 0.5 seconds. The corrected adapter registers `CONCURRENCY` separate workers, each with `batchSize: 1` and a 0.5-second polling interval, matching BullMQ's configured worker concurrency for this simple comparison.

### Latest status before the corrective commit

| Area | Status |
|---|---|
| PostgreSQL concurrency/idempotency transaction checks | Passed in run #17 and repeated in run #19/#20, despite overall run failure. |
| pg-boss vs BullMQ benchmark | Not yet passed; initial pg-boss worker settings caused a 90-second timeout. Corrected worker registration needs a new CI run. |
| Expo task lab | Implemented but its first strict typecheck failed on an unchecked fixture array access; corrected with an optional lookup. |
| Flutter task lab | Implemented; initial static analysis failed on missing test import; import correction added. Full task acceptance and device runs remain unverified. |
| Backend session/security | Existing in-memory NestJS security unit tests pass on earlier run #15; HTTP integration and persistence-backed sessions remain unimplemented. |
| Media, messaging and realtime | Local state simulations only; not a real picker/upload service, durable message API or realtime transport. |
| Native builds / devices | Unverified; Expo job exports an Android JS bundle only, not an APK/device run. |

No result from run #12 or run #15 is carried forward as evidence of later code. The new corrective commit must pass its own exact CI run before current validation can be marked green.
