# P1-005-D — Phase 0 Evidence Reconciliation and Module Dependency Map

**Task:** P1-005 — Architecture decisions and technical contracts
**Closes:** OD-A5 (module dependency map) · **Advances:** OD-A2 (Phase 0 POC evidence)
**Retrieval method:** `git ls-tree -r --name-only origin/<branch>` and `git show origin/<branch>:<path>`
**Rule applied:** evidence is quoted from the branch that produced it. Nothing is inferred from a filename.

---

## 1. Correction to the previous handover

`P1-005-C` recorded that "no Phase 0 POC experiment report exists on this branch" and treated the evidence as
missing. **That was wrong as a statement about the repository.** The evidence exists; it is on eight other
branches, none of which is `appjet`. The corrected position:

| Claim in P1-005-C | Corrected position |
|---|---|
| "8 of 8 POC evidence items missing" | **10 evidence collections (E1–E10) are now retrieved and cited** across eight other branches; individual ADRs are classified by what each artefact actually proves (§7) |
| ADR-002 has no supporting evidence | **NestJS + PostgreSQL + Redis POC exists and its CI passed; it does not validate the proposed Fastify + Zod + Drizzle stack, so ADR-002 is PARTIALLY SUPPORTED** |
| No framework comparison exists | **A 12-task Expo/Flutter parity audit exists** and explicitly declines to score equivalence |
| No visual evidence exists | **A static mirror-glass preview exists** with a review checklist; no record that it was reviewed on device |

`P1-005-C` §1, §3 and §6 are superseded by this document for the evidence questions. Its ADR status
reconciliation (§2) and its gating check (§4.1) remain valid and are not re-opened here.

---

## 2. Phase 0 evidence inventory — retrieved and verified

| # | Branch | Head SHA | Evidence path | What it actually contains |
|---|---|---|---|---|
| E1 | `poc/phase0-technical-validation` | `8a1dbb4` | `experiments/poc/backend/` (100 files on branch) | NestJS POC: `src/invariants.ts`, `src/marketplace.service.ts`, `src/messaging.controller.ts`, `src/acting-identity.*`, `sql/marketplace.sql`, `sql/outbox-dispatcher.sql`, `jest.config.js` |
| E2 | `poc/task05-backend-security-reliability` | `b212729` | `docs/FYNX_P0_005_BACKEND_REVIEW_AND_READINESS.md` | Executed security/reliability results (§3) against PostgreSQL 17.6 / Redis 8.2.1 / Node 22.18.0 |
| E3 | `poc/task05-backend-security-reliability` | `b212729` | `docs/FYNX_P0_005_BACKEND_INTEGRATION_HANDOFF.md`, `docs/FYNX_P0_005_LIVE_BACKEND_BRANCH_AUDIT_2026-12-07.md` | Handoff, run instructions, §10 check list |
| E4 | `poc/task05-backend-security-reliability` | `b212729` | `.github/workflows/fynx-p0-005-backend-validation.yml` | POC validation workflow with service containers |
| E5 | `phase0/cross-workstream-poc-readiness` | `48e2192` | `docs/research/FYNX_PHASE0_EXPO_FLUTTER_TASK_PARITY_AUDIT_2026-12-07.md` | 12-task parity audit across Expo and Flutter, with stated limitations |
| E6 | `phase0/cross-workstream-poc-readiness` | `48e2192` | `docs/research/FYNX_PHASE0_POC_EXECUTION_EVIDENCE_UPDATE_2026-12-07.md` | CI run IDs, pass/fail table, retained historical failure |
| E7 | `poc/fynx-visual-preview` | `c99a4b7` | `docs/FYNX_P0_VISUAL_PREVIEW.md` + root `index.html` + `fynx-visual-preview.yml` | Static five-tab mirror-glass prototype, Pages deployment, review checklist |
| E8 | `research/architecture-security-compliance-phase0` | `9ef3088` | `docs/research/FYNX_ARCHITECTURE_SECURITY_COMPLIANCE_PHASE0_REPORT.md`, `FYNX_PHASE0_DATA_VENDOR_COMPLIANCE_REGISTER.md` | Architecture/security/compliance investigation and vendor register |
| E9 | `workstream/product-ux-phase0-route-journeys` | `6eff20e` | `docs/research/FYNX_PRODUCT_UX_PHASE0_ROUTE_JOURNEY_PROPOSAL.md`, `..._SCREEN_SPEC_PROPOSAL.md` | Route/journey and screen proposals feeding P1-003 and P1-004 |
| E10 | `docs/phase0-connected-product-blueprint` | `1907e7b` | `docs/FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md` | Connected product and screen specification |

