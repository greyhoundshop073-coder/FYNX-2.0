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


## Run #21 — first working end-to-end queue comparison

- Exact head: `249fcf58b1ad5b67c081ec37fc59d41f6e92a157`.
- Workflow run: #21, ID `47696243139`.
- Overall result: **FAIL** because Expo Android bundle export and Flutter widget tests failed. Backend and PostgreSQL/Redis jobs completed successfully.

### Passed at this exact SHA

- Backend job: `npm run typecheck`, `npm run test:security` (2 suites, 8 tests) and `npm run test:contracts` (5 tests) all passed.
- PostgreSQL integration: passed the concurrent last-unit inventory test (40 attempts, one successful reservation), duplicate replay suppression, rollback of an unavailable reservation and concurrent duplicate-event idempotency (40 deliveries, one committed effect).
- Queue comparison completed successfully for 250 synthetic no-op jobs at configured concurrency 8 on each adapter. Raw measurements from the runner log:

| Adapter | Enqueue | End-to-end | Throughput | p50 latency | p95 latency | Max latency |
|---|---:|---:|---:|---:|---:|---:|
| PostgreSQL + pg-boss 10.3.2 | 463 ms | 16,017 ms | 15.61 jobs/s | 7,823 ms | 14,563 ms | 15,545 ms |
| Redis + BullMQ 5.58.5 | 204 ms | 229 ms | 1,091.70 jobs/s | 2 ms | 7 ms | 11 ms |

- Interpretation: this is a **single-run synthetic no-op smoke comparison** on one GitHub-hosted runner/container setup. It is not statistically powered and is not a production-capacity comparison. pg-boss's 0.5-second polling interval is a material part of this result. No production queue choice is made.
- PostgreSQL integration/queue job ID: `146229762876`.
- Backend job ID: `146229762957`.

### Failed at this exact SHA

- Expo typecheck passed, but Android JS bundle export failed because Metro would not bundle a JSON file outside the Expo app's module resolution boundary (`../../contracts/phase0-fixtures.json`). This is packaging, not a domain/task assertion failure.
- Flutter static analysis passed. The fixture/task-card widget test passed. Two interaction tests failed because the test attempted to tap widgets outside the visible test viewport; the scroll test setup did not bring those controls into the hit-test region. This is a test harness issue; the UI state transitions still need a passing automated interaction test.
- Expo job ID: `146229762533`.
- Flutter job ID: `146229762852`.

### Follow-up corrections now prepared

- Each mobile app will bundle an identical copy of the shared JSON fixtures inside its own project directory. A CI verifier will compare the canonical fixture file and both copies byte-for-byte to prevent drift.
- The Flutter widget tests will use `scrollUntilVisible` plus a pump before taps and assert visible session/idempotency status.
- These corrections require a new exact-SHA CI run; run #21 remains a failure and is not rewritten as green.


## Run #23 — mobile fixture packaging validated, Flutter task assertions still failing

- Exact head: `12bb5ea0072182b8c3a9253ead66a8299bb25bc2`.
- Workflow run #23, ID `47696617505`.
- Overall result: **FAIL** because 2 Flutter widget interaction assertions failed.
- Expo job: **PASS** — TypeScript typecheck and Android JavaScript bundle export both succeeded using the app-local fixture asset.
- Backend job: **PASS** — TypeScript typecheck, 8 Jest security tests, 5 domain contract tests, and canonical-vs-Expo-vs-Flutter fixture parity check passed.
- PostgreSQL/Redis job: **PASS** — DB transaction integration and the queue benchmark completed.
- Flutter analysis: **PASS**. Flutter fixture/task-card smoke test passed. Two interaction tests still failed because their assertions looked for transient status text in a ListView card that had been recycled after scrolling; the next change moves the assertions to state displayed inside the active task card.
- Flutter job ID: `146230931931`; Expo job ID: `146230931984`; backend job ID: `146230931630`; PostgreSQL/Redis job ID: `146230931894`.

Run #23 confirms that the Expo bundle now resolves its own fixture asset and the three JSON fixture copies are byte-identical. The current mobile task lab remains an initial local mock harness, not complete end-to-end product behavior or device UX acceptance.

The queue result from this run is a single CI-runner smoke comparison. Retain the earlier run #21 numbers as that run's own raw evidence only; do not merge numbers from different runs into one measurement. The next workflow change stores the benchmark JSON as a short-lived CI artifact for exact per-run inspection.


## Run #25 — first fully green four-job validation of the expanded POC

- Exact head: `b4f81897474f510ed737886ee0b0ae246cab6c6c`.
- Workflow run #25: `47696928471`.
- Runner: GitHub-hosted Ubuntu 26.04.1; Node.js 22.18.0 / npm 10.9.3. Flutter job uses Flutter 3.38.1 stable and Dart 3.10.0.
- Overall: **PASS — all four jobs completed successfully**.

| Job | Verified commands / behavior | Result |
|---|---|---|
| Backend | `npm run typecheck`; `npm run test:security`; `npm run test:contracts`; `npm run test:fixtures` | PASS. 3 Jest suites / 14 security and HTTP tests; 5 domain contract tests; canonical and mobile fixture JSON byte-identical. |
| Expo | `npm run typecheck`; `npm run export:android` | PASS. Android JavaScript bundle exported. This is not an APK or native/device test. |
| Flutter | `flutter analyze`; `flutter test` | PASS. 3 widget tests passed: all 12 task cards / fixture load, sign-in state transition, duplicate publish suppression. No physical-device run. |
| PostgreSQL + Redis | `npm run test:postgres`; `npm run benchmark:queues` | PASS. Transactional inventory/rollback/idempotency integration and 250-job queue smoke comparison on each adapter. Raw JSON artifact uploaded. |

### Run #25 queue measurements

| Adapter | Jobs | Concurrency | Enqueue | End-to-end | Throughput | p50 | p95 | Max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PostgreSQL + pg-boss 10.3.2 | 250 | 8 | 214 ms | 16,014 ms | 15.61 jobs/s | 7,900 ms | 14,813 ms | 15,798 ms |
| Redis + BullMQ 5.58.5 | 250 | 8 | 123 ms | 148 ms | 1,689.19 jobs/s | 1 ms | 3 ms | 5 ms |

These are one-run, runner-specific results from synthetic no-op jobs. The pg-boss worker uses eight separately registered workers with the pinned v10.3.2 minimum 0.5-second poll interval; the observed throughput is strongly influenced by that polling model. This is an initial POC signal, not a production-capacity comparison or final architecture selection. Retry/restart/outage tests, workload with real handler logic and repeated statistically meaningful runs remain outstanding.

