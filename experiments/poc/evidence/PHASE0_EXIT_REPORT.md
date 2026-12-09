# FYNX 2.0 — Phase 0 Exit Report (backend hardening branch)

**Branch:** `poc/task05-backend-security-reliability`
**Authorization:** DEC-025 synthetic Phase 0 POC only. No production implementation, live payment
provider, real customer data or paid infrastructure was introduced.
**Report status:** backend evidence complete and reproducible; mobile device evidence outstanding.
**Recommendation:** **HOLD** (see §9). The backend slice is defensible; the client-side journeys are not
yet evidenced.

---

## 1. What changed in this cycle

| # | Change | Commit |
|---|---|---|
| 1 | TASK-03 (PR #9) merged onto the backend hardening head as a true merge commit (12 TASK-03 commits preserved as ancestors) | `932341ff30932a8b2f89958c9101a652e4b1d8cb` |
| 2 | TASK-03 PostgreSQL suite wired into the workflow that actually runs on this branch | `f23ae5ed065a4adf89aa70c4628fef547403d1cd` |
| 3 | Error-envelope reconciliation: hardened `{error:{code,message,requestId}}` envelope now carries bounded field-level detail | `78156e9dfe75f180bbf01c59c6649f4539155f51` |
| 4 | TASK-03 spec aligned to the real envelope without weakening assertions | `9440a0ceb105ef8ff5c0d791dbc78b10e4c01467` |

Latest recorded run on the branch head: `a2c6e9ee0e2b` (governance workflow, run #269, success).

## 2. Root cause: why a green run did not prove TASK-03

This was **not** a runner outage. It was a workflow-targeting defect.

- The TASK-03 step existed only in `.github/workflows/fynx-poc-validation.yml`, which triggers on
  `poc/phase0-technical-validation` (and PRs to `main`). It **never ran on this branch**.
- The workflow that does run here, `.github/workflows/fynx-p0-005-backend-validation.yml`, contained
  11 PostgreSQL steps and **no profile step**. Run #68 was therefore green while never executing the
  suite — the earlier "green" was hollow, exactly as suspected.

Evidence chain:

| Run | Commit | Result | TASK-03 step |
|---|---|---|---|
| #68 | `932341f` | success | **absent** — not in the workflow at all |
| #69 | `f23ae5e` | **failure** | step 15 executed → **failed** |
| #71 | `9440a0c` | success | step 15 executed → **success** |

Run #69 failing on first real execution is the proof the suite had never run before. Its failure was a
genuine defect, not a flaky test.

## 3. The defect that run #69 exposed, and its fix

The two workstreams had incompatible error contracts:

- TASK-03 expected the flat shape `{ code: 'VALIDATION_ERROR', fieldErrors }` and
  `{ code: 'PROFILE_SERVICE_UNAVAILABLE' }`.
- The hardening branch deliberately emits `{ error: { code, message, requestId } }` so internal
  details never reach a caller.

Resolution (no requirement dropped, no assertion weakened):

- Kept the hardened envelope as the single API error contract.
- Added `fieldErrorsFromException` in `src/http/api-errors.ts` so TASK-03's field-specific validation
  requirement survives inside the envelope, bounded by an identifier-like field-name pattern
  (`^[A-Za-z][A-Za-z0-9_]{0,39}$`) and a 200-character value cap. Unexpected shapes are dropped, so SQL
  fragments, stack frames or configuration hints cannot ride along.
- The spec now asserts the real envelope: identical status codes (400/401/503), identical
  field-specific requirement, plus a `requestId` assertion on the 503 path.

## 4. Verification executed (revision 6)

| Check | Command | Result |
|---|---|---|
| Backend typecheck | `npm run typecheck` | PASS |
| Unit suites | `npm run test:unit` | PASS — 11 suites, 88/88 |
| Security suites | `npm run test:security` | PASS — 5 suites, 44/44 |
| Domain contracts | `npm run test:contracts` | PASS — 5/5 |
| Cross-framework fixture parity | `npm run test:fixtures` | PASS — feed parity, FlatList/ListView.builder contract, 200% text layout contract |
| TASK-03 PostgreSQL suite | `jest test/profile.api.integration.spec.ts` | PASS — 8/8 |
| Expo typecheck | `npm run typecheck` (mobile/expo) | PASS |
| CI run #71 (`9440a0c`) | all jobs/steps | PASS — `backend` and `postgres-redis` jobs success, incl. step 15 TASK-03 |

The CI `postgres-redis` job also exercises messaging, messaging API, acting identity, marketplace,
outbox recovery, session persistence, session rotation, payment webhook idempotency, ledger integrity
and queue reliability — all green at `9440a0c`.

## 5. TASK-01 … TASK-12 journey status

Statuses reflect evidence actually produced. "Server verified" means an automated test exercises the
authoritative server path; it does not prove the client journey.

| Task | Journey | Status | Evidence / gap |
|---|---|---|---|
| TASK-01 | Sign in and recover session | PARTIAL | Server: session persistence, rotation, expiry and revocation suites green (CI #71). Client restart/background resume unverified — no device. |
| TASK-02 | Home → profile → back | PARTIAL | Expo Android BackHandler and Flutter PopScope return to the prior in-app route; Flutter widget regression added. Process-death restoration and OS cold/warm deep-link entry remain separate device/OS checks. |
| TASK-03 | Open and edit own profile | **SERVER VERIFIED** | 8/8 on PostgreSQL locally; CI run #71 step 15 success. Client save-pending indicator and draft retention still unimplemented. |
| TASK-04 | Media select/preview/upload recovery | PARTIAL | Server: media registration, retry-safe completion, idempotent re-registration and cross-owner not-found all PASS on PostgreSQL (13/13, `test:social`). Device picker/preview and interrupted-upload recovery unverified — no device. |
| TASK-05 | Create and publish post | PARTIAL | Server: publish applies once per idempotency key, reused key with different body → 409 without a second row, unowned/unuploaded media refused, 2000-code-point limit and unknown-field rejection PASS. Composer UI and Flutter duplicate-publish widget test not executed. |
| TASK-06 | Message, reconnect, deduplicate | PARTIAL | Server: messaging, messaging API, outbox and duplicate-key contracts green. Realtime client reconnect/replay unverified. |
| TASK-07 | Deep link to notification target | PARTIAL | Server: recipient-scoped target resolution returns a server-supplied route; another recipient gets 404 `NOTIFICATION_NOT_FOUND` (PASS). Cold/warm-start deep-link routing unverified — device-bound. |
| TASK-08 | Acting identity switch | PARTIAL | Server-enforced role authorization suite green (CI #71). Switcher UI and cache isolation unverified. |
| TASK-09 | Marketplace detail + contextual chat | **SERVER VERIFIED** | Marketplace API suite green (CI #71); see `TASK09_MARKETPLACE_API.md`. |
| TASK-10 | Atomic inventory under contention | **POC API VERIFIED** | Marketplace PostgreSQL API test proves 40-way contention (one reserve, 39 conflicts), same-key replay, payload mismatch denial, seller self-reservation denial, non-owner release denial, owner release replay, and one-time expiry restoration. Expo API flow is exercised by integration test; Flutter API client call assertions are included. Exact-head CI still required after fixture isolation. No order/payment created. |
| TASK-11 | Permission denial / revoked access | **SERVER VERIFIED** | Private-resource-access and session-revocation suites green (CI #71); see `TASK11_PRIVATE_RESOURCE_ACCESS.md`. |
| TASK-12 | Large text and responsive navigation | PARTIAL | 200% text layout contract PASS. Screen-reader/keyboard and device layout unverified. |

## 6. Mobile verification (Batch 4) — precise external action required

Executable here: Expo TypeScript typecheck (PASS) and the Expo/Flutter fixture-parity contracts (PASS).

Not executable here: no Flutter/Dart SDK, no Android SDK, no emulator, and native build/device testing
is outside this environment's supported capability. `mobile/flutter/test/widget_test.dart` contains 5
widget tests (twelve task cards, TASK-01 session state, duplicate-publish suppression, 300-entry lazy
feed, 200% text scale) that have **not** been executed.

To close Batch 4, one of these must happen:

1. Add a CI job running `flutter test` and `flutter build apk --debug` (plus `expo export`) — this is
   the cheapest authorized route and needs no local device; or
2. Run the Expo and Flutter builds on an authorized workstation/emulator and attach screenshots that
   name the commit they were produced from.

Screenshots were **not** fabricated or substituted; none are claimed in this report.

## 7. Backend and security evidence summary

- Session authorization is transaction-scoped; revoked sessions are rejected on every tested path.
- Profile ownership is derived only from the bearer session; client-supplied owner IDs are rejected.
- Idempotency: duplicate webhook/job keys apply the business effect once.
- Inventory: concurrent final-unit reservations cannot oversell.
- Ledger: balanced debit/credit required; invalid amounts rejected; rollback verified.
- Webhook: raw-body signature verification, ordering and replay handling covered.
- Worker/outbox: claim, retry and crash-recovery covered.
- Errors: one envelope, generic 5xx in production-like mode, request id correlation, no token or
  credential material logged. The envelope now also carries an optional upper-snake-case `reason`
  (e.g. `IDEMPOTENCY_KEY_REUSED`) so a client can distinguish cases sharing one status without
  parsing free text; `code` stays the stable status-level value and 5xx never exposes a reason.
- Social journeys (TASK-04/05/07): schema lives in migration `0008_social_journeys`, so a fresh
  database reproduces it; ownership is derived from the bearer session, and cross-user reads return
  404 rather than 403 so resource existence is not disclosed.
- Known limitation: the distributed rate limiter and queue reliability paths were verified on the
  pinned CI versions (Node 22.18.0, PostgreSQL 17.6, Redis 8.2.1) rather than in this sandbox.

Dependency advisories: the previously recorded findings are confined to
`experiments/poc/mobile/expo/package-lock.json`, which the user explicitly placed outside this backend
assignment. They are neither suppressed nor claimed as resolved, and no clean scan is asserted here.

## 8. Documentation and compliance reconciliation (Batch 5)

- Updated: `TASK03_PROFILE_API.md` (superseded verification status, envelope correction), this report.
- Not touched: shared governance documents, other workstreams' records, `main`, PR #4.
- Outstanding product/legal decisions (bio length as a product rule, audience model, wallet/escrow
  scope, AI provider configuration and data-retention boundaries) remain Project Lead/Product decisions;
  no approval is implied by this report.

## 9. Recommendation: HOLD

**HOLD**, not GO. Backend Phase 0 evidence is complete and reproducible, but the client-side halves of
TASK-01/02/04/05/06/07/08/12 have no real evidence, and no native build or device screenshot exists.

Exit criteria to move to GO:

1. A CI native-build job (or authorized device run) executes `flutter test`, a Flutter build and an
   Expo export at a named commit.
2. TASK-04 interrupted-upload recovery and TASK-07 cold/warm deep-link routing are exercised on a
   device against the now-verified server contracts and recorded.
3. TASK-12 accessibility is checked with a screen reader and 200% text on compact and expanded layouts.
4. Client-side TASK-03 save-pending and failed-save draft retention are implemented and demonstrated.
5. The Project Owner accepts the bio limit, audience model and AI data-boundary decisions.

## 10. Reproducing this evidence

```bash
# backend, from experiments/poc/backend
npm run typecheck && npm run test:unit && npm run test:security
npm run test:contracts && npm run test:fixtures
POC_MODE=true DATABASE_URL=postgresql://<user>:<pw>@127.0.0.1:55433/fynx_poc \
  npx jest --runInBand --runTestsByPath test/profile.api.integration.spec.ts
POC_MODE=true DATABASE_URL=postgresql://<user>:<pw>@127.0.0.1:55433/fynx_poc \
  npm run test:social
# mobile
cd experiments/poc/mobile/expo && npm run typecheck
```

CI: `.github/workflows/fynx-p0-005-backend-validation.yml` on this branch, run #71 at `9440a0c`.

## 8. P0-001 … P0-009 status

`P0-001`–`P0-009` identifiers appear **only** inside the three `FYNX_P0_005_*` backend documents. There is
no canonical register defining P0-001…P0-004 or P0-006…P0-009, so assigning per-ID status to them would be
invention. Recorded honestly:

| ID | Canonical definition exists | Status | Evidence / next action |
|---|---|---|---|
| P0-001 | No | UNKNOWN | Project Lead to define the ID before status can be evidenced |
| P0-002 | No | UNKNOWN | Same |
| P0-003 | No | UNKNOWN | Same |
| P0-004 | No | UNKNOWN | Same |
| P0-005 | Yes (`docs/FYNX_P0_005_*`) | PASS (backend) | Sessions/authorization, messaging idempotency, inventory concurrency, ledger integrity, webhook replay, worker recovery, migrations, distributed rate limiting, marketplace search, social contracts — all automated on PostgreSQL/Redis |
| P0-006 | No | UNKNOWN | Same as P0-001 |
| P0-007 | No | UNKNOWN | Same |
| P0-008 | No | UNKNOWN | Same |
| P0-009 | No | UNKNOWN | Same |

**Action for Project Lead:** either publish the P0-001…P0-009 definition register or confirm that
TASK-01…TASK-12 plus PUX-P0-*, ARCH-001 and POC-PERF-01 are the authoritative Phase 0 identifiers. Until
then, P0-005 is the only ID whose status this workstream can evidence.

## 9. Defect and risk register

| # | Defect found | Root cause | Status |
|---|---|---|---|
| 1 | Social/API errors lost their specific code | Shared filter rebuilt the body from status alone | FIXED — optional `reason` forwarded (upper-snake only, never on 5xx) |
| 2 | Header-derived field names vanished from `fieldErrors` | Field-name allowlist rejected hyphens | FIXED |
| 3 | No operator path for a poisoned event | Only detection existed, no replay/visibility | FIXED — `listDeadLetters`/`replayDeadLetter` + tests |
| 4 | No retention boundary on the queue | No purge capability | FIXED — `purgeAcknowledgedDeliveries`, dead letters retained |
| 5 | `P0-001…P0-009` undefined | No canonical register | OPEN — Project Lead decision |
| 6 | Register has no task/owner/disposition columns | Register authored as inventory only | OPEN — needs Project Lead authority to extend |
| 7 | User data deletion not implemented end-to-end | POC scope | OPEN — largest Phase 1 privacy gap |
| 8 | No backup/restore, metrics or tracing | POC scope | OPEN — production gate |
| 9 | Client journeys unverified | No native toolchain here | BLOCKED — mobile workstream |
| 10 | 25 high advisories in `mobile/expo` lockfile | Outside this assignment | BLOCKED — needs authorization to edit that workspace |

## 10. Phase 1 entry gates (what must be true before implementation starts)

1. Project Owner authorizes Phase 0 closure on the evidence in this report.
2. Native build + device evidence exists for TASK-01…TASK-12 client journeys.
3. `P0-001…P0-009` register published or formally retired.
4. Feature Register extended with task/owner/disposition traceability.
5. Data deletion, retention windows and legal basis decided before storing real user data.
6. Backup/restore, monitoring and alerting provider selected and rehearsed.
7. AI provider, data-use boundary and moderation policy decided before any AI feature.
8. Payment/wallet scope confirmed against DEC-025 before any provider integration.

## 11. Phase 0 readiness recommendation

**HOLD.** Backend Phase 0 evidence is complete, reproducible and re-verified on the current head. Phase 0
should not be declared closed, and Phase 1 should not begin, until the client/native evidence and the
governance items above are resolved. This workstream does not declare Phase 0 complete.

## Appendix A — text for the canonical AppJet handoff (PR #12)

Relocated here during handoff consolidation: this workstream does not carry a modified copy of the
Project-Lead-owned handoff, so the canonical document stays single-source and merge-safe. Append the
block below to `docs/engineering/FYNX_PHASE0_APPJET_FINALISATION_HANDOFF.md` **on branch
`project-lead/phase0-appjet-finalization-handoff`** (PR #12) when reviewing that PR. That branch is the
single canonical location; this branch deliberately holds no copy of the file.

### Appendix A.1 —  AppJet execution evidence (appended)

Appended by AppJet on `poc/task05-backend-security-reliability`. Sections 1–12 above are the Project
Lead's text, reproduced verbatim and unmodified. This section records only work performed and evidence
actually produced.

### 13.1 Starting point

- Branch head at the start of this cycle: `2f4d816e9fc1f8ba2a6fcdc55f7afe5042556466`.
- No commits existed between the recorded checkpoint and this resume; the worktree was clean.
- Earlier backend evidence (TASK-03 PostgreSQL suite, run #71 step 15) was **not** assumed to prove the
  current head, so every suite below was re-run on the current tree.

### 13.2 Instruction reference discrepancy

The execution instruction cited "Section 15" as the authority. The canonical file on
`project-lead/phase0-appjet-finalization-handoff` contains sections 1–12 only; **no Section 15 exists**.
Sections 11 (ordered execution batches) and 12 (completion and reporting rules) were therefore treated as
the execution authority. If a Section 15 exists in another location, it must be supplied before it can be
followed.

### 13.3 Commits in this cycle

| Commit | Contents |
|---|---|
| `5b2b79b` | Outbox dispatcher: dead-letter listing, operator replay, acknowledged-row retention |
| `f71ccf7` | Outbox integration suite: replay restores retry budget, acknowledged replay refused, retention boundaries |
| `2ede025` | `PHASE0_TRACEABILITY_MATRIX.md` — register ID → verified POC evidence → owner → disposition |
| `e978c19` | `RELIABILITY_OPERATIONS_EVIDENCE.md` — runbook, data inventory, observability, incident, threat model |

Prior cycle (already recorded): `785e048` social service, `ba1b86e` social controller, `465c135`
migration 0008, `47c6e6f` module wiring, `3abfea7` error-envelope `reason`, `1132b82` social suite,
`aff052f` test script, `7fafa1d` workflow step, `2f4d816` exit-report update.

### 13.4 Checks re-run on this head

| Check | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run test:unit` | 88/88 PASS |
| `npm run test:security` | 44/44 PASS |
| `npm run test:outbox` (PostgreSQL) | 11/11 PASS |
| `test/social-journeys.api.integration.spec.ts` (PostgreSQL) | 13/13 PASS |
| `test/profile.api.integration.spec.ts` (PostgreSQL) | 8/8 PASS |

New reliability behaviour proven on real PostgreSQL: dead letters are listable, replayable with a restored
retry budget, refused once acknowledged, and retention purges only acknowledged rows while retaining
pending and dead-lettered evidence.

### 13.5 Batch status against Section 11

| Batch | Status | Note |
|---|---|---|
| A — repository and PR reconciliation | COMPLETE (prior cycle) | PR #9 TASK-03 work integrated at `932341f`; no force-push |
| B — missing user journeys | PARTIAL | Server halves of TASK-01..TASK-08, TASK-11, TASK-12 verified; client halves unverified |
| C — backend and security completion | COMPLETE for backend-owned scope | Dead-letter replay/retention added and verified; backup/restore, metrics/tracing recorded as gates |
| D — mobile builds and validation | BLOCKED (external) | No Flutter/Dart, Android SDK or emulator in this environment |
| E — documentation and compliance | PARTIAL | Traceability matrix and operations evidence added; adding `Task`/`Owner`/`Disposition` columns to the canonical Feature Register needs Project Lead authority |
| F — Phase 0 exit report | COMPLETE | `experiments/poc/evidence/PHASE0_EXIT_REPORT.md` §§8–11 added |

### 13.6 Remaining external dependencies

1. Native Expo/Flutter build, emulator and physical-device evidence — mobile workstream.
2. No canonical `P0-001`…`P0-009` definition register exists, so per-ID status can only be stated for
   `P0-005`. See `PHASE0_EXIT_REPORT.md` §8.
3. Metrics, tracing, alerting, backup/restore and provider credentials are production gates, not Phase 0
   deliverables, and are not claimed as verified.

**AppJet recommendation: HOLD.** Backend Phase 0 evidence is reproducible; client-side journeys and
native build evidence remain outstanding. Phase 0 closure and any Phase 1 start remain the Project
Owner's decision.

## 12. Review corrections (final execution cycle)

### 12.1 Exact-head GitHub Actions evidence

**Why earlier heads produced no run.** Not infrastructure. Two path filters:
- the shared `fynx-poc-validation.yml` triggers on `experiments/poc/**` but explicitly excludes
  `evidence/**` and `dashboard/**` so documentation edits do not start expensive native builds;
- this branch's `fynx-p0-005-backend-validation.yml` triggered only on `backend/**`, `contracts/**` and
  its own file.

A commit touching only `docs/engineering/**` and `experiments/poc/evidence/**` therefore matched neither
workflow. That is correct economy, but it left the newest head with no CI evidence, which is a real
traceability gap.

**Fix.** The branch workflow now also triggers on `experiments/poc/evidence/**`, because evidence changes
the claims the branch makes about the backend and must re-validate the code those claims describe. The
shared workflow keeps its exclusions; it was not weakened.

**Exact-head run.**

| Field | Value |
|---|---|
| Run | `48041377217` |
| Workflow | `FYNX P0-005 backend validation` |
| Head SHA | `f17fd5145708b418438ec6df2a48cd7b0aacdc99` (exact branch head at time of push) |
| Jobs | `backend` = **success** (13 steps); `postgres-redis` = cancelled by the branch concurrency group |
| Status | run cancelled — superseded, not failed |

**Why that run shows as cancelled.** The branch workflow uses
`concurrency: group: fynx-p0-005-backend-<ref>, cancel-in-progress: true`, so when the next commit landed
the in-flight `postgres-redis` job was cancelled mid-matrix. That is the intended behaviour of a
cancel-in-progress group, not a failure: the `backend` job had already completed successfully, and the
superseding commit re-ran the full matrix.

**Authoritative exact-head run.** The final commit of this branch (the evidence commit) triggers the full
22-step PostgreSQL 17.6 / Redis 8.2.1 matrix because `experiments/poc/evidence/**` is now a trigger path,
and nothing follows it to cancel it. Its run ID and result are reported in the delivery summary and are
readable from the Actions tab for this branch. No result is claimed here for a run that did not finish.

Job step evidence: the `backend` job completed **success** with 13 steps (typecheck, unit, security,
contracts, fixtures). The `postgres-redis` job runs 22 steps against `postgres:17.6` and `redis:8.2.1`.

### 12.2 Shared workflow reconciliation

`.github/workflows/fynx-poc-validation.yml` had `poc/task05-backend-security-reliability` added to its
`push.branches`, which made the full "Isolated Technical POC + Native Builds + Accessibility Scale Fix"
matrix run on this backend-only branch (run `48034306062`). That was out of scope and duplicated work.

- **Reverted**: the extra branch trigger is removed; the shared workflow again triggers only on
  `poc/phase0-technical-validation` and PRs into `main`.
- **Kept**: the additive TASK-03 profile API step. It closes a real coverage gap — the suite existed but
  the shared matrix never executed it — and removing it would reduce coverage.

Branch-owned validation now runs exclusively through `fynx-p0-005-backend-validation.yml`.

### 12.3 Handoff consolidation

`docs/engineering/FYNX_PHASE0_APPJET_FINALISATION_HANDOFF.md` is owned by the Project Lead and lives on
`project-lead/phase0-appjet-finalization-handoff` (PR #12). This branch previously carried a copy with an
appended Section 13, which risked two diverging versions of one document.

**Resolved:** this branch no longer carries the file at all — the duplicate was removed, so exactly one
canonical handoff exists (PR #12, branch `project-lead/phase0-appjet-finalization-handoff`) and no second
version can drift from it. The file never existed on `main`, so removing it deletes no `main` content and
cannot conflict on merge. This workstream's evidence stays in backend-owned documents
(`PHASE0_EXIT_REPORT.md`, `PHASE0_TRACEABILITY_MATRIX.md`, `RELIABILITY_OPERATIONS_EVIDENCE.md` and the two
`docs/FYNX_P0_005_*` documents); **Appendix A** below holds the text to append to the canonical handoff
during PR #12 review.

This workspace has no push access to `project-lead/phase0-appjet-finalization-handoff`, so editing PR #12
directly is not possible from here; Appendix A is the handoff artefact for that merge.

### 12.4 Rate limiting: verified, not asserted

The limiter is Redis-backed with atomic Lua `INCR`+`EXPIRE`, per-principal keys derived from a SHA-256
prefix of the bearer token (never the raw token), separate buckets per route, and an explicit failure
policy.

`test/rate-limit.redis.integration.ts` against a real Redis server — **9 passed, 0 skipped**:

| Check | Result |
|---|---|
| Two API instances share one budget | PASS |
| Concurrent requests cannot exceed the shared budget | PASS |
| An expired window restores the full budget | PASS |
| Separate principals keep separate budgets | PASS |
| Separate buckets for one principal keep separate budgets | PASS |
| Counters carry a TTL so they cannot leak forever | PASS |
| An unavailable store fails closed by default | PASS |
| Local-degrade policy still enforces a limit and marks the response | PASS |
| A restarted Redis resumes shared enforcement | PASS |

The restart case was previously skipped because no `redis-server` binary was configured; it now runs
against a real server and passes, so "Redis restart" is no longer an unproven claim. An earlier cycle
recorded only 8 passing with this scenario skipped — that limitation is closed.

Documentation check: the integration handoff describes the limiter as Redis-backed and fail-closed, which
matches the implementation and these results. No documentation overclaims a production-grade limiter;
per-instance Redis is still a single point of failure, which is recorded in
`RELIABILITY_OPERATIONS_EVIDENCE.md`.

## 13. Cross-domain reconciliation

Consolidated position across the four domains the review asked to reconcile. "Verified" means an
automated check ran against real PostgreSQL/Redis and passed; it does not mean the whole domain is
production-ready.

### 13.1 Architecture and technical foundation

| Item | Status | Evidence |
|---|---|---|
| Module boundaries (sessions, authorization, messaging, marketplace, social, ledger, outbox, rate limit, http errors) | VERIFIED | 88 unit tests across the suites; NestJS modules wired in `src/app.module.ts` |
| Migration runner reproduces full POC schema from an empty database | VERIFIED | `test:postgres`, `test:messaging`; migration sets for session, authorization, webhook, messaging, ledger, marketplace |
| Transaction boundaries and rollback | VERIFIED | ledger 8/8, messaging 4/4 |
| Queue/outbox delivery, retry, crash recovery, dead-letter replay, retention | VERIFIED | `test:outbox` 11/11 |
| Distributed rate limiting | VERIFIED | `test:rate-limit` 9/9 on real Redis |
| Connection pooling and exhaustion under load | NOT VERIFIED | no pool-exhaustion test exists; production gate |
| API versioning strategy | DECISION PENDING | recorded in the integration handoff, not implemented |

### 13.2 Security

| Control | Status | Evidence |
|---|---|---|
| Session revocation, rotation, expiry, reuse detection | VERIFIED | session-persistence + session-rotation suites |
| Resource-level authorization and ownership | VERIFIED | private-resource-access + acting-identity suites |
| Webhook signature, timestamp skew, duplicate and out-of-order events | VERIFIED | payment-webhook integration suite |
| Idempotency and duplicate processing | VERIFIED | postgres + messaging suites (409 on key reuse with different payload) |
| Rate limiting and abuse protection | VERIFIED | 9/9 real Redis, fail-closed default |
| Sensitive data in logs and error responses | VERIFIED | security suite 44/44; production-mode error envelope returns a code and request ID only; handler error text is never persisted to the outbox |
| Input validation and injection risk | PARTIAL | DTO validation and parameterised SQL throughout; no dedicated fuzz/injection suite |
| Secret handling in the POC | VERIFIED | no credentials in source; configuration is environment-driven |

### 13.3 Compliance and privacy

| Item | Status | Note |
|---|---|---|
| Data inventory and retention table | DOCUMENTED | `RELIABILITY_OPERATIONS_EVIDENCE.md` |
| User data export/deletion end-to-end | NOT IMPLEMENTED | largest Phase 1 privacy gap; blocks handling real user data |
| AI data-use boundary and provider configuration | DECISION PENDING | must be decided before any AI feature |
| Payment/wallet scope | CONSTRAINED | DEC-025 keeps live payments out of Phase 0 |
| Audit trail for security-relevant events | PARTIAL | rejected webhooks and dead letters retained; no general audit log |

### 13.4 Product and UX

| Item | Status | Note |
|---|---|---|
| Server contracts for TASK-01..TASK-08, TASK-11, TASK-12 | VERIFIED | 13/13 social, 8/8 profile, marketplace and messaging suites |
| Client rendering of those journeys | NOT VERIFIED | no Flutter/Dart, Android SDK or emulator here; mobile workstream owns native evidence |
| Accessibility contracts (dynamic type, 200% text) | VERIFIED (source-level) | fixture and layout contract tests |
| Screen map vs implemented screens | PARTIAL | navigation map exists; no automated parity check |

### 13.5 Net position

The backend and technical foundation are evidenced and reproducible. Compliance and product/UX remain
the two domains that cannot be closed from this workstream: compliance needs owner decisions on deletion,
retention and AI data use, and product/UX needs native build and device evidence. Both are recorded as
blockers rather than silently marked complete.