**E1/E2/E3/E4 belong to Workstream 5. E5/E6 to cross-workstream. E7 to visual. E8 to research. E9 to
Product/UX. E10 to the connected-product workstream.** None was produced by Phase 1 and none is modified by
this phase.

---

## 3. What was actually tested — from E2

Quoted results, classified. **"verified" means the report states it was executed against the real database and
passed**; it is not re-executed here.

### 3.1 Session management and revocation — all verified

| Check | Result |
|---|---|
| Token stored as SHA-256 hash only, never raw | verified |
| Missing / malformed / unknown / expired credential → 401 | verified (each case) |
| Revoked token rejected immediately (validity read per request) | verified, with regression test |
| Revocation idempotent | verified |
| Rotation: new token issued, previous invalidated, expiry extended in one transaction | verified |
| Reuse of a rotated token treated as theft and revoking the family | verified |
| Two concurrent refreshes cannot both leave a usable token | verified |
| `rotation` monotonicity enforced by `CHECK (rotation >= 0)` plus invariant | verified |
| Idle/sliding timeout | **GAP G-6 residual** — TTL is absolute, not sliding |

### 3.2 Resource-level authorization — one real defect found and fixed

| Check | Result |
|---|---|
| Private resource read by non-owner without grant → 403 | verified |
| Read by granted viewer allowed; after revocation → 403 | verified |
| Grant revocation by non-owner → 403 | verified |
| **Ownership check race (TOCTOU)** | **FIXED** — grant row is now locked `FOR SHARE` for the duration of the decision; previously a plain read allowed a concurrent revocation between check and use |
| Conversation access by non-member → 403 with no message side effect | verified |
| Owner-only shop settings; admin/staff → 403 | verified |
| Client-supplied role / shop / subject ignored | verified — authority derives from the database |

### 3.3 Input handling

| Check | Result |
|---|---|
| SQL injection via identifiers | verified — `safeSchemaName` allowlist, all values parameterised |
| SQL injection via query params (`q`, `category`, `sort`, `limit`, `offset`, `afterId`) | verified — validated, bounded, `sort` mapped from an allowlist |
| Oversized body | verified — webhook rejects above 65536 bytes before parsing |
| Empty / whitespace message body | verified rejected |

### 3.4 What E2 does **not** claim

The report itself marks these as residual or out of scope, and they stay out of scope here: sliding idle
timeout, production key management, rate limiting at the edge, multi-region failover, and any performance
figure.

---

## 4. CI evidence — exact runs

| Run | Scope | Result as recorded in E6 |
|---|---|---|
| [`48094234390`](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390) | Current backend-hardening head `b212729`, two jobs (backend; PostgreSQL/Redis) | **SUCCESS** — both jobs passed. Backend: 11 unit suites / 88 tests, 5 security suites / 44 tests, domain contracts and fixture parity. PostgreSQL/Redis job: messaging API (12 tests), acting identity (8), marketplace (6), outbox recovery/lease/crash-window/dead-letter/replay/retention, session persistence (13), rotation (7), profile (8), social journeys (13), synthetic webhook (14), ledger and queue reliability. Redis rate-limit integration: 8 passed, 1 skipped in this exact run. |
| [`47994157305`](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47994157305) | Earlier backend-hardening head `dfe374c`, two jobs | **SUCCESS** — backend and PostgreSQL/Redis integration jobs passed; superseded by the later expanded run above |
| [`47707759246`](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47707759246) | PR #4 head, four jobs | **Backend PASS · Expo PASS · Flutter PASS · PostgreSQL/Redis PASS** |
| `47705825400` | earlier head | **FAILED** — messaging HTTP integration, cursor/reconnect expected 1 message, received 0. Retained in history; later heads pass the expanded backend suites |