- Raw benchmark artifact: `fynx-poc-queue-benchmark-47696928471`
- Artifact ID: `16007790548` (595 bytes; downloadable from Actions run #25)
- Backend job ID: `146231926441`
- Expo job ID: `146231926500`
- Flutter job ID: `146231926139`
- PostgreSQL/Redis job ID: `146231926526`

### Additional implementation verified in this run

- Added HTTP-level NestJS tests for missing/invalid bearer credentials, expired/revoked sessions, valid owner access, cross-user private-resource denial and health endpoint shape.
- Corrected Flutter assertions to inspect state in the active task card after scrolling; all three widget tests now pass.
- Expo and Flutter bundle their own byte-identical fixture assets. CI compares them with the canonical `experiments/poc/contracts/phase0-fixtures.json`.
- Queue benchmark output is saved as a run-specific artifact rather than relying only on console logs.

### Still not complete

- The 12-task mobile app is an initial deterministic local task lab, not a fully implemented FYNX client. Media picker/upload, persistent API-backed profile/posts/messages, realtime delivery/reconnect, OS cold/warm deep links, role authorization backed by server and physical accessibility testing remain unverified.
- No native Android APK/iOS app or physical-device tests are claimed.
- Backend session fixtures remain in-memory; no persistent session store, refresh-token lifecycle, password/OAuth auth or realtime socket access revocation is proven.
- Queue comparison is a single-run no-op smoke test. Retry/backoff, crash/restart, outage recovery, dead-letter and multi-process recovery remain open.
- Keep PR #4 draft and do not merge experimental code into `main`. No paid services or production integrations are authorized.


## Run #33 — queue retry and fresh-worker recovery added by parallel workstream

- Exact tested commit: `666bcbbb580597eb7ca665bab7381c90456e966b`.
- Workflow run #33: `47697428695`.
- Overall result: **PASS — all four jobs succeeded** (`backend`, `expo`, `flutter`, `postgres-redis`).
- This commit includes a queue-reliability contribution from the parallel workstream. I inspected and retained that change rather than creating a duplicate implementation.

### Queue retry/recovery behavior

The new `npm run test:queue-reliability` step passed for both adapters:

- **pg-boss 10.3.2:** a producer instance committed a queued job and stopped; a fresh pg-boss worker instance then fetched it, failed once by deliberate synthetic exception, and retried to completion. Assertion: exactly two handler attempts and one successful completion.
- **BullMQ 5.58.5:** the job was added before the Worker started; the fresh Worker then failed once deliberately and completed on its configured retry. Assertion: exactly two handler attempts and one successful completion.
- Output marker: `QUEUE_POC_RELIABILITY_RESULT=PASS`.
- This verifies a queued job can be picked up after a new worker process/instance is created within the same running database/Redis service. It does **not** simulate killing a process mid-handler, restarting PostgreSQL/Redis, network partition/failover, dead-letter processing, or multi-node deployment.

### Repeated integration results

- PostgreSQL final-stock contention: 40 concurrent attempts, exactly one reservation succeeded.
- Duplicate request replay did not reserve twice.
- Out-of-stock attempt rolled back without leaving an idempotency/reservation row.
- 40 concurrent duplicate event deliveries committed one business effect.
- Expo: typecheck and Android JS bundle export passed.
- Flutter 3.38.1 / Dart 3.10.0: static analysis and all 3 task-lab widget tests passed.
- Backend: typecheck, 3 Jest security/HTTP suites with 14 passing tests, 5 domain contract tests, and canonical/Expo/Flutter fixture-parity check passed.

### Run #33 queue measurements

| Adapter | Jobs | Concurrency | Enqueue | End-to-end | Throughput | p50 | p95 | Max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PostgreSQL + pg-boss 10.3.2 | 250 | 8 | 247 ms | 16,012 ms | 15.61 jobs/s | 7,880 ms | 14,768 ms | 15,754 ms |
| Redis + BullMQ 5.58.5 | 250 | 8 | 148 ms | 173 ms | 1,445.09 jobs/s | 1 ms | 4 ms | 7 ms |

Still a one-run synthetic no-op workload, CI-runner/container-specific; pg-boss's 0.5-second polling model is material. This is not a production-capacity or statistically robust comparison and does not select a production queue.

- Workflow: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47697428695
- Raw benchmark artifact: `fynx-poc-queue-benchmark-47697428695`
- Artifact ID: `16007936473` (597 bytes; 7-day Actions retention).

### Remaining limits

- The mobile candidates remain task-lab harnesses, not complete user journeys or production clients. Real OS media picker/upload, durable API-backed posts/profile/messages, realtime networking, platform cold/warm deep links, server-backed acting-role enforcement, native APK/iOS app builds and physical-device accessibility remain unverified.
- Backend auth/session fixtures are in-memory. Persistent session storage, refresh-token lifecycle, password/OAuth flows and realtime socket revocation remain unimplemented.
- Queue outage/restart, mid-handler process kill, dead-letter and multi-process recovery are not yet tested.
- Product/UX shared script `PUX-P0-04` remains marked proposed in its source document; no formal approval was inferred.
- No production stack recommendation has been made. PR #4 remains draft; no merge to `main`, paid cloud provisioning, live payments, production credentials or real user data.


## Next backend reliability slice — durable messaging test added, validation pending

- Added `experiments/poc/backend/test/postgres-messaging-integration.mjs` and `npm run test:messaging`.
- Added the test to the isolated `postgres-redis` GitHub Actions job.
- Contract coverage:
  - conversation membership authorizes both read and send; outsider attempts are denied without side effects;
  - 32 concurrent sends with the same idempotency key resolve to one persisted message;
  - a single `message.created` outbox event is committed in the same transaction as the message;
  - the authorized other participant can read after commit;
  - message-ID cursor catch-up returns subsequent messages in deterministic order;
  - duplicate replay creates no second outbox event;
  - membership revocation blocks subsequent reads and sends.
- Product context is stored as a product reference only, not a price/stock/order snapshot.
- This is a PostgreSQL persistence/security contract, not an implementation of a WebSocket gateway, event publisher, offline queue, push transport, delivery receipts or E2EE.
- **Status: pending validation.** No test result will be reported until a CI run completes at the exact commit containing this addition.


## Run #37 — durable PostgreSQL messaging/outbox contract added and passed

- Exact tested implementation commit: `767a7cb1cc8e14a19fbd039ca680dba738ca2d09`.
- Workflow run #37: `47698022890`.
- Overall result: **PASS — all four jobs completed successfully** (`backend`, `expo`, `flutter`, `postgres-redis`).
- PostgreSQL/Redis job: `146235400696`; Expo: `146235400928`; Flutter: `146235400886`; Backend: `146235400892`.

### New messaging persistence integration checks

`npm run test:messaging` passed against the disposable PostgreSQL service:

- Outsider USER-C cannot read or send to CONVO-A; denied attempts cause no message side effect.
- 32 concurrent sends from USER-A using the same idempotency key resolve to exactly one persisted message; the remaining 31 resolve to that existing message.
- A single `message.created` outbox event is committed in the same transaction as that new message. A separate pool read after commit sees the message and the corresponding outbox row together.
- The other authorized participant USER-B can read the persisted message.
- USER-B's reply can be retrieved by USER-A using the last-message-ID reconnect cursor; catch-up is ordered and returns only later messages.
- Replaying the original idempotency key returns the same message ID and produces no extra outbox event.
- Removing USER-B from conversation membership blocks subsequent reads and sends.
- Output marker: `POSTGRES_MESSAGING_RESULT=PASS`.

This is database-backed message persistence, membership authorization, idempotency and an outbox record contract. It does **not** implement a live WebSocket gateway, push transport, event dispatcher, offline client queue, delivery/read receipts, end-to-end encryption or multi-device sync.

### Existing checks repeated in run #37

- PostgreSQL inventory contention/rollback/idempotency suite: PASS (40 concurrent final-stock attempts yielded one reservation; duplicate replay suppressed; failed reservation rolled back; 40 duplicate event deliveries caused one committed effect).
- Queue retry/fresh-worker test: PASS for pg-boss and BullMQ; each queued job was picked up by a fresh worker, deliberately failed once and then completed on its configured retry.
- Backend: TypeScript, 3 Jest suites / 14 security+HTTP tests, 5 domain contract tests and shared fixture parity all passed.
- Expo: TypeScript check and Android JS bundle export passed.
- Flutter: analysis and all 3 task-lab widget tests passed.

### Run #37 queue smoke measurements

| Adapter | Jobs | Concurrency | Enqueue | End-to-end | Throughput | p50 | p95 | Max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PostgreSQL + pg-boss 10.3.2 | 250 | 8 | 226 ms | 16,025 ms | 15.60 jobs/s | 7,885 ms | 14,798 ms | 15,784 ms |
| Redis + BullMQ 5.58.5 | 250 | 8 | 160 ms | 186 ms | 1,344.09 jobs/s | 2 ms | 4 ms | 8 ms |

Single-run synthetic no-op measurements, specific to this hosted runner and pinned pg-boss polling model; not a production-capacity comparison or final queue recommendation.

- Workflow: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47698022890
- Raw queue benchmark artifact: `fynx-poc-queue-benchmark-47698022890`
- Artifact ID: `16008405840` (596 bytes; 7-day Actions retention).

### Remaining gaps

- Task-lab mobile UI is not completed product behavior. Actual media picker/upload, backend-connected profile/posts/messages, live WebSocket delivery/reconnect, OS deep links, server-backed acting identity, native device builds and accessibility/device testing remain unverified.
- Messaging outbox is persisted but no production event dispatcher/socket broadcaster is implemented or claimed.
- Backend session fixtures remain in-memory; persistent session lifecycle and socket-level revocation remain open.
- Queue retry test does not kill a process mid-handler or restart PostgreSQL/Redis; database failover, network partitions, dead-letter operations and multi-node deployment remain untested.
- PUX-P0-04 is still labelled proposed in the Product/UX source document; no formal UX acceptance approval is inferred.
- All work remains isolated under `experiments/poc/`; no production stack decision, merge to `main`, paid cloud resource, live payment integration or real-user-data use.


## Next backend integrity slice — double-entry ledger database contract added, validation pending

- Added `experiments/poc/backend/test/postgres-ledger-integration.mjs` and `npm run test:ledger`.
- CI runs it against the same disposable PostgreSQL service.
- Contract coverage:
  - Positive integer minor-unit entries and single-currency postings.
  - Unbalanced application-level posting rejected before journal creation.
  - Deferred database constraint trigger rejects an unbalanced direct SQL write at commit.
  - 32 concurrent requests with one idempotency key produce exactly one balanced journal.
  - Reusing an idempotency key with a different balanced amount/payload is rejected.
  - Database triggers block UPDATE and DELETE of posted journal headers and entries; an inserted `posting_xid` plus a BEFORE INSERT trigger prevents adding rows to a previously committed journal.
- This is a ledger integrity proof only, not a wallet, payment, escrow, custody or payout implementation.
- **Status: pending validation** at the next CI run. No passing result is claimed yet.


## Run #41 / #42 — double-entry ledger database invariants passed

- Exact tested code commit: `ea1f0d8e6719402b4129d03349eee869776ca359`.
- Push run #41: `47698846572` — all four jobs passed.
- Pull-request run #42: `47698850748` — all four jobs passed.
- Jobs: backend, Expo, Flutter and PostgreSQL/Redis.
- PostgreSQL/Redis job ID: `146237995234`.

### Ledger integration evidence

`npm run test:ledger` passed against PostgreSQL 17.6:

- Application posting rejected an unbalanced debit/credit payload before a journal header or entries were created.
- A deferred PostgreSQL constraint trigger rejected a direct SQL transaction that tried to commit a journal containing only one debit.
- 32 concurrent identical posting requests with the same idempotency key produced one journal and two balanced entries.
- Reusing that key with a different amount/request fingerprint was rejected.
- An `xid8` posting transaction marker plus a BEFORE INSERT trigger rejected adding ledger rows after the journal-creation transaction.
- Append-only triggers rejected UPDATE and DELETE of posted journal data.
- Final query confirmed the two entries remained unchanged and balanced.
- Output marker: `POSTGRES_LEDGER_RESULT=PASS`.

This proves a narrow append-only double-entry journal invariant using integer minor units. It is not a wallet, funds custody, payment processor, escrow or seller payout implementation; no funds move.

### All test groups passed at this commit

- Inventory/transaction checks: final unit reserved once under 40 concurrent attempts; idempotency replay suppressed; insufficient-stock transaction rolled back; 40 duplicate event deliveries produced one effect.
- Messaging checks: membership authorization, 32 concurrent duplicate sends resulting in one durable message and one outbox event, ordered cursor catch-up, duplicate suppression and membership revocation.
- Ledger checks: balance, direct-SQL deferred database constraint, concurrent idempotency, idempotency conflict and insert/update/delete immutability.
- Queue reliability: pg-boss and BullMQ both recovered a queued job with a fresh worker and retried after one intentional failure.
- Backend: TypeScript, 3 Jest suites / 14 security+HTTP tests, 5 domain contract tests and fixture parity.
- Expo: typecheck and Android JavaScript bundle export.
- Flutter: Flutter 3.38.1 / Dart 3.10.0 analysis and 3 widget tests.

### Run #42 queue smoke measurements

| Adapter | Jobs | Concurrency | Enqueue | End-to-end | Throughput | p50 | p95 | Max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PostgreSQL + pg-boss 10.3.2 | 250 | 8 | 229 ms | 16,249 ms | 15.39 jobs/s | 8,102 ms | 15,032 ms | 16,003 ms |
| Redis + BullMQ 5.58.5 | 250 | 8 | 179 ms | 204 ms | 1,225.49 jobs/s | 2 ms | 6 ms | 15 ms |

This is a one-run, runner-specific synthetic no-op workload. Polling interval, hosted runner and container conditions materially affect measurements; no production queue decision is made.

- Pull-request workflow: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47698850748
- Raw benchmark artifact: `fynx-poc-queue-benchmark-47698850748`
- Artifact ID: `16008302816` (590 bytes; Actions artifact retention is 7 days).

### Status update

The ledger test's previously recorded pending status is now resolved by runs #41 and #42. Current verified database coverage includes inventory, message persistence/outbox and double-entry journal invariants. Mobile end-to-end parity, platform media/deep links, persistent session lifecycle, real realtime delivery, OS process-kill recovery and database/Redis service outage/failover remain open.


## Next vertical-slice implementation — PostgreSQL-backed NestJS messaging HTTP API added, validation pending

- Added `POST /poc/conversations/:conversationId/messages` and `GET /poc/conversations/:conversationId/messages` in the isolated NestJS API.
- Authenticated sender identity comes from the synthetic bearer session; the request cannot choose another sender ID.
- Added PostgreSQL pool lifecycle provider and a messaging service that checks server-side conversation membership, performs idempotent message insertion, writes `message.created` to the outbox in the same transaction, and supports ordered cursor-based history reads.
- Added a synthetic outsider token for explicit HTTP BOLA tests.
- Added `test/messaging.api.integration.spec.ts` and `npm run test:messaging-api`, run in CI against an ephemeral PostgreSQL schema.
- HTTP tests cover missing auth, outsider denial, send, duplicate submission, server-side sender scope, product-reference propagation, recipient history, reconnect cursor, request bounds and membership revocation.
- **Status: pending CI validation.** This is the first backend API-backed message slice; mobile clients are not yet wired to it, and no live WebSocket, outbox dispatcher, push notification, offline queue or delivery receipt is implemented.


## Run #45 — authenticated messaging HTTP API passed

- Implementation SHA: `98d4afac26ac78bb327372e1f90eec421d9a220a`.
- Workflow run #45: `47699486512` — **all four jobs passed**: backend, Expo, Flutter and PostgreSQL/Redis.
- PostgreSQL/Redis job `146240019472` passed transaction/idempotency, durable messaging/outbox/reconnect, NestJS messaging HTTP API, double-entry ledger, queue reliability and pg-boss/BullMQ comparison steps.
- Backend job `146240019883` passed TypeScript, security unit tests, dependency-free domain contracts and Expo/Flutter fixture parity.
- Expo job `146240019743` passed TypeScript and Android JavaScript bundle export.
- Flutter job `146240019841` passed static analysis and widget tests.
- Messaging API integration coverage at this SHA: authentication required; outsider/member authorization; message persistence; duplicate replay; changed-payload idempotency conflict; product context; recipient history; cursor catch-up; request bounds; membership revocation.
- Run URL: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47699486512
- Scope remains synthetic and disposable. Static in-memory demo sessions are not evidence of persistent session lifecycle; no WebSocket gateway or outbox dispatcher is present.

## Follow-on regression test — concurrent HTTP idempotency (pending)

- Commit: `33587efc2256a2f3755d672b8daed3922fd35629`.
- Added a 16-request concurrent HTTP replay test using one authenticated sender and one idempotency key. It asserts all responses succeed, exactly one response creates the message, all responses reference one message ID, and PostgreSQL contains exactly one message and one outbox event.
- Workflow lookup for this exact commit currently returns no push or pull-request run. **Validation is pending; no pass is claimed for this commit.**


## Membership-revocation race hardening — validation pending

- Implementation commit: `4c2fb2425c4321d12394add099a43c0a723c3a0a`.
- Message-send authorization now selects the conversation-membership row `FOR KEY SHARE`, holding that permission lock through the send transaction. A concurrent membership deletion must wait; if revocation commits first, the send is denied instead of relying on a stale authorization read.
- History reads now run authorization and retrieval in one transaction and hold the same membership row lock until the read completes, closing the gap between permission check and history query.
- Regression test commit: `a237bf8911fafd343c52fb83257c5efbf3f836ba`.
- The new integration test starts a membership deletion transaction, waits until the HTTP send is blocked on the membership row lock, commits revocation, and asserts the send returns 403 with no persisted message.
- The 16-way concurrent idempotency regression test remains included from commit `33587efc2256a2f3755d672b8daed3922fd35629`.
- Workflow lookup for the latest test commit `a237bf8911fafd343c52fb83257c5efbf3f836ba` currently returns no push or pull-request run. **All changes in this section are pending CI validation; no pass is claimed.**


## Synthetic current-session revocation endpoint — validation pending

- Implementation commits:
  - `0015ca53d5168d8c42bdf12ef8a83751894e3514` adds current-token-only revocation to the synthetic session service.
  - `ce24056dfdd2f86af2b78f9f73abbaa29619605b` exposes `POST /poc/session/revoke`; the endpoint accepts no target session identifier and revokes only the bearer token presented by the caller.
  - `91f4503b7c09bb162e06ad3c97e64fdcb3e98907` adds a unit test proving revocation of USER-A's token does not revoke USER-B's token.
  - `ee5c0e67c0f60a0b8efd28a627d1409ecdcef0fa` adds HTTP integration coverage: revoke USER-C's current session, then verify subsequent identity and message requests return 401 while USER-A remains valid.
- This is deliberately an in-memory synthetic session lifecycle experiment. It does **not** prove persistent revocation across API restarts or distributed instances; durable session storage remains open.
- Workflow lookup for latest test commit `ee5c0e67c0f60a0b8efd28a627d1409ecdcef0fa` returns no run. **All membership-race and session-revocation changes remain pending CI validation.**


## Run #79 — isolated messaging history fixture corrected

- Fix commit: `b9541a015e20920d2b9d1bd68396168bb547ab89`.
- Workflow run #79: `47707544878`.
- Exact tested head: `b9541a015e20920d2b9d1bd68396168bb547ab89`.
- Overall result: **PASS — all four jobs succeeded** (`backend`, `expo`, `flutter`, `postgres-redis`).
- Failure root cause: the per-test reset correctly truncated messages and reset identities, but the cursor/history test assumed one pre-existing message. That hidden dependency produced the earlier two-message contamination when tests shared state and then zero messages after isolation.
- Correction: the history test now creates its initial message through the authenticated HTTP API, asserts the returned persisted message, reads it as the other conversation member, then verifies cursor catch-up returns only the subsequent reply. Production messaging service/query behavior was not changed.
- PostgreSQL-backed NestJS messaging API integration: **1 suite, 7 tests passed**. This includes authorization, message persistence, duplicate request handling, payload conflict handling, 16-way concurrent idempotency, history/cursor catch-up, membership-revocation race, session revocation and request bounds.
- Other checks at the same SHA:
  - Backend: typecheck, **3 security suites / 15 tests**, dependency-free contract tests and fixture parity passed.
  - Expo: TypeScript typecheck and Android JavaScript bundle export passed (not a native APK or device test).
  - Flutter: static analysis and widget tests passed (no physical-device run).
  - PostgreSQL/Redis: transaction/idempotency tests, durable messaging/outbox/reconnect, ledger integrity, queue retry/fresh-worker recovery and queue comparison passed.
- Queue smoke comparison (250 synthetic no-op jobs, concurrency 8, one run per adapter):
  - PostgreSQL + pg-boss 10.3.2: 15.63 jobs/s; 15,991 ms end-to-end; p50 7,842 ms; p95 14,735 ms; max 15,704 ms.
  - Redis + BullMQ 5.58.5: 783.70 jobs/s; 319 ms end-to-end; p50 3 ms; p95 9 ms; max 14 ms.
  - These are single-run runner-specific smoke measurements, not a statistically robust production benchmark and do not select a production queue.
- Raw artifact: [fynx-poc-queue-benchmark-47707544878](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47707544878/artifacts/16011732600).
- Run: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47707544878
- Remaining: real device/native builds, realtime transport and dispatcher, multi-instance durable sessions, process-kill/DB-restart recovery and broader mobile task acceptance remain unverified. Keep PR #4 draft; do not merge to `main`.


## Scroll and feed performance benchmark — required, not yet implemented

- Protocol: `experiments/poc/evidence/SCROLL_PERFORMANCE_VALIDATION.md` (task POC-PERF-01).
- The current Expo ScrollView and Flutter ListView task labs are not equivalent feed benchmarks.
- Required next implementation: dedicated, non-nested Feed Performance Lab screens using React Native FlatList/VirtualizedList and Flutter ListView.builder with the same deterministic 300-entry synthetic feed fixture.
- Required evidence: native profile/release builds, same physical-device workload, frame-time/jank metrics, blank-area observations, memory behavior, 200% text scaling and repeated long-scroll runs.
- Current status: **NOT YET TESTED**. Existing JS bundle export, static analysis and widget tests do not prove native scrolling performance. See the protocol for exact procedure and acceptance gates.


## POC-PERF-01 — equivalent feed lab source implementation (CI pending)

- Implementation head: `d7280b4d979037539d5bb52339831ef59bda549a`.
- Added a canonical 300-entry deterministic fixture at `experiments/poc/contracts/feed-performance-fixture.json` and byte-identical Expo/Flutter asset copies.
- Fixture has 300 unique stable IDs and a deterministic mix of text-only, image-placeholder and mixed-content entries. Card height is 220 dp, inter-card spacing is 12 dp and the media reservation is 72 dp in both clients.
- Expo: `FeedPerformanceLab.tsx` uses a standalone FlatList, stable `keyExtractor`, memoized rows, stable fixture data, fixed item geometry and a 200% text demonstration. A direct task-lab entry opens it.
- Flutter: `feed_performance_lab.dart` uses a standalone ListView.builder, stable ValueKeys, fixed item extent and a 200% text-scale toggle. A direct task-lab entry opens it.
- Flutter widget tests cover initial lazy construction, scrolling to FEED-0300 and 200% text rendering.
- `npm run test:fixtures` now checks existing PUX fixture parity, the 300-entry fixture's IDs/content kinds, byte-for-byte parity across all three copies, and source-level FlatList/ListView.builder contracts.
- Independent repository-source verification confirmed: 300 entries, 300 unique IDs, all three content kinds, byte-identical fixture copies, Expo FlatList/memo/stable-key usage, Flutter ListView.builder/stable-key usage, and the three new Flutter test assertions.
- Exact current-head POC CI run #142: `47741759473` — **QUEUED** at the time this entry was written. No current-head CI pass is claimed.
- A partial earlier run failed at commit `2e9cd45cdd541ed0b32b5ea8976129ad77b744c0` because the fixture verifier referenced the Expo lab file before that file had been added. The current head includes the file; the exact-head rerun is pending.
- No native release/profile build, physical-device trace, frame-time/jank/memory result or image decode/transfer measurement has been produced. The benchmark remains **YELLOW / NOT YET TESTED**. No framework choice or production performance claim is made.


## POC-TASK08-AUTHZ-01 — server-authoritative acting identity and shop roles

- Acceptance source: Project Lead-approved `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md`, TASK-08. Approved Product/UX source version: `def7892d1f93c7b42a21c98608b84a2445969ae2`; restored approval copy commit: `1d8ac540d08873e9e4189827e9c8c18fa11235d6`.
- Implemented a synthetic PostgreSQL-backed acting-identity API:
  - `GET /poc/acting-identities` lists the authenticated user's personal identity and active shop memberships.
  - `POST /poc/acting-identity` selects personal or an authorized shop context. The API derives the actor from the bearer session; client-supplied actor/role fields are ignored.
  - `GET /poc/shops/:shopId/context` resolves current role, capabilities and membership version from PostgreSQL on every request.
  - `GET /poc/shops/:shopId/settings/PAYOUT_SETTINGS` enforces OWNER server-side and holds a membership row lock through the protected read.
- Added deterministic SHOP-A membership fixtures: USER-A / OWNER and STAFF-A / CATALOG_EDITOR. Session storage continues to persist only SHA-256 token hashes.
- Added PostgreSQL/NestJS integration coverage for identity listing and switching, owner access, STAFF-A denial despite client role claims, cross-user denial, malformed requests, membership revocation and version changes.
- Source implementation commit before evidence update: `69353dd3766bd5898671521dc777a4fa47066814`.
- Exact source-head workflow run `47761047229` was queued when recorded. **Validation is pending; no pass is claimed until the backend typecheck and PostgreSQL integration job complete.**
- **Scope limitations:** the mobile task labs still use local simulated identity switching and are not connected to these endpoints. Client-side cache invalidation, cached-route reopening, native platform behavior and end-to-end Expo/Flutter TASK-08 execution remain UNTESTED. The membership version is exposed as a cache invalidation signal; no client cache implementation is claimed.
- This is an isolated synthetic POC authorization slice, not production identity, shop administration or payout functionality.


## POC-TASK08-AUTHZ-01 — backend verification result

- Exact implementation/test commit: `fbc9bdcf0c72c8545364b044b1891826092f61f9`.
- POC workflow run #165: `47761249907` — completed **FAIL overall** because Flutter static analysis failed; this does not invalidate the independently passing backend/Expo/PostgreSQL jobs.
- Backend job: **PASS** — npm install, TypeScript typecheck, security tests, dependency-free contract tests and shared-fixture verifier all passed.
- PostgreSQL/Redis job: **PASS** — transactional/idempotency, messaging/outbox/reconnect, messaging HTTP API, TASK-08 acting-identity/shop-role authorization, outbox recovery, durable session revocation, double-entry ledger, queue recovery and queue comparison steps all passed.
- TASK-08 integration suite: **PASS** — the dedicated seven-case NestJS/PostgreSQL suite verified personal/shop selection, authenticated actor derivation, forged owner/actor claim rejection, OWNER-only setting access, STAFF-A denial, cross-user denial, malformed requests, role-version changes and revocation denial.
- Expo job: **PASS** — typecheck and Android JavaScript bundle export passed; this is not a native APK/device test.
- Flutter job: **FAIL** — static analysis reports seven unresolved `ValueKey` references in `experiments/poc/mobile/flutter/test/widget_test.dart`; widget tests were skipped. The file is within the active POC-PERF-01 ownership claim and was not edited by this task.
- Overall PR #4 remains **YELLOW / NOT GREEN** until the Flutter owner fixes the import and the full POC workflow passes. No merge or production deployment is authorized.
- TASK-08 remaining mobile work: wire both clients to the API, show active identity, invalidate role-scoped caches when identity/membership version changes, reopen a cached shop route after switching back, and verify exact back-stack/privacy behavior on supported device profiles. These are not covered by this backend slice.


## POC-TASK09-MARKETPLACE-01 — canonical marketplace catalogue and product-context chat

- Approved acceptance source: Product/UX TASK-09 in `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md`; no Product/UX or Project Lead-owned requirements documents were changed.
- Implementation commit: `cd5babca6226debc804417d1e41fb5e23745bc4c`; buyer-originated product-enquiry regression refinement: `5e1ffd7309ecb5230ceade7ac549b4e7bb34268f`. Exact tested head: `5e1ffd7309ecb5230ceade7ac549b4e7bb34268f`.
- Implemented authenticated read-only catalogue endpoints for canonical product listings and detail, nested variant/price/stock facts, bounded query/category filters, newest/price sorting and pagination.
- Product-linked chat resolves the active listing and seller shop from PostgreSQL, requires an active seller-shop member and a buyer outside that shop in the conversation, and stores only the canonical product ID. Client-supplied price, stock and order fields are rejected; invalid product/seller context rolls back the message and creates no outbox event.
- POC workflow run #180: `47762840894` — completed **FAIL overall** due the separately owned Flutter static-analysis issue; the TASK-09 implementation checks passed.
- Backend job: **PASS** — TypeScript typecheck, security tests, domain contract tests and shared-fixture verifier passed.
- Expo job: **PASS** — TypeScript typecheck and Android JavaScript bundle export passed; no native APK/device test is implied.
- PostgreSQL/Redis job: **PASS** — the NestJS messaging HTTP API tests, dedicated canonical marketplace/product-context chat tests, TASK-08 acting identity tests, outbox recovery, durable session revocation, ledger integrity, queue recovery and queue comparison all passed.
- TASK-09-specific verification: **PASS** — `npm run test:marketplace-api` and extended `npm run test:messaging-api` cover canonical PRODUCT-A/SHOP-A identity, variants and stock, search/category filters, price sorting, pagination, unlisted/missing product rejection, buyer-originated product enquiry, seller presence, missing seller denial, and rejection of forged commercial facts.
- Flutter job: **FAIL** — seven unresolved `ValueKey` references in `experiments/poc/mobile/flutter/test/widget_test.dart` (lines 54, 55, 58, 62, 68, 77 and 82); widget tests were skipped. This is within the active POC-PERF-01 claim and was not modified by this task.
- **Status: backend TASK-09 slice verified; overall POC remains YELLOW / NOT GREEN.** Mobile client wiring, search/filter/scroll restoration, product-to-chat navigation, native device behavior, seller listing creation/moderation, cart, checkout, payment, order, fulfillment and reservation flows remain outside this package or untested. No production services, real customer data or live payments were introduced.


## POC-PERF-01 — Flutter feed-test remediation and exact-head validation (2026-12-07)

### Defects found from Run #191

Run #191 (47782636310) at 881bfc6743e3f3de03d25eb3f3f96e5af09d5119 failed two of five Flutter widget tests:

1. The Feed Performance Lab route opened but its fixture-backed FutureBuilder never reached the data state in the widget-test fake-async zone. The expected 300-entry count was absent and the loading indicator remained active.
2. The 200% text-scale test exposed a real layout defect: the fixed-height feed card could not contain the scaled text and its Column overflowed.

### Root-cause corrections

- FeedPerformanceLab now accepts an optional FeedFixtureLoader; normal app usage retains the default rootBundle.loadString path. The test harness reads the actual checked-in assets/feed-performance-fixture.json through tester.runAsync, validates exactly 300 entries, and injects the completed fixture future. This removes the fake-async asset-I/O race without substituting a different fixture or weakening the acceptance assertions.
- The 300-entry feed retains its 232dp item extent at normal text scale. At 200% text scale it switches to lazy variable-height rows with a 280dp item extent, allowing scaled text to remain visible without RenderFlex overflow. The regression test asserts the expanded card geometry and checks that no rendering exception is raised.
- Tests use the completed injected fixture future and pumpAndSettle; fixed-duration waits were removed. The text-scale state change is pumped for one frame rather than waiting on an indeterminate animation.
- The 300-entry lazy-build/scroll assertion remains intact: FEED-0001 is initially present, FEED-0300 is initially absent, then FEED-0300 becomes visible after scrolling.

### Implementation commits

All commits are on poc/phase0-technical-validation:

- Fixture loader injection: 7918323a9815da8896d0fdffd221f1b91430773a
- Task-lab route injection: 7209a7ea0ade65ea1d78e11b70384430b814c6db
- Canonical asset loading in widget tests: b40942e64c7e01e5e4d65187573054228e00342c
- Remove fixed-duration test waits: bedc67c6a21293426e46135f301813de54e7bddc
- Responsive 200% feed geometry: c5d773d4e2dd2efb2b67292e807e6d0401254e39
- Explicit 200% row-height regression assertion: 27042153e3ef75686374c62907b7f303a53f530b
- Phase 0 workflow run-name: 90dfc0b7c26bbda4f0dbf9752f5ce7507adf8e5f
- Toolchain compatibility assessment: 62ec06ce7f4ff06e541183e1297553603ae7dd52
- POC README toolchain/reproducibility refresh: f1ed05d816e039925c8ae924a294d0d85cff6bbb

### Exact-head CI evidence

- **Exact tested head:** f1ed05d816e039925c8ae924a294d0d85cff6bbb
- **POC workflow run #200:** https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47786151553
- **Overall result:** PASS / SUCCESS on the exact head.
- Backend: PASS.
- Expo: PASS — TypeScript and Android JavaScript bundle export passed.
- PostgreSQL/Redis: PASS — transactional inventory/idempotency, messaging/outbox/reconnect, HTTP API, acting identity, marketplace/product-context chat, outbox retry/recovery, session persistence, ledger integrity, queue recovery and queue comparison all completed.
- Flutter: PASS — flutter analyze found no issues; all five widget tests passed, including the canonical 300-entry lazy-feed test and 200% text-scale layout test.
- Fixture verifier: PASS — shared fixture parity, identical 300-entry feed fixture, Expo FlatList and Flutter ListView.builder source contract.

Earlier failed runs #191, #194–#197 remain historical failures and are not rewritten. Run #198 at 27042153e3ef75686374c62907b7f303a53f530b also passed all four jobs; run #200 verifies the later documentation/run-name changes on the latest integrated head.

### Toolchain and remaining limitations

- Added evidence/TOOLCHAIN_COMPATIBILITY_ASSESSMENT_2026-12-07.md and refreshed the POC README with current CI pins and the lockfile gap.
- Latest stable candidates identified: Node 26.14.0 LTS; Expo 58.1.1 / React Native 0.88.1 / React 19.3.0 / expo-status-bar 58.0.5; Flutter 3.50.2 / Dart 3.14.2. The upgrade was not applied blindly because Expo SDK 58 changes Android/iOS minimum platform requirements and the intended minimum-device policy is not yet confirmed.
- No committed npm lockfiles exist for the Expo/backend projects and no Flutter pubspec.lock exists. Transitive dependency reproducibility remains an explicit blocker before the toolchain baseline can be frozen.
- Native Android release/profile builds, native iOS builds, physical-device frame/jank/memory/thermal traces, image decode/transfer profiling and visual screenshot evidence remain UNTESTED/BLOCKED. This CI pass does not establish native scrolling performance or select Expo/Flutter.


## Dependency lockfile remediation — 2026-12-07

The DEC-025 dependency reproducibility gap identified during POC-PERF-01 was corrected:

- Backend npm lockfile: experiments/poc/backend/package-lock.json — commit 9a79d81421b7e7bee91fae9aa1083ac46545fa81.
- Expo npm lockfile: experiments/poc/mobile/expo/package-lock.json — commit 23a5ae611aa25ac7a8fc2274a8b7a01947972c5b.
- Flutter lockfile: experiments/poc/mobile/flutter/pubspec.lock — commit bc629504f112ff3a7b64d21ddbd53cd9f84a9643.
- CI enforcement: workflow commit f200915ad8015e339cd4a2f3c2a27929b0607583 changes all npm installs to npm ci, uses the backend package-lock as the setup-node cache key, and changes Flutter resolution to flutter pub get --enforce-lockfile.
- Lockfiles were exported from the actual CI dependency-resolution steps using the current pinned Node/npm and Flutter/Dart toolchains; no dependency versions were guessed or manually synthesized.
- README refresh: 8bf60c5c3a83579f50647e8d3ecf399821b2a876.
- Toolchain assessment refresh: 69d2e2a18a91798825daff3fd0faa3f5c549b054.

The temporary lockfile-export steps in the workflow were removed after the lockfiles were committed. The final exact-head CI run must confirm npm ci and --enforce-lockfile succeed for all jobs before this remediation is marked validated.


## POC-PERF-01 — native build gate and Expo dynamic-text correction (2026-12-07)

A further audit of the actual mobile sources found that Expo's "200% text" switch was not a 200% layout: it only changed text to 18sp, retained a fixed 220dp card and continued to provide fixed-row layout metadata. Expo now doubles the feed text styles, expands cards to content-driven geometry with a 280dp minimum, and removes `getItemLayout` while that variable-height mode is active. Normal-scale fixed geometry is preserved.

The same audit found the CI workflow had no native compilation jobs. Expo was only typechecked and Android-bundle-exported; Flutter only ran analyze/widget tests. The Flutter source checkout also intentionally has no committed native `android/` or `ios/` projects. The workflow now generates Expo native projects using `expo prebuild`, generates the missing Flutter platform projects using `flutter create`, and compiles both candidates for Android release and iOS release/simulator without signing. Native build outputs are uploaded as CI artifacts. Expo app config now includes an explicit iOS bundle identifier.

The shared fixture verifier now checks the Expo dynamic text/card/list geometry and Flutter's actual 2x text scaler with variable-height lazy rows.

Commits:
- Expo dynamic 200% geometry: `cc922da72234b98675394d0f77b564b52362ff46`.
- Cross-client layout regression contracts: `b705d43dec45611ed3d0ae5d5557524fd615f3ae`.
- Expo iOS bundle identifier: `01c63d67c1267389cf106fb86f5cc3db6311bda4`.
- Native Android/iOS workflow: `c3c948b09cf4585d8c24c55b82fd2424c5ed96ce`.
- Flutter native project generation: `7eec311254ca9680aa4e03c42af7bba9b7d44880`.
- Protocol/evidence update: `3711d273f940b4aef60f5eb26170cbcb161918c8`.

**Validation pending:** workflow run #216 (`47792185166`) was queued for head `7eec311254ca9680aa4e03c42af7bba9b7d44880`; the later evidence-only commit above triggers another exact-head run. Neither native compilation nor the new source-contract checks are marked PASS until the latest exact-head workflow finishes. Any red job must be investigated and fixed before this subtask is called green.

**Still unverified after native compilation:** physical-device installation/launch, frame-time/jank traces, memory/GC/thermal behavior, real media decode/transfer, screenshot comparison and the controlled SDK upgrade. This work does not select a framework or make a production performance claim.


### Native-build CI failure investigation and correction

- Run #216 (`47792185166`) on implementation head `7eec311254ca9680aa4e03c42af7bba9b7d44880` completed the backend, Expo, Flutter and PostgreSQL/Redis jobs successfully. The new Android native job failed immediately in toolchain capture because the hosted runner does not expose `sdkmanager` on PATH (`sdkmanager: command not found`). The failure was reproduced from the job log, not guessed.
- Corrected the workflow to locate the SDK Manager executable under `$ANDROID_HOME/cmdline-tools` (or `$ANDROID_SDK_ROOT/cmdline-tools`), verify it exists, persist its exact path in `GITHUB_ENV`, and use that executable for licence acceptance and SDK component installation.
- Fix commit: `de72c1896cb68e7bbb3f6db423fd6d8f854d59ac`.
- Run #219 (`47792416397`) on the SDK Manager fix head is in progress. Its backend job has passed; Expo, Flutter, PostgreSQL/Redis and both native platform jobs are still running at the time of this entry. Native Android/iOS results are not yet claimed.
- Additional Expo avatar typography/geometry at 200% and verifier coverage were committed after the #219 head (`68c0a8b48a155d847018195268b755bfdf6c91b2`, `c40bee6835d94ab40912050ba1fe5ae2757e0e42)); these changes require an exact-head rerun before final verification.


### Expo iOS native-build root-cause correction

- Run #216 iOS native build also exposed a real workflow defect. The job used `find ios -maxdepth 3 -name '*.xcworkspace'`, which selected the nested `ios/FYNXPOCExpo.xcodeproj/project.xcworkspace` instead of the CocoaPods-integrated top-level `ios/FYNXPOCExpo.xcworkspace`.
- Xcode's build plan consequently showed only `Target 'FYNXPOCExpo' ... (no dependencies)`; the Pods project was absent, so Swift could not resolve Expo module maps and failed with `no such module 'Expo'`. CocoaPods itself had installed all 74 pods successfully. This was workspace selection in our new CI command, not a missing Expo dependency.
- Corrected discovery to search only the top level of `ios/`, ensuring the generated CocoaPods workspace is selected.
- Fix commit: `15c0027b6683237a4be1f1b086c4e20934cb27de`.
- The next exact-head workflow must verify the corrected workspace selection. Run #216 remains a historical failed run; do not rewrite it or claim the iOS native build passed based on it.


### Accessibility-contract verifier correction

- Run #228 (`47793145219`) correctly caught a stale assertion in the source-contract verifier after the Expo layout state was expanded from the in-app toggle to also honor the OS font scale (`fontScale >= 1.8`). The implementation had changed `getItemLayout` to use `expandedText`, but the verifier still expected the former `largeText` expression. The test failure was in our new regression check, not the application build or the fixture.
- Updated the verifier to assert the current `expandedText` expression. Fix commit: `3666ea7d6c6a3f94bc999a4b5df359b2649ebcea`.
- Expo now uses variable-height cards both when the lab toggle is enabled and when the device accessibility font scale reaches 1.8 or higher. It scales the avatar geometry and text along with the other feed typography.
- Exact-head workflow run #232 (`47793495468`) is queued on `d26364f00b8389380c6277407a79257f4450f178`, including the corrected verifier, correct top-level CocoaPods workspace selection, SDK Manager path fix, iOS artifact output path and accurate simulator-only job label. Await its full result before claiming the new native build gate passes.


### Final native-build workflow hardening

- Expo feed layout now also observes the actual React Native `useWindowDimensions().fontScale`; device accessibility font scale at or above 1.8 automatically switches to expanded cards and disables fixed-row layout metadata, even without the in-lab toggle. Avatar size and avatar text scale with the rest of the card.
- The source-contract verifier now checks this OS font-scale behavior as well as the in-lab 2x typography and variable-height geometry. The stale `largeText` layout assertion caught in Run #228 was corrected to assert the actual `expandedText` state.
- Xcode build now uses `-derivedDataPath ios/build`, matching the configured artifact upload path; without this, Xcode would place the .app under the runner's home DerivedData directory and the artifact upload would fail to find it.
- The iOS job label now explicitly says simulator builds; it does not imply a physical iPhone build or device test.
- Workflow hardening commits: `4d0064c457672f9e1a201bf04c7fab64394fec5c` (OS font scale), `a2c1055b29868d75963cdcf212b857787ef1c6a0` (verifier guard), `31196c20d459ebfb98648da2d20e59aed59c00ce` (simulator-only label), `00a1d1226e4477f57c51e10f04db27f186c98e8c` (artifact output path), `3666ea7d6c6a3f94bc999a4b5df359b2649ebcea` (assertion correction), `d26364f00b8389380c6277407a79257f4450f178` (exact-head validation trigger).
- Exact-head workflow run #232 (`47793495468`) is queued for the full current implementation and workflow. Older runs #216, #219, #225 and #228 remain historical and retain their original failures; the latest exact-head result is the acceptance evidence.


### Expo system-font-scale double-scaling correction

A follow-up source review caught a second-order accessibility issue: the first OS font-scale integration reused the in-lab largeText styling flag. On a device already set to 200% system text, that would have applied an additional 2x style multiplier. Corrected the implementation to separate:
- expandedLayout = inLabToggle || fontScale >= 1.8 for variable-height rows and disabling getItemLayout;
- largeText (in-lab demo toggle only) for manually doubling styles when the OS is at normal scale. Native OS font scaling is left to React Native and is not multiplied again.

Regression contract now asserts the separate flags and the OS threshold. Commits: 526797f4a9a87aa486f514b32d27bee719bcf957 and 5420a09ad446a3cbe01dd14d734251058a761e88. These latest source/test changes require the next exact-head run; do not claim verification from #232, which predates this correction.


## FYNX PHASE 0 | FYNX-P0-008 | Exact-head review of dashboard and reconciliation corrections — 2026-12-07 11:07 UTC

### Source/document correction verification

- Re-fetched and inspected `docs/research/FYNX_PHASE0_CROSS_WORKSTREAM_POC_READINESS.md` at blob `2cb5235dba1ad0b663f1a61c61270b9e7685891e`.
- Section 4 now explicitly names the approved Product/UX TASK-01–TASK-12 script as the only user-task and UX acceptance baseline. Architecture may add instrumentation and technical evidence against those IDs; backend-only security/concurrency/ledger/queue tests retain separate technical IDs. The former competing critical-task list is explicitly superseded.
- Re-fetched and inspected `experiments/poc/dashboard/index.html` at blob `2b25066a931b3a25738f84d6b4d21d5a28c7afdb`: all Phase 0–12 stages are present, stale run #166 status is absent, and the preview is explicitly marked illustrative rather than a real device screenshot.
- Parsed `experiments/poc/dashboard/dashboard-data.json` successfully. Its current snapshot before this append still described run #242 as queued, so that status was stale and is corrected in the companion dashboard manifest update.

### Exact-head CI result — do not misclassify

- Implementation SHA `598103148d382afe3f6d2af80e453523fee29382`: run #241 (`47795273720`) completed SUCCESS, all six jobs passed. This remains the valid code/test/native-compilation evidence for that exact implementation commit.
- Dashboard manifest SHA `e77e310b93b1b32dd03caeb191ca8ea6347a4f24`: run #242 (`47805030274`) completed FAILURE across all six jobs.
- Dashboard HTML SHA `09b54b40999a1a0511d7d602ea98e107fd4cba1c`: run #243 (`47805459028`) completed FAILURE across all six jobs.
- Governance reconciliation SHA `eccd9dc3ecbc6d168deea7abb3a1f57952496c1c`: run #130 (`47805090065`) completed FAILURE.
- Inspection of the job records shows zero executed steps; first-attempt jobs report runner ID 0 and no runner name. GitHub's job-log download returns 404 BlobNotFound for every inspected job. Re-running failed jobs twice created fresh attempts but reproduced the same zero-step failure. There is no application/test/build output to diagnose because the runners did not execute the workflow steps.
- Classification: **CI EXECUTION BLOCKED / SOURCE RESULT UNVERIFIED** for those later docs commits. This is not a green result, but it is also not evidence of a repository code/test failure. No code/test assertions have been weakened or deleted. No speculative workflow change is made without a runner/log trace.
- Official GitHub status was checked at review time; the status page currently reports Actions operational and lists no matching active incident. Therefore do not claim a confirmed GitHub-wide outage. Escalate with run IDs if retries continue failing before runner assignment.
- Links: run #241 https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47795273720 ; #242 https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47805030274 ; #243 https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47805459028 ; governance #130 https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47805090065 .

### Remaining verification rule

Do not mark the corrected dashboard/docs commits green until a fresh exact-head run completes with actual executed steps and logs. Keep the #241 implementation pass scoped to its exact SHA. Physical-device runtime, actual OPPO A5 configuration, native interaction and end-to-end TASK-01–TASK-12 remain separate open acceptance work.


## FYNX PHASE 0 | FYNX-P0-008 | Dashboard correction red-check and CI trigger-cost correction — 2026-12-07 11:10 UTC

### Exact source checks

- Readiness reconciliation section 4 at blob `2cb5235dba1ad0b663f1a61c61270b9e7685891e`: one shared Product/UX TASK-01–TASK-12 acceptance source; separate Architecture technical instrumentation and backend-only technical task IDs. Former duplicate task list is explicitly superseded.
- Dashboard HTML at blob `2b25066a931b3a25738f84d6b4d21d5a28c7afdb`: Phase 0–12 present; stale #166 status removed; visual preview explicitly marked illustrative.
- Dashboard manifest JSON parsed successfully. Its status snapshot has been refreshed to include CI execution failures #242–#248.

### Exact CI status

- Run #241 on implementation SHA `598103148d382afe3f6d2af80e453523fee29382`: SUCCESS, all six jobs passed.
- Runs #242–#243 on dashboard manifest/HTML commits: FAILURE. All six jobs fail before steps; job records have no steps and no logs.
- Runs #244–#246 on follow-on manifest/HTML/run-log commits: five jobs fail before steps; the macOS iOS build job remains queued at the latest inspection. No executable step logs are available.
- Runs #247–#248 on workflow path-filter commits: all six jobs fail before steps; no logs.
- Governance run #130 on PR #3 reconciliation commit: FAILURE before steps; no logs.
- Multiple failed-job reruns were requested and created fresh attempts, but reproduced the same no-step/no-log failure. The first attempt's raw job records showed runner_id 0 and empty runner_name. The job-log API returned 404 BlobNotFound. No code/test/build command ran on these failed attempts.
- Therefore: **CI EXECUTION BLOCKED / VALIDATION UNVERIFIED**, not green and not a diagnosed code defect. Do not change source/tests speculatively. Official public status page currently reports GitHub Actions operational; no matching active public incident is confirmed.

### Corrective CI-cost change

- Audit found that the POC workflow's broad `experiments/poc/**` path filter was running the entire backend/Expo/Flutter/PostgreSQL/Redis/Android/iOS matrix for dashboard, evidence and README-only changes. That created unnecessary native-build CI load and delay.
- Updated both `push` and `pull_request` path filters to exclude, after the positive `experiments/poc/**` pattern:
  - `!experiments/poc/dashboard/**`
  - `!experiments/poc/evidence/**`
  - `!experiments/poc/README.md`
- The workflow file itself remains an included path so workflow changes still trigger validation. GitHub's documented path-filter semantics support ordered negative patterns after a positive include.
- Workflow commits: `bb28aeb3cd8288bfab3a1527f0b138f26e0a2be1` (push filter), `c1f0f0d52aeabfdf1e6d4d4b6a1f8d26569e88bf` (pull_request filter).
- Runs #247 (`47807035037`) and #248 (`47807052179`) were triggered by those workflow-file changes but failed before executing steps. YAML was accepted sufficiently for Actions to create both runs; the actual job execution and path-filter behavior still require a successful runner-backed validation.
- **Docs-only exclusion behavior verified:** after the path-filter commits, three docs/evidence-only commits (manifest `12af0a2`, dashboard HTML `b2799cf`, POC run log `8417ce3`) each returned zero POC workflow runs. Workflow-file commits still triggered runs #247/#248. This confirms the intended path filtering behavior; it does not verify the full matrix job execution.

### Remaining

- Re-run the exact workflow commit once runner allocation/logging is restored; inspect each job and logs before marking CI green.
- Keep run #241's green result scoped to its exact implementation SHA.
- Physical-device install/runtime, screenshots, profiling and API-backed TASK-01–TASK-12 remain separate open gates.


## FYNX PHASE 0 | FYNX-P0-005 | Session revocation concurrency and state isolation — 2026-12-07

### Startup declaration

- **Workstream / role:** Architecture, Security and Compliance — independent technical executor.
- **Assigned task:** FYNX-P0-005 backend security/reliability POC; supporting session-lifecycle regression tests.
- **Repository:** `greyhoundshop073-coder/FYNX-2.0`.
- **Base branch / HEAD:** `poc/phase0-technical-validation` at `92a75bed96bcf2141b14fb957fe7562c2225453f`.
- **Governing documents read in full:** `AGENTS.md`, `FYNX_READ_FIRST.md`, `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md`, `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`, `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md`, `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`, `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`, `docs/FYNX_2.0_MASTER_SPECIFICATION.md`, `docs/FYNX_DECISION_LOG.md`, `docs/FYNX_ROADMAP.md` and `docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md`, read from `main` at `06399cd16cdbcec25925ecf36e278702ca087925`.
- **Task-specific documents read:** `docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md` on `main`; Architecture/Security report `docs/research/FYNX_ARCHITECTURE_SECURITY_COMPLIANCE_PHASE0_REPORT.md` on `research/architecture-security-compliance-phase0` at `30d48b1e8b4f7d44d56829c8ef040cb96aed1fbf`; current `experiments/poc/README.md`, POC run log and backend session/controller/module/persistence/resource-access source and tests on the POC branch; old-repository audit and adoption register on `main`.
- **Applicable decisions:** DEC-025 (isolated synthetic POC), DEC-026 (engineering standard), DEC-027 (mandatory read gate), DEC-029 (Phase 0 task discipline), and relevant DEC-020/021/022 (financial restrictions, privacy/UGC and vendor governance).
- **Owner / files:** this workstream owns `experiments/poc/backend/src/session.service.ts`, its session unit and persistence tests, and its technical evidence entry. No Product/UX task script, shared API contract, dashboard, roadmap or production file is changed.
- **Dependencies:** existing `PostgresPoolService`, isolated `fynx_poc_sessions` test table, synthetic demo tokens, and the existing `test:security` and `test:session-persistence` CI steps.
- **Acceptance:** one concurrent current-session revocation may succeed; the competing same-token request must be rejected; another user's token must remain active; independent in-memory service instances must not share mutable fixture objects; persisted revocation must remain atomic and survive service re-instantiation.
- **Blockers:** the local environment has no mounted checkout of the private repository and outbound DNS cannot resolve `github.com`; therefore the complete backend Jest/PostgreSQL package commands cannot be run locally. The focused extracted-source TypeScript/runtime harness is available; exact-head GitHub CI remains mandatory before this task can be called verified.

### Findings and root causes

1. **In-memory concurrent-revocation race:** `revokeCurrentSession` awaited `authenticate`, then unconditionally marked the in-memory record revoked. Two concurrent calls could both authenticate before either mutation and both return success. The persistent PostgreSQL path already uses `UPDATE ... WHERE revoked = false` and checks `rowCount === 1`; the in-memory fallback did not preserve that invariant.
2. **Mutable demo-fixture aliasing:** `new Map(DEMO_SESSIONS)` copied map entries but retained references to the mutable session objects stored in the module-level fixture array. Revoking a token in one `SessionService` instance therefore altered the fixture state seen by subsequently constructed instances in the same process.

### Changes in this batch

- Clone each synthetic session record while constructing the in-memory map, preventing revocation state from leaking between independent service instances.
- Re-check the authoritative in-memory session record after the authentication await and reject a second concurrent revocation with `UnauthorizedException('Session is no longer active')`.
- Add unit regression tests for concurrent revocation winner semantics and per-instance fixture isolation.
- Add a PostgreSQL integration regression test proving the conditional UPDATE admits one concurrent revocation winner and leaves the other synthetic user session active.

### Local focused preflight

- Reproduced the existing defect with two simultaneous calls: both outcomes were fulfilled, failing the one-winner assertion.
- Compiled the extracted `session.service.ts` with the installed TypeScript compiler against minimal Nest/PostgreSQL type/runtime shims, then ran the corrected implementation for 100 concurrent-revocation iterations. Each iteration produced exactly one success and one `UnauthorizedException`; the other user's session remained active.
- Confirmed that revoking a token in one in-memory service instance no longer changes the same synthetic token in a separately constructed instance.
- **Not run locally:** the full repository Jest suite, real PostgreSQL integration test, complete backend typecheck/build and full six-job workflow. The local runtime harness is focused evidence only; it is not a substitute for the package CI checks.

### CI status and limitations

- The previous exact implementation head `598103148d382afe3f6d2af80e453523fee29382` passed all six jobs in run #241 (`47795273720`); that result is not carried forward to this new source/test change.
- Earlier docs-only runs #242 and #243 and the subsequent run #246 have shown runner-allocation failures before useful job steps/logs were available. These are tracked separately as CI execution blockers, not relabelled as application failures or passes.
- Exact-head validation for this session fix is pending. Keep this entry provisional until the backend, PostgreSQL persistence and full required jobs execute on the resulting commit.
- No production implementation, production credentials, real user data, paid service, live money movement, merge or deployment is involved.


### Exact-head workflow result — run #249; runner allocation blocked

- **Implementation/test commit:** `8ad13e1f7345e36fc6c603a787a8088dd3e22c2a`.
- **Workflow run:** [#249 / 47807553798](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47807553798).
- All six configured jobs completed FAILURE within approximately 2–3 seconds, but none executed a step. The first-attempt job records show `runner_id: 0`, an empty `runner_name`, `steps: 0`, and hosted-runner labels (`ubuntu-latest` or `macos-latest`).
- Every job-log download returned GitHub `404 BlobNotFound`; there is no compiler, test, build or application output to inspect.
- GitHub's public status page was checked during this investigation and reported **All Systems Operational** with no incidents reported on December 7, 2026: https://www.githubstatus.com/.
- **Classification: CI EXECUTION BLOCKED / SOURCE RESULT UNVERIFIED.** This is not a source-code or test failure because no runner executed the code. It is also not a passing result. Do not change application code or weaken tests to address a job that never started.
- The local focused preflight remains limited to the extracted-source TypeScript/runtime harness (100 concurrency repetitions and service-instance isolation). Full repository Jest, PostgreSQL integration, package typecheck/build and the six-job matrix remain unverified until GitHub allocates runners and executes steps.
- The next valid acceptance event is a fresh exact-head run with actual runner assignment, non-zero steps and inspectable logs. Keep the new session-revocation fix open until that evidence exists.


## FYNX PHASE 0 | FYNX-P0-005 | Fail-closed boundary for synthetic demo sessions — 2026-12-07

### Second session-security finding

A wider review of `SessionService`, `SessionController`, `AppModule`, `main.ts` and the CI environment found that the in-memory demo-token fallback was selected whenever persistent mode was not enabled. The service did not assert `POC_MODE=true`. Because the fixed demo bearer tokens are present in the POC source, the controller could authenticate those tokens if the POC module were accidentally bootstrapped in a non-POC environment. The demo controller path is explicitly synthetic, but the fallback was not enforcing that authorization boundary.

### Root-cause correction

- Added a single `assertPocMode()` guard to session service initialization and every authentication path.
- The Nest module now refuses to initialize the synthetic session service unless `POC_MODE=true`.
- A direct authentication call also fails closed with `InternalServerErrorException` if POC mode is disabled, so direct service use cannot bypass the bootstrap guard.
- The in-memory fallback remains available only when the test explicitly sets `POC_MODE=true`; it is not treated as an implicit default.
- Updated the HTTP session tests to set and restore `POC_MODE` explicitly, and added unit and HTTP regression cases proving demo tokens are rejected when mode is disabled.
- No production authentication system or live identity provider has been added. This service remains POC-only.

### Verification plan and status

- Source review confirmed the CI backend security test runs in an environment without a global `POC_MODE` setting; tests that intentionally exercise synthetic sessions now set the flag explicitly.
- PostgreSQL-backed session/messaging/marketplace tests already set `POC_MODE=true` before creating the Nest application.
- **Local focused preflight: PASS.** The extracted current `session.service.ts` compiled with the installed TypeScript compiler and test shims; runtime checks confirmed 100 concurrent-revocation races each yield exactly one success, per-instance fixture isolation, and rejection by both startup and authentication when `POC_MODE=false`. This is focused harness evidence, not the full package Jest/HTTP/PostgreSQL suite.
- Exact-head CI has previously been blocked before runner allocation (run #249); that result does not validate this new guard. Do not call this change accepted until actual steps execute on its exact commit.
- No changes to production files, Product/UX scripts, shared API contracts, payments, cloud resources or deployment.


### Exact-head CI result for fail-closed session boundary

- **Code/test commit:** `1dcb980515955fc1a846f887088b29a658f2bcac`.
- **Workflow run:** [#250 / 47809211472](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47809211472).
- All six configured jobs failed before executing steps. The first-attempt job records show `runner_id: 0`, an empty `runner_name`, zero steps, and completion in approximately 2–3 seconds. This includes the backend, PostgreSQL/Redis, Expo, Flutter, native Android and native iOS simulator jobs.
- Every job-log download returned `404 BlobNotFound`. No typecheck, Jest, PostgreSQL, mobile build or other application command ran.
- **Classification: CI EXECUTION BLOCKED / SOURCE RESULT UNVERIFIED.** Do not describe this as a source-code test failure, and do not mark the new guard accepted. The exact code commit still requires runner-backed CI.
- This repeats the no-runner/no-step behavior seen on run #249. The focused local harness does not replace exact-head CI.


## FYNX PHASE 0 | FYNX-P0-005 / POC-TASK11-SECURITY-01 | Session-to-resource transaction race hardening — 2026-12-07

### Root cause

The private-resource access service previously called `SessionService.authenticate()` before opening its PostgreSQL transaction. The authorization result was therefore detached from the resource operation: a concurrent session-revocation UPDATE could commit after authentication but before the resource grant check. The caller could then continue using a session that had already been revoked. The owner-controlled grant-revocation route had the same pre-transaction session check, allowing the same stale-session window around a permission-changing mutation.

### Correction

- Added `SessionService.authenticateInTransaction(client, token)`, which checks the durable token-hash record and acquires `FOR SHARE` on the session row inside the caller's transaction.
- Moved TASK-11 resource-read and owner grant-revocation authentication inside their existing transactions. The session lock is retained until the protected read/mutation commits or rolls back.
- The transactional method fails closed unless persistent POC session storage is configured; it does not fall back to process-local demo state for a database-protected resource operation.
- Added PostgreSQL HTTP integration races for both a viewer read and an owner revocation where the session-revocation transaction obtains its UPDATE lock first. The protected operation must wait, then return 401 after the session revocation commits. The owner-mutation test also asserts no grant or audit mutation occurred.

### Verification status

- Source-level preflight: PASS — reviewed call sites now acquire the session row lock after BEGIN and before reading the resource/grant or applying revocation.
- Full NestJS typecheck/Jest and PostgreSQL integration suite: NOT RUN locally because this execution environment has no mounted repository checkout or PostgreSQL service/CLI.
- Exact-head GitHub Actions is required. The prior session code commit `1dcb980515955fc1a846f887088b29a658f2bcac` has run #250 / 47809211472; its jobs failed before any runner step and logs returned BlobNotFound. That is a CI infrastructure/execution blocker, not an application-test result.
- This change does not implement a WebSocket handshake or active socket teardown, mobile cache eviction, deep-link/cached re-entry or physical-device validation. TASK-11 remains incomplete until the shared acceptance contract is covered end-to-end.


## FYNX PHASE 0 | FYNX-P0-005 / POC-TASK11-SECURITY-01 | Session-revocation race audit and cross-API hardening — 2026-12-07

### Startup and ownership

- Re-entry startup gate re-read and completed from current branch `poc/phase0-technical-validation` at source baseline `4c287ff37f14c65ad8c504a7d4daedd9efcca7a8`, followed by a live branch refresh before each push.
- Read in full: `FYNX_READ_FIRST.md`, root `AGENTS.md`, collaboration rules, engineering/delivery rules, Professional Engineering Standard, Compliance and Platform Rules, Security/Privacy/AI Rules, Master Specification, Decision Log, Roadmap, UI/Navigation rules, architecture decisions, old-repository audit and adoption register.
- Task-specific reading: DEC-025 Phase 0 authorization, approved Product/UX TASK-01–TASK-12 script (TASK-11 acceptance), POC README, POC evidence/run log, session/private-resource/messaging/acting-identity/Marketplace services, controllers and integration tests.
- Decisions/boundaries: DEC-025 isolated synthetic POC, DEC-026 engineering standard, DEC-027/028 mandatory read gate, DEC-029 numbered phase gates; no production merge/deployment, paid resources, production credentials, real customer data or live money movement.
- Ownership: backend session/auth transaction boundaries, private-resource access, messaging API service, acting-identity API service, Marketplace catalogue API service and their backend integration tests. No Product/UX acceptance script, mobile client, dashboard or shared API contract was edited.

### Further root cause identified

The original TASK-11 issue (resource grant authorization was checked after a standalone session query) was one instance of a broader time-of-check/time-of-use weakness. Messaging, shop-role/acting-identity and Marketplace catalogue controllers also authenticated a bearer token before the subsequent database-backed operation started. A session could be revoked and committed after the standalone authentication query but before the downstream operation, leaving the operation to use a stale user identity.

### Corrections committed

- `20acfa36ba3f9e17ce1b186e95107a722c63ef82`: added transaction-scoped session authentication using the SHA-256 token hash and `SELECT ... FOR SHARE`; applied it to TASK-11 private-resource reads and owner grant revocation; added two race tests for viewer reads and owner revocation with a concurrently revoked session.
- `814cce4f2f8a7a06b731c0371cb9887c5b431adc`: extended the same transaction-scoped session check to messaging send/history reads, shop identity/context/owner-setting reads and Marketplace catalogue search/detail. Messaging sender identity is now derived from the locked session row rather than passed as a sender ID. Acting-identity membership and Marketplace/message operations retain their relevant row locks/transaction through the protected read or write. Added PostgreSQL race tests for message send, message history, shop context and catalogue detail.
- `e5b03a0a23cbc522d6309f9c8939252520605828`: isolated the new test cases by resetting only the synthetic session fixture state before each messaging, acting-identity and Marketplace integration test; this prevents intentional session-revocation tests from affecting later cases.

### Static source preflight

At exact code SHA `e5b03a0a23cbc522d6309f9c8939252520605828`, the edited controller/service/test files were fetched from GitHub and inspected. Structural checks confirmed:
- DB-backed feature controllers pass the raw bearer token to the service that owns the database transaction; those routes no longer authenticate the session first in the controller.
- Messaging service validates the session inside the transaction before membership checks and derives `senderId` from the authenticated session row.
- Messaging history, acting-identity reads and Marketplace catalogue/detail queries use the transaction-scoped session validator.
- Acting-identity membership rows are read with `FOR SHARE`.
- The three touched API integration suites reset the test session state and include the new session-revocation race tests.
- This is source inspection/static preflight only. It does not establish that TypeScript compiles or that PostgreSQL executes the tests successfully.

### Exact-head CI evidence

- Historical baseline: run #241 / `47795273720` passed all six jobs on `598103148d382afe3f6d2af80e453523fee29382`. Its real backend, PostgreSQL/Redis, Expo, Flutter, Android and iOS steps executed successfully. This result validates that SHA only.
- Current code SHA: `e5b03a0a23cbc522d6309f9c8939252520605828`.
- Exact-head run #253 / `47812400341`: three attempts were inspected. Each attempt ended FAILURE across six configured jobs; every job record had `steps: null` and `logs_url: null`, and job-log retrieval returned `404 BlobNotFound`. No typecheck, Jest, PostgreSQL, Expo, Flutter or native build command produced executable step output.
- Classification: **CI EXECUTION FAILED BEFORE RUNNER STEPS / CURRENT SOURCE UNVERIFIED**. It is not correct to report the workflow as green or to label an application test as failing when no command executed. The cause of the runner/job setup failure is not established from available records. The public GitHub Status page reported no active incident during the check; that does not diagnose a repository/account-specific failure.
- Local repository typecheck and Jest/PostgreSQL integration tests were not run: no working repository checkout or project node_modules/PostgreSQL service/CLI was available in this execution environment.

### Current state and next verification

- Branch/PR code head before this evidence-only update: `e5b03a0a23cbc522d6309f9c8939252520605828`.
- PR #4 remains open, draft and unmerged.
- Do not call the expanded session-race hardening accepted until a runner-backed exact-head workflow has actual steps and all relevant backend/PostgreSQL jobs pass.
- Do not treat this POC's synthetic session table/token mechanism as production authentication.

### TASK-11 limitations remain

The shared Product/UX acceptance script requires HTTP, real-time, cached-path and recovery validation. The backend currently has private-resource HTTP read/revoke and a protected-subscription authorization re-check only. The latter explicitly reports `transport: 'authorization-check-only'`. The Nest app has no WebSocket gateway or active-connection registry; the backend package/lockfile has no WebSocket server dependency. Therefore no actual WebSocket handshake, subscription session, grant-revocation socket teardown or reconnect behavior is implemented. Mobile cache eviction, deep-link/cached re-entry, safe UI state and physical-device verification are likewise not evidenced here and require the mobile/realtime owner and integrated acceptance run. TASK-11 as a whole remains **IN PROGRESS**, not end-to-end complete.


## FYNX PHASE 0 | FYNX-P0-005 | Outbox lease ownership and slow-handler recovery — 2026-12-07

### Root cause found

The dispatcher previously claimed up to the configured batch size in one SQL transaction, assigning every claimed row the same lease deadline, and then ran handlers sequentially. A slow first handler could leave later events waiting in the local batch until their leases expired. A second worker could then reclaim an unstarted event, while the first worker would still call its handler using the stale event object. The old acknowledgement check detected the lost token only after the side effect; it did not prevent the duplicate handler invocation.

### Correction committed

- `5e42af3c476f5f34e39f293f56599dbb276647d8`: `dispatchBatch` now claims one event immediately before handling it rather than reserving a sequential backlog.
- The worker renews the event lease with an update constrained by event ID, lock token and unpublished state before invoking the handler. If ownership has already changed, it skips the handler.
- While the asynchronous handler is active, a heartbeat extends the lease at one-third of the configured lease duration. Conditional acknowledgement remains lock-token-bound.
- The consumer must remain idempotent on `eventKey`: at-least-once delivery is still the contract, and a worker can fail after an external side effect.
- `e147835c5445695f8c789b98f84b2c0b381d646f`: added the initial slow-handler heartbeat regression.
- `9ce3c464e360c06f42a97f1d1b5b968697f23c1a`: added the second regression proving an unstarted event remains claimable by another worker rather than being pre-reserved in a sequential batch.
- `9c99698d360f3e0edb4f9aa7f5a8d7447b0c34ca` and `dd306bb3cdc322a443d074a85bed128f217c1482`: bounded the handler-start waits and clear their timers on both success and failure.
- `95a5f848ff2c2eed07c0e96ea65be3da5e6257ac`: normalized the new test's success output to use a real newline.

### Regression cases added

Two PostgreSQL integration cases now cover both parts of the fix:

1. **No preclaimed waiting event:** worker A starts handling `batch-first` with a batch limit of two. While it is still processing, worker B must be able to claim and deliver `batch-second`. The assertions verify each row was claimed once and both were acknowledged once. The previous whole-batch claim behavior would make worker B claim zero and fail this test.
2. **Active lease renewal:** a handler runs for 6.5 seconds with a 5-second lease. Worker B attempts after 5.5 seconds and must claim zero events and never call its handler. Worker A must acknowledge with exactly one recorded attempt.

Both tests use bounded handler-start timeouts. Existing outbox integration cases remain in place for parallel worker claims, transient retry, expired-lease recovery, crash-after-side-effect idempotency, durable POC inbox delivery and conflicting event-key data.

### Verification actually performed

- Current branch source and test files were fetched again after the commits; structural checks confirmed one-at-a-time claiming, token-bound ownership renewal, heartbeat scheduling, heartbeat cleanup in `finally`, conditional acknowledgement and both regression scenarios.
- The existing PostgreSQL/Redis CI job already invokes `npm run test:outbox`; the new PostgreSQL regressions are included in that command without changing or bypassing the workflow.
- A local Node.js fake-store simulation passed both temporal cases: (a) a 6.5-second handler retained a 5-second lease, the competing worker claimed zero and the event was acknowledged after one attempt; (b) a second worker claimed the next event while worker A was still handling the first, with one claim and one acknowledgement per event.
- These fake-store simulations do **not** exercise PostgreSQL row locking, real timer/DB scheduling under load, or the NestJS package.
- The PostgreSQL integration test, full backend TypeScript build, Jest suite and exact-head runner-backed workflow were **not executed in this environment**. Do not report this regression as PostgreSQL-verified or mark the wider reliability POC complete.

### Trade-offs and remaining work

Claiming one event at a time adds database round trips compared with reserving a large batch. Measure this on the POC workload before making throughput claims. Lease heartbeats reduce duplicate work but do not remove at-least-once semantics, consumer idempotency requirements, process-kill validation, database/Redis restart testing or the need for a dead-letter/poison-event policy. The active delivery target remains the synthetic PostgreSQL POC inbox, not a real WebSocket, push provider or external broker.

### Scope and current state

- All changes remain inside the DEC-025 synthetic POC; no production credential, provider, customer data or live money movement was introduced.
- PR #4 remains draft/open and unmerged.
- Current technical branch head before this evidence-only update: `95a5f848ff2c2eed07c0e96ea65be3da5e6257ac`.
- Outbox lease ownership correction: **IMPLEMENTED / LOCAL SIMULATION PASS / POSTGRESQL REGRESSION TEST ADDED BUT NOT RUN**.

## FYNX PHASE 0 | FYNX-P0-005 | Outbox lease regression — exact-head CI execution checkpoint — 2026-12-07T13:02Z

- Code/test commit: `95a5f848ff2c2eed07c0e96ea65be3da5e6257ac` (normalizes the outbox regression test success output; includes the one-at-a-time claim and heartbeat changes recorded above).
- PR #4 current branch head at review: `bc5d8368f9faa7321770b1fb9ae12681010f6f88` (evidence-only update after the code/test commit).
- Exact code-head push workflow: run #259, ID `47823813728`.
- Initial attempt: all six jobs completed FAILURE with `steps: []`; job records had no runner assignment/log URL. No application command ran. Classification: **CI EXECUTION BLOCKED BEFORE STEPS / SOURCE UNVERIFIED**, not a source-code test failure.
- Failed jobs were re-run using GitHub's failed-job rerun operation. The same workflow run returned to **QUEUED** on read-back. The rerun has not yet produced runner-backed steps or logs at the time of this checkpoint.
- This run's matrix includes backend, PostgreSQL/Redis, Expo, Flutter, native Android and native iOS simulator jobs. None of those checks can be called passed until the rerun actually executes.
- Source inspection at exact code SHA confirmed the outbox dispatcher claims one event immediately before handling, renews the lease with the event ID and lock token, uses conditional acknowledgement, and clears the heartbeat timer in `finally`. The PostgreSQL regression script includes sequential-claim and slow-handler lease-heartbeat cases.
- A local fake-store temporal simulation previously passed both scenarios, but it does not substitute for PostgreSQL execution. The new PostgreSQL cases remain **ADDED / NOT YET RUN**.
- Scope remains DEC-025 synthetic POC only. No production files, credentials, provider services, customer data, live money movement or deployment were changed.
- Next action: inspect the queued rerun until it reaches a terminal state; if steps execute, inspect all six job results and logs, fix only evidenced source/test failures, and rerun the exact new head. If jobs again fail before runner assignment, preserve the run evidence and escalate the runner-execution blocker without speculative application edits.

### Run #259 — failed-job rerun attempt checkpoint

- Rerun was requested for failed jobs in run #259 / `47823813728`; GitHub accepted the rerun request.
- The rerun created new job IDs: `146653511297` (postgres-redis), `146653511311` (backend), `146653511348` (native Android), `146653511392` (Flutter), `146653511565` (Expo), and `146653510917` (native iOS).
- At the next read-back, five jobs were already FAILURE and the iOS simulator job remained QUEUED. Fetching step summaries for all six returned an empty step list. No test/build command had executed in any of the six jobs at that observation point.
- Classification remains **CI RUNNER/JOB INITIALIZATION BLOCKED / SOURCE UNVERIFIED**. A queued iOS job is not a pass and must be checked again before treating the run as terminal.
- Do not change source or weaken tests to address these no-step job failures. The cause is not established by the available GitHub job records.


## FYNX PHASE 0 | FYNX-P0-005 / FYNX-P0-008 | Signed webhook, money precision and runner-cost corrections — 2026-12-07T13:22Z

### Source corrections

- Implementation commit: `cf790cbdd7f98e100bd6d7f17fcc82910f350967`.
- Follow-up assertion/documentation commit: `aa0add5f6edc7857dae312f5d05e389ff6c2edbb`.
- Replaced the boolean-only synthetic webhook signature check with HMAC-SHA256 over exact raw request bytes, verified using `timingSafeEqual`.
- Added isolated POC endpoint `POST /poc/webhooks/payment`, raw-body capture, schema validation and a PostgreSQL receipt table. Event ID is unique; exact replay is idempotent; conflicting payload reuse returns conflict. Only event type and SHA-256 payload hash are stored; raw payload and secret are not stored or logged.
- Hardened ledger helper: each line is one-sided, non-negative safe-integer minor units; totals are compared with `BigInt`.
- Marketplace API now serializes PostgreSQL `BIGINT` price values as decimal strings. Regression fixture covers `9007199254740993`, above JavaScript's safe-integer range. Follow-up commit corrected all expected price values to strings.
- Workflow third-party actions are pinned to verified full commit SHAs. Native Android/iOS build jobs now require explicit manual `workflow_dispatch` inputs; normal backend/mobile code pushes do not start the expensive native build jobs. Standard CI jobs have bounded timeouts.

### Exact-head workflow evidence

- Run #260: `47829529193`, implementation SHA `cf790cbdd7f98e100bd6d7f17fcc82910f350967`. Four ordinary jobs (backend, PostgreSQL/Redis, Expo, Flutter) failed before runner allocation; each has `runner_id: 0`, empty runner name, zero steps and no downloadable log. Native Android and iOS jobs were correctly skipped by the new manual gates.
- Run #261: `47829668030`, follow-up SHA `aa0add5f6edc7857dae312f5d05e389ff6c2edbb`. The same four ordinary jobs failed before runner allocation; each has `runner_id: 0`, empty runner name and zero steps. Native Android and iOS jobs were correctly skipped.
- Run #261 ordinary job IDs: PostgreSQL/Redis `146664935431`; Expo `146664935805`; backend `146664935925`; Flutter `146664936163`. Skipped native job IDs: iOS `146664938248`; Android `146664938322`.
- Run #260 ordinary job IDs: Expo `146664453809`; PostgreSQL/Redis `146664454236`; Flutter `146664454416`; backend `146664454454`. Skipped native job IDs: Android `146664456502`; iOS `146664457543`.
- The earlier queued iOS job from run #259, `146653510917`, subsequently ended `cancelled`; no iOS build steps ran.
- Workflow parsing and job gating are evidenced by run creation and the two native jobs being skipped. No application build/test command ran in the four ordinary jobs. **All code and integration tests added in these commits remain NOT RUN / SOURCE UNVERIFIED.**
- Classification remains **CI RUNNER/JOB INITIALIZATION BLOCKED**. The repository connection does not expose the account's Actions included-usage or billing state, and the available job records do not expose the failure annotation text. Account usage/billing or another account/repository-level runner restriction is a high-priority diagnostic, not a confirmed root cause.

### Scope and next action

- All changes remain inside DEC-025 isolated synthetic POC. No production code, production credentials, live payment provider, customer data, paid cloud resource or deployment was changed.
- PR #4 remains draft/open/unmerged. Latest branch head at this checkpoint: `aa0add5f6edc7857dae312f5d05e389ff6c2edbb`.
- Do not report the new webhook, ledger or marketplace tests as passed. Obtain runner-backed execution or inspect the inaccessible GitHub check annotation/account Actions usage before deciding on further CI changes. Avoid repeated reruns while no runner is allocated.


## FYNX PHASE 0 | FYNX-P0-005 | Outbox poison-event and error-redaction hardening — 2026-12-07

### Implementation

- Source/test commit: `a784367039c24f05b85528de0d002101b5927a7a`.
- Changed only the DEC-025 outbox dispatcher, its PostgreSQL regression harness/schema migration, worker summary output and backend POC README.
- Automatic delivery retries are now bounded to eight attempts by default (test/configuration override is clamped to 1–20).
- At the retry limit, an event is marked with `dead_lettered_at`, its lease is cleared, and it is excluded from future automatic claims. It remains unpublished so the failed delivery is not misrepresented as delivered.
- Arbitrary handler exception text is no longer persisted. The row stores only the constant `DELIVERY_FAILED` code, avoiding accidental storage of tokens, message fragments or other sensitive details.
- The worker reports aggregate dead-letter counts. It does not log payloads or raw handler exception text.
- Added PostgreSQL integration assertions for retry-then-success, error redaction, bounded poison-event handling and exclusion of dead-lettered events. Updated the schema SQL and ready index to match the new state field.

### Verification and limitations

- The exact GitHub commit diff was inspected after commit creation. The integration test source was checked for the expected retry, redaction, dead-letter and no-reclaim assertions.
- **The PostgreSQL integration test, backend TypeScript build/Jest suite and exact-head GitHub Actions were not run for this commit.** The immediately preceding exact-head runs #260/#261 failed before runner allocation and executed zero steps; no source failure was exposed by those runs. No repeat run was requested because the runner blocker remains unresolved.
- No local PostgreSQL, Docker, Flutter or Dart runtime is available in this execution environment; a database-backed or mobile-device result cannot be substituted with a source review.
- Therefore this change is **IMPLEMENTED / DIFF-REVIEWED / TESTS-ADDED / EXECUTION-UNVERIFIED**. It is not a PostgreSQL pass and does not complete P0-005.
- Dead-letter retention, alerting, operator inspection, audited/manual redrive and replay policy remain open production-operational requirements. Automatic retry suppression alone is not an operational dead-letter management system.

### Scope

- DEC-025 synthetic fixtures only; no production code, provider credentials, cloud services, real customer data or live money movement.
- PR #4 remains draft/open/unmerged. The source commit is on `poc/phase0-technical-validation`; no merge or rebase was attempted.


## FYNX PHASE 0 | FYNX-P0-005 / TASK-09 technical data-integrity correction — 2026-12-07

### Implementation

- Source/test commit: `da295fc5ce2c0c16ab7ebf752b9fa292d475d7b7`.
- The marketplace API now rejects `price_asc` and `price_desc` when the filtered active listing set contains more than one currency. PostgreSQL minor-unit values are not comparable across currencies.
- The API keeps `newest` sorting available for mixed-currency results. Filtering down to a single currency allows numeric minor-unit sorting.
- The regression fixture now contains an NGN catalogue and a USD listing. The test covers newest sorting, both mixed-currency price-sort rejections, and a single-currency filtered success.
- No exchange rate, conversion policy, base currency or rounding rule has been invented.

### Verification and limitations

- Exact commit diff reviewed: the currency guard runs inside the existing authenticated listing transaction, uses the same active-listing/title/category filters as the actual query, and counts distinct currencies only for listings with variants. The test data and filtered result expectations were checked against the fixture inserts.
- The PostgreSQL marketplace API integration test and backend TypeScript/Jest suite have **NOT RUN** for this commit. This environment has no local PostgreSQL/psql/Docker runtime, and the previously observed GitHub runner-initialization blocker remains unresolved.
- This is **IMPLEMENTED / DIFF-REVIEWED / REGRESSION-TEST-ADDED / EXECUTION-UNVERIFIED**. It is not a PostgreSQL test pass.
- Product decisions about cross-currency presentation and conversion remain open; this guard is a safe POC boundary, not a final product sorting specification.

### Scope

- Change remains inside the DEC-025 isolated synthetic marketplace POC.
- No live currency conversion, payment, real seller data, production provider, cloud resource or production deployment was introduced.


## FYNX PHASE 0 | FYNX-P0-005 / TASK-09 BIGINT serialization correction — 2026-12-07

### Implementation

- Source fix: `163093398568120183f5c30a28908ae7c86666ba`.
- Regression-test and evidence commit: `d0046f89891945b533481b78b64d158e8f342087` (extends the existing API test to cover both search and detail projections).
- Root cause: converting `variant.priceMinor` to a string in TypeScript happened **after** PostgreSQL JSONB numeric values had been parsed by node-postgres into JavaScript `Number`. Values above `Number.MAX_SAFE_INTEGER` could therefore already be rounded.
- Both Marketplace SQL projections now cast `variant.price_minor::text` before `jsonb_build_object` encodes the result: the catalogue search response and the canonical product-detail response.
- Extended the existing TASK-09 PostgreSQL API regression to assert the exact `9007199254740993` value through both search and detail. The fixture already contains this value.

### Verification and limitations

- Exact source commit diff reviewed: both JSON projections use the SQL text cast; no uncast `priceMinor` projection remains.
- A local Node.js 22.16.0 runtime reproduction confirmed the failure mechanism: parsing a JSON numeric `9007199254740993` yields `9007199254740992`, while parsing the JSON string preserves `9007199254740993`.
- The PostgreSQL-backed Marketplace API integration test, backend TypeScript/Jest suite and exact-head CI have **NOT RUN** for this correction. The previous GitHub Actions runner-initialization blocker remains unresolved; no empty/no-step run is being treated as a test result.
- Classification: **IMPLEMENTED / DIFF-REVIEWED / REGRESSION-ASSERTION-ADDED / JSON-PARSER-SEMANTICS-REPRODUCED / POSTGRES-EXECUTION-UNVERIFIED**. This is not a PostgreSQL integration pass.

### Scope

- DEC-025 synthetic POC only. No live provider, real customer data, production service, paid resource, production deployment or merge to `main`.
- PR #4 remains draft/open/unmerged.


## FYNX PHASE 0 | FYNX-P0-005 | Concurrent synthetic webhook idempotency regressions — 2026-12-07

### Added coverage

- Test commit: `53345bff1bc60f3ba76a9a5fde118122b3385cad`.
- Extended only `experiments/poc/backend/test/payment-webhook.api.integration.spec.ts`.
- Concurrent identical delivery case: eight signed requests share one event ID and identical raw payload. Acceptance requires eight successful HTTP responses, exactly one first acceptance, seven idempotent duplicate responses and one durable receipt with the expected SHA-256 hash.
- Concurrent conflicting-replay case: two correctly signed payloads race with the same event ID but different amounts. Acceptance requires one first acceptance and one HTTP conflict; the one stored receipt must match the winning payload and must not be overwritten.
- Both cases use the existing isolated NestJS/PostgreSQL integration setup. They do not create a payment, order or ledger business effect.

### Verification status

- Source diff and fixture/SQL expectations were reviewed.
- The webhook service uses a PostgreSQL unique primary key on `event_id`, `INSERT ... ON CONFLICT DO NOTHING`, then reads the winning receipt under `FOR SHARE`; the new concurrent cases exercise the race at the HTTP/database boundary rather than only calling the service sequentially.
- The POC's latest prior runner-backed attempt for the previous code SHA was run #265 (`47845301860`) on `d0046f89891945b533481b78b64d158e8f342087`. All four standard jobs failed before runner assignment (`runner_id: 0`, zero steps); native jobs were skipped. It executed no tests.
- The new tests have **NOT RUN** locally or in CI. No PostgreSQL integration pass, backend build pass or exact-head CI pass is claimed. Run them through the existing backend Jest job once runner execution is restored.
- Current POC branch head at this append: pending this evidence commit. PR #4 remains draft/open/unmerged under DEC-025.

### Scope and safety

Synthetic events and the isolated POC database only. No real provider, customer data, production credentials, paid cloud service, live payment or production code was introduced.


## FYNX PHASE 0 | FYNX-P0-005 | Run #266 exact-head webhook regression checkpoint — 2026-12-07 16:24 UTC

- Test commit: `53345bff1bc60f3ba76a9a5fde118122b3385cad`.
- Push workflow run #266: `47867430245`; conclusion **FAILURE**.
- All four standard jobs (backend, PostgreSQL/Redis, Expo and Flutter) have `runner_id: 0`, empty runner names and zero executed steps. Android and iOS native jobs were skipped by their manual gates.
- No backend build, Jest test or PostgreSQL integration command ran. The two newly added concurrent webhook tests remain **NOT RUN**.
- Classification: **CI RUNNER/JOB INITIALIZATION BLOCKED / SOURCE UNVERIFIED**. This run is not a test failure and not a pass. The cause is not established by the available job records.
- Do not repeatedly rerun while no runner is allocated. Obtain the account/repository Actions usage and check annotation diagnosis first.


## FYNX PHASE 0 | FYNX-P0-005 | Independent static review and integration blocker — 2026-12-07 16:41 UTC

### Static review of the concurrent webhook regression batch

Reviewed the exact source/test files at POC branch head `e41ed333c8dc199df400d17eb7429180697cc553` and workflow `.github/workflows/fynx-poc-validation.yml`.

**Static findings:**
- The new test file matches the Jest `.*\.spec\.ts$` discovery pattern.
- The PostgreSQL/Redis workflow job explicitly invokes `npx jest --runInBand --runTestsByPath test/payment-webhook.api.integration.spec.ts`; the new tests are included in that exact command when the job actually runs.
- The test starts the Nest application with raw-body capture, sets the isolated POC mode and test-only HMAC secret before module initialization, and uses the ephemeral PostgreSQL service configured by the workflow.
- The service's database uniqueness path is `INSERT ... ON CONFLICT (event_id) DO NOTHING`, followed by a read of the winning receipt. The concurrent test assertions check one receipt, idempotent duplicates and preservation of the winning payload hash.
- No deterministic source-level defect was identified in the added test cases during this static pass. This is **not** equivalent to TypeScript/Jest/PostgreSQL execution and cannot be marked GREEN.

### Remaining red items

1. **Execution gate remains RED / UNVERIFIED.** Run #266 is a failure before application steps. Four ordinary jobs have runner_id 0 and zero steps; each has one check annotation, but the available repository connector did not expose the annotation text. Therefore the precise infrastructure/account cause is not established. The webhook tests have not run.
2. **PR integration gate remains RED.** PR #4 currently reports `mergeable: false`, `mergeable_state: dirty`; the technical branch is divergent from main (207 commits ahead / 17 behind in the current comparison). The branch contains cross-workstream and governance files outside this specialist's ownership. Do not rebase, resolve shared-file conflicts, or merge it unilaterally. Project Lead must coordinate the integration/rebase plan and file ownership.
3. **Phase 0 remains open.** No production readiness, legal/provider approval, mobile end-to-end acceptance or POC phase exit is implied.

### Decision

Keep this batch **IN PROGRESS / YELLOW**, not GREEN. No further rerun is requested until the Actions initialization failure is diagnosed, and no PR #4 conflict resolution is attempted without Project Lead coordination. After both gates are cleared, execute the exact PostgreSQL/Jest test command, inspect real job logs, fix any reproducible test/source failures, then repeat the exact-head workflow.