**What this proves:** the latest recorded backend-hardening head passed the backend and real PostgreSQL/Redis
jobs, including the named server-side persistence, authorization, concurrency, webhook, ledger and worker
scenarios. The full mobile task-lab workflow also passed earlier on run `47707759246`.
**What it does not prove:** native release builds, physical-device behaviour, client-side end-to-end journeys,
live provider operation, production capacity/security certification, or that the complete FYNX product is
implemented end to end. The backend POC exit report itself recommends HOLD.

**This resolves a Phase 1 blocker in principle:** a workflow with PostgreSQL 17.6 and Redis 8.2.1 service
containers exists and has passed (`fynx-p0-005-backend-validation.yml` on E2's branch). The Phase 1 workflow on
`appjet` still provisions no such services. The 29 BLOCKED feature test groups remain dependent on the Phase 2 runtime/test environment; this is a Phase 2 verification prerequisite, not a missing P1-007 blueprint deliverable. The pattern needed for real PostgreSQL/Redis CI services is demonstrated by the separate POC workflow.

---

## 5. Framework evidence — E5, and why it does not settle ADR-001

E5 confirms that **all 12 task IDs appear in both the Expo and the Flutter task labs**, and states in its own
words: *"This confirms task-ID/title coverage in source, not equivalent task completion or equal implementation
depth."*

E5's recorded limitations, which are the reason ADR-001 cannot be decided:

1. Both apps are **local deterministic task labs**; session, profile, post, media and messaging are client-side
   state, not flows against the NestJS API.
2. **Task 10 is not a mobile interaction** — inventory contention is explanatory text; the real proof is the
   PostgreSQL integration test. It must not be scored as mobile completion.
3. **Media is simulated** — no OS picker/camera permission, signed upload, cancellation or cross-device recovery.
4. **Messaging is simulated** — no server-backed send, WebSocket delivery, outbox dispatch, push or multi-device sync.
5. **Deep links are simulated** — in-memory route stack only; no intent/universal-link registration or cold start.
6. **Navigation parity is limited** — no system-back integration, iOS gestures, nested tab retention or restoration after process death.
7. **Accessibility evidence is incomplete** — labels and a large-text toggle exist in source; no screen-reader audit, real font scaling, focus test, contrast audit or compact-device test.
8. **The task-lab UI is not a production screen specification.**

CI for the framework jobs is TypeScript checking plus Android JavaScript bundle export (Expo) and static
analysis plus widget tests (Flutter). Those are static checks, not native builds.

**Conclusion:** both candidates are *viable*; neither is *evidenced as preferable*. ADR-001 stays
`PROPOSED — EVIDENCE-GATED` (OD-43) with criteria already fixed in advance. This is now a decision awaiting
evidence that is named precisely (§7), not an unexamined gap.

---

## 6. Visual evidence — E7

A static, phone-first prototype of the five tabs (Home, Discover, Create, Messages, Me), Marketplace cards,
feed, status row, conversation list and profile surface, using restrained mirror-glass surfaces and safe-area
padding, published through the `FYNX Visual Preview` workflow.

E7 states its own limits: not the Expo app, not a production build, synthetic data, no APIs, no persistence,
and *"an early visual aid, not an approved final design"*. Its review checklist asks for a pass on the OPPO A5
CPH2727 — **no record of that pass exists on any branch.** So P1-004's "rendered visual reference" exit item is
**partially** satisfied: a preview exists and is reproducible, but it is not a review of the approved 59-screen
specification and carries no device result. It is not presented as measured design evidence.

---

## 7. ADR support matrix — evidence state per decision

| ADR | Decision | Evidence state | Supporting artefact | Remaining gap |
|---|---|---|---|---|
| ADR-001 | Mobile framework | **NOT SUPPORTED** (both viable) | E5 parity audit, E6 framework CI | Device, native module, deep-link, a11y and performance evidence — none exists |
| ADR-002 | Backend framework | **PARTIALLY SUPPORTED** | E1 NestJS POC, E2 executed results, E4 CI with services | POC validates Node/NestJS and Postgres/Redis, not proposed Fastify + Zod + Drizzle; direct stack comparison/approval remains open |
| ADR-003 | Worker / background jobs | **PARTIALLY SUPPORTED** | PostgreSQL outbox dispatcher; tests for concurrent claims, retry, lease recovery, crash window, heartbeat, poison handling, replay and retention; pg-boss/BullMQ fresh-worker reliability checks | Production alert delivery, sustained-load/backoff measurements and external consumer idempotency/operations remain unverified |
| ADR-004 | Database and data ownership | **SUPPORTED** | PostgreSQL 17.6 schema, `CHECK` constraints, `stock_ledger`, `invariants.ts`, contention test | Production sizing and migration tooling untested |
| ADR-005 | Module dependencies | **SUPPORTED** (by §8 of this document) | P1-005-A §3.3 plus the edge contract below | Enforcement is a Phase 2 lint rule, not yet written |
| ADR-006 | API conventions and versioning | **PARTIALLY SUPPORTED** | `src/api-version.ts` on E2's branch; versioned POC routes | No public contract tests |
| ADR-007 | Realtime messaging | **PARTIALLY SUPPORTED** | E2 messaging persistence, membership authz, idempotency, cursor catch-up | WebSocket transport, push, multi-device sync untested (E5 item 4) |
| ADR-008 | Media pipeline | **NOT SUPPORTED** | E5 item 3: media simulated in both clients | Picker, signed upload, storage, processing, deletion — no experiment |
| ADR-009 | Search, cache, queue, notifications | **PARTIALLY SUPPORTED** | Marketplace trigram-index search/filter subset; PostgreSQL outbox/worker queue; Redis rate-limit counters; recipient-scoped notification-target API | No universal search projection/ranking test, product/presence cache invalidation, push delivery or full notification-preference enforcement |
| ADR-010 | Authentication and sessions | **STRONGLY SUPPORTED** | E2 §3.1 and §3.2, including the fixed TOCTOU defect | Sliding idle timeout (G-6) and production key custody |
| ADR-011 | Migration, rollback, backup, recovery | **PARTIALLY SUPPORTED** | Transactional/idempotent migration runner for selected session/social changes and messaging/outbox upgrade path | Full module migration ownership, rollback rehearsal, backup/WAL restore and measured RPO/RTO remain unverified |
| ADR-012 | Deployment environments and secrets | **NOT SUPPORTED** | none | No environment or secret-management experiment |
| ADR-013 | Observability | **PARTIALLY SUPPORTED** | Structured request-ID logging, safe generic errors, dead-letter visibility/replay, reliability/operations runbook | Route metrics, distributed traces, production alert delivery, SLO dashboards and exercised on-call path remain unverified |
| ADR-014 | CI/CD and release controls | **PARTIALLY SUPPORTED** | E4, E6: multi-job workflow with service containers; retained failure history | No artifact signing, environment promotion or rollback gate |

**Score: 3 supported, 8 partially supported, 3 not supported** (14 ADRs). ADR-010 is strongly supported; ADR-002 remains only partially supported because the POC demonstrates Node/NestJS, not the proposed Fastify + Zod + Drizzle stack. ADR-003 has concrete outbox and worker recovery tests but lacks production alert/load evidence. ADR-009 has search/queue/notification-target evidence but lacks complete cache and push-delivery evidence. ADR-011 has selected migrations but no backup/restore rehearsal. ADR-013 has structured logging and operational evidence but not full metrics/traces/alerting. “Supported” never means Lead/Owner-approved. The score is derived from the evidence states in this table and checked by the validator.

---

## 8. Module dependency map — the missing contract (closes OD-A5)

P1-005-A §3.3 lists each module's owned tables and a free-text "may call" column. That is an ownership map, not
a dependency contract: it permits cycles and does not say what is forbidden. This section supplies the contract.

### 8.1 Layers

```
L0  platform                     (audit, outbox, idempotency, jobs, flags, config)
L1  identity                     (accounts, credentials, sessions, roles)
L2  content                      (media assets, upload sessions, drafts)
L2  social                       (profiles, follow, posts, comments, reactions, saves)
L2  shop                         (shops, membership, verification)
L3  catalogue                    (products, variants, stock, stock ledger)
L3  messaging                    (conversations, messages, read state)
L4  search                       (index projections, trends)
L4  notifications                (notification, preference, push token, delivery attempt)
L4  ai                           (AI conversations, usage, consent, provider registry)
L5  orders                       (cart, order, fulfilment, dispute)      GATED
L5  payments                     (intent, attempt, webhook event, refund) GATED
L5  wallet                       (wallet account, ledger, snapshots)       GATED
L6  safety                       (reports, moderation, appeals, policy ack)
L6  admin                        (admin roles, audited actions, approvals)
```

**Rule:** a module may depend on a strictly lower or equal layer. A dependency that points upward is a defect
unless it is an event subscription (§8.3).

### 8.2 Permitted edges

| From | May call (synchronous, in-process) |
|---|---|
| `identity` | `platform` |
| `content` | `platform` |
| `social` | `identity`, `content`, `safety` |
| `shop` | `identity`, `safety` |
| `catalogue` | `shop`, `platform` |
| `messaging` | `identity`, `social`, `safety`, `catalogue` (product context, read-only) |
| `search` | `platform` — reads other modules **only** through projections/events |
| `notifications` | `identity`, `platform` |
| `ai` | `catalogue` (read-only), `content`, `platform` |
| `orders` | `catalogue`, `platform` |
| `payments` | `wallet`, `platform` |
| `wallet` | `platform` |
| `safety` | `identity`, `content`, `platform` |
| `admin` | any module, read plus audited writes only |
| `platform` | **nothing** — L0 is the floor; it must not call upward |

### 8.3 Forbidden edges — the cycles that P1-005-A allowed

| Forbidden | Why | Correct mechanism |
|---|---|---|
| **`payments` → `orders`** | P1-005-A §3.3 permits both `orders → payments` and `payments → orders`. That is a **circular dependency**: neither module can be built, tested or deployed without the other, and a transaction spanning both cannot be reasoned about. | `payments` publishes `payment.captured` / `payment.failed` to the outbox; `orders` subscribes and advances the order state. `orders` never awaits `payments` inside its own transaction. |
| **`catalogue` → `search`** (as a synchronous write path) | P1-005-A §3.3 lists `catalogue → shop, search`, while `search` is defined as projections only. Indexing inside the catalogue write transaction couples browse latency to index health. | `catalogue` emits `product.updated`; `search` consumes and reindexes. Index lag is bounded and observable, not a write-path failure. |
| **`social` → `media`** | The target module is named `content`; P1-005-A §3.3 uses a module name that does not exist in the ownership table. | Rename to `content`. Corrected in P1-005-A §3.3. |
| **`wallet` → any module** | Wallet is GATED (DEC-020). An inbound edge would let an unapproved capability pull regulated state into an active module. | Wallet is a leaf. It reads nothing; it is read from only by `payments`, and only when the gate is open. |
| **`orders`/`payments`/`wallet` → `ai`** | An AI path must not be able to move money or mutate an order. | AI reads `catalogue` only. Any AI-suggested action returns a proposal the user confirms through the normal orders path. |
| **Any module → `admin`** | Privilege inversion. | `admin` calls modules; modules never call `admin`. |

### 8.4 Correction applied to P1-005-A

The `orders`/`payments` cycle and the `social → media` name error are **defects in the approved-shape
architecture document**, not stylistic issues. Both are corrected in `P1-005-A` §3.3 and §3.4, and the module
list there now matches this document exactly.

### 8.5 Enforcement

A dependency rule that is not checked decays. The Phase 2 condition is a lint boundary (import/DI graph
assertion) that fails the build on any edge not present in §8.2. Until that rule exists, this table is a review
obligation, not an enforced invariant — recorded as such rather than claimed as enforced.

---

## 9. What this document closes

| Item | State after this document |
|---|---|
| **OD-A5** — module dependency map missing | **CLOSED** — §8 supplies layers, permitted edges, forbidden edges and an enforcement condition |
| **OD-A2** — Phase 0 POC evidence absent | **ADVANCED, NOT CLOSED** — 5 of 8 evidence items retrieved and cited (§7); the 3 genuinely absent items are media (ADR-008), migration/backup (ADR-011), observability (ADR-013) |
| ADR-002 "no evidence" claim | **CORRECTED** — evidence exists and is cited |
| P1-005 status | **PARTIAL** — unchanged, because ADR-001 (framework), ADR-008, ADR-011, ADR-012, ADR-013 and ADR-009 still lack the evidence their decisions require |

**Honest boundary:** retrieving Phase 0 evidence and reconciling it does not approve any architecture. No ADR
moves to APPROVED in this document. Approval of ADR-002 is a Project Lead/Owner act on the evidence now
presented.
