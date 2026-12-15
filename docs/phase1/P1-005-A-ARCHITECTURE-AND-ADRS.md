# FYNX 2.0 — P1-005-A Architecture Decisions and ADRs

**Task:** FYNX-P1-005 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** PARTIAL — Owner-approved Phase 2 starting baseline is recorded by DEC-041/DEC-043; media, migration/recovery, secrets, observability, search/push and operational evidence gates remain open.
**Accountable for acceptance:** Project Lead · **Final authority:** Project Owner
**Companions:** `P1-005-B-DATA-AND-API-CONTRACTS.md` (ERD, data dictionary, API catalogue, event schemas),
`P1-002-*` (feature behaviour), `P1-003-ROUTE-REGISTRY.md` (routes), `P1-004-A-DESIGN-SYSTEM.md` (client surfaces)


> **Current-status instruction (2026-12-12):** This is a Phase 1-era evidence and ADR history document. Any proposal-only or “Phase 2 not authorized” wording in its dated body is superseded by Owner DEC-041 (Expo/RN/TS), DEC-043 (NestJS 11.1.6 with Express and PostgreSQL baseline), DEC-044 (Phase 2 authorization) and DEC-045 (reuse-first infrastructure). The POC itself did not approve production ADRs; the later Owner decisions did approve the starting baseline. Read the current execution status and remaining evidence gates in `docs/FYNX_ARCHITECTURE_DECISIONS.md` and `docs/phase2/FYNX_PHASE0_PHASE1_CARRY_FORWARD_MATRIX.md`.

---

## 1. Purpose and how to read this

This document converts the blueprint into **engineering commitments**: which framework, which backend
boundaries, which database, which delivery mechanics, and — just as important — **which decisions are not yet
entitled to be made** because the evidence does not exist.

Every decision below carries a status:

| Status | Meaning |
|---|---|
| **PROPOSED** | Recommended, argued, but the Project Lead has not accepted it. Phase 2 must not build on it as settled. |
| **PROPOSED — EVIDENCE-GATED** | Recommended, but an experiment must run first. If the experiment fails, the fallback in the ADR applies. |
| **CONSTRAINED** | The decision is forced by an earlier owner decision (five tabs, marketplace inside Discover, gated money). Not open for re-litigation. The gated-money boundary is **DEC-020**; every module marked GATED in §3 is gated by that decision, not by implementation preference, and may not be enabled by any later ADR. |
| **OWNER DECISION REQUIRED** | A commercial or risk choice no engineer may make. Recorded as an OD. |

An ADR is not approval. Writing "PROPOSED" and then implementing it in Phase 2 without the Project Lead's
acceptance would repeat the failure mode this phase exists to prevent.

---

## 2. Evidence audit — what Phase 0 actually produced

The assignment requires the architecture recommendation to rest on the **actual Phase 0 evidence**. The
initial `appjet` inspection was an incomplete branch snapshot; later retrieval consolidated ten evidence
collections (E1–E10) across eight other branches. This section preserves that history while using the
subsequent test runs and limitations recorded in P1-005-D as the current evidence baseline.

### 2.1 What exists

| Item inspected | Branch | SHA | What it actually is |
|---|---|---|---|
| `server.mjs` (407 lines) | `poc/phase0-technical-validation` | `8a1dbb49` | A **static documentation web server**: a hand-written Markdown-to-HTML renderer, MIME map, path resolution. It serves the governance documents over HTTP. It contains no authentication, no database, no session store, no queue, no ledger, no webhook handler. |
| `.github/workflows/fynx-foundation.yml` | `poc/phase0-technical-validation` | `8a1dbb49` | A **governance-document validator**. It checks that 14 named documents exist, are non-empty, start with a heading, that every Feature Register ID appears in the roadmap and phase audit, and that exactly one phase is marked active. It runs `python3` on the checkout. |
| `Dockerfile` | `poc/phase0-technical-validation` | `8a1dbb49` | Container packaging for the document server. |
| `docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md` | `poc/phase0-technical-validation` | `8a1dbb49` | The authorisation record for the POC scope. |
| `docs/FYNX_ARCHITECTURE_DECISIONS.md` | `appjet` | `6172250` | Architectural **intent** statements. No measurements. |

### 2.2 What was reported absent, and where it was later found

The following were reported as absent when this audit was written. Each statement was true of **`appjet` and the
branches inspected at that time**, but several were **not** true of the repository as a whole: `P1-005-D` now
indexes ten evidence collections (E1–E10) retrieved across eight other branches. Each finding is preserved
below with its corrected position, because deleting it would hide the error that made `OD-A2` necessary.

1. **No PostgreSQL or Redis service containers in the Phase 1 CI workflow.** True: `.github/workflows/fynx-foundation.yml`
   has a single `foundation-integrity` job on `ubuntu-latest` with no `services:` block. **Corrected:** a
   *different* workflow, `fynx-p0-005-backend-validation.yml` on `poc/task05-backend-security-reliability`, does
   provision PostgreSQL 17.6 and Redis 8.2.1 and has passed (`P1-005-D` §4). The Phase 1 workflow still does not,
   which is why `OD-57` stays open.
2. **No backend implementation of the six assigned POC areas on `appjet`.** True of this branch: `server.mjs` is
   a document server. **Corrected:** the NestJS POC implementing them exists at `experiments/poc/backend/` on
   `poc/phase0-technical-validation`, and its executed results are recorded in
   `docs/FYNX_P0_005_BACKEND_REVIEW_AND_READINESS.md` on `poc/task05-backend-security-reliability`
   (`P1-005-D` §2–§3), including one real defect found and fixed.
3. **No test suite on `appjet` beyond the governance validator.** True of this branch. **Corrected:** the POC
   carries Jest suites and a CI workflow that runs them against real PostgreSQL and Redis, with one retained
   historical failure (`P1-005-D` §4).
4. **No Expo or Flutter application on `appjet`.** True of this branch. **Corrected:** both task labs exist on
   `phase0/cross-workstream-poc-readiness` together with a 12-task parity audit that explicitly declines to score
   equivalence (`P1-005-D` §5).
5. **No performance, memory or cold-start measurements for either candidate framework.** **Still true on every
   branch inspected.** This is the item that keeps ADR-001 unselected.

### 2.3 Consequence for this task

I will not fabricate POC results, and I will not present an unevidenced preference as a measured conclusion.
Accordingly:

- **ADR-001 (mobile framework)** is `PROPOSED — EVIDENCE-GATED` with a **required experiment** and a stated
  fallback. `P1-005-D` §5 narrows the gap to measurement only: both candidates are viable, neither is preferable
  on the evidence available.
- **ADR-002 (backend framework)** remains `PROPOSED — EVIDENCE-GATED`. E1/E2/E4 prove that a Node/NestJS backend POC and PostgreSQL/Redis test environment ran; they do **not** validate this ADR's proposed Fastify + Zod + Drizzle stack or establish that it is preferable to NestJS. A direct comparison or explicit Lead/Owner decision is still required.
- POC evidence already executed is cited in `P1-005-D`; only the unproven areas remain Phase 2 entry gates. Do not repeat completed POC work as though it were absent, and do not promote the proposal to an approved stack.
- **OD-43 is answered and superseded by `P1-005-D`.** The evidence was not missing from the repository; it was on
  eight other branches. `P1-005-D` §2–§7 now cites the expanded E1–E10 inventory and the later backend run
  `48094234390`. What remains incomplete is specific: no usable media upload/processing/deletion pipeline
  (ADR-008); no complete universal-search, product-cache/presence or push-delivery path (ADR-009); no complete
  migration coverage or backup/restore rehearsal (ADR-011); no environment/secret-management experiment
  (ADR-012); and no complete metrics/traces/alerting system (ADR-013). Selected search, queue, migration and
  structured-logging evidence exists and is classified PARTIALLY SUPPORTED where appropriate. OD-A2 is
  **ADVANCED, NOT CLOSED**, together with the framework performance/device measurement above.

**This is not a blocking objection to Phase 1.** The blueprint work does not depend on POC numbers. It is a
blocking objection to *citing* them, which is why every downstream statement is worded as a proposal with a
stated trigger.

---

## 3. Architecture overview

### 3.1 Shape

FYNX is a **modular monolith with a separate worker process and a managed Postgres database**. Not microservices.

```
┌─────────────────────────── Mobile client (Expo / React Native) ───────────────────────────┐
│  five-tab shell (P1-003)  ·  offline cache  ·  draft store  ·  upload queue  ·  AI consent │
└───────────────┬────────────────────────────────────────────────────────────┬─────────────┘
                │ HTTPS / JSON + cursor pagination                          │ WSS (realtime)
                ▼                                                          ▼
┌──────────────────────────── API process (single deployable) ───────────────────────────────┐
│  edge: TLS · rate limit · request id · authn · idempotency · audit intent                  │
│  modules (own their tables, no cross-module writes):                                       │
│   identity · social · content · messaging · catalogue · shop · orders* · wallet*           │
│   payments* · ai · search · notifications · safety · admin · platform                      │
│  (* = gate-disabled in R1; present, migrated, unreachable)                                 │
└──────┬──────────────────┬──────────────────┬──────────────────┬───────────────────────────┘
       │                  │                  │                  │
       ▼                  ▼                  ▼                  ▼
  PostgreSQL 17      Redis (cache,      object storage     outbox table
  + extensions       queue, locks)      + CDN (media)      (transactional)
       │                  │                                     │
       │                  └──────────► worker process ◄─────────┘
       │                               (outbox dispatch, media
       │                                transcode, notifications,
       ▼                                retention, AI moderation)
   read replica (Phase 3, not R1)
```

### 3.2 Why a modular monolith

| Consideration | Monolith | Microservices |
|---|---|---|
| Team size | One to three engineers today | Would require platform staff |
| Transactional integrity | Inventory + ledger + outbox in one ACID transaction | Distributed saga needed on day one |
| Operational cost | One deployable, one log stream | N deployables, service mesh, tracing |
| Migration cost | Table ownership inside one schema set | Cross-service contracts frozen early |
| Failure surface | Process-level | Network-partition-level |

Marketplace correctness depends on **single-transaction** guarantees between stock decrement, order state and
ledger entry (see P1-002-C §MKT-009 and P1-002-E). Splitting that across services in R1 would manufacture the
exact consistency problem the product cannot afford. Module boundaries are therefore enforced **in code and in
review**, not by network hops: each module owns its tables, exposes an internal service interface, and may not
read another module's tables directly.

### 3.3 Module ownership map

| Module | Owns (tables) | May call | R1 state |
|---|---|---|---|
| `identity` | `account`, `credential`, `session`, `refresh_token`, `identity_link`, `verification`, `role_grant`, `account_deletion` | `platform` (audit, notifications) | ACTIVE |
| `social` | `profile`, `follow`, `block`, `mute`, `post`, `comment`, `reaction`, `save`, `share` | `identity`, `content`, `safety` | ACTIVE |
| `content` | `media_asset`, `upload_session`, `draft`, `draft_media` | `platform` | ACTIVE |
| `messaging` | `conversation`, `conversation_member`, `message`, `message_attachment`, `read_state`, `message_request` | `identity`, `social`, `safety`, `catalogue` (product context) | ACTIVE (1:1 + product context) |
| `catalogue` | `product`, `variant`, `category`, `product_media`, `product_spec`, `stock_level`, `stock_ledger` | `shop`, `platform` | ACTIVE (browse/detail only) |
| `shop` | `shop`, `shop_member`, `shop_verification`, `seller_profile` | `identity`, `safety` | ACTIVE (apply + verify) |
| `orders` | `cart`, `order`, `order_line`, `order_event`, `fulfilment`, `dispute` | `catalogue`, `platform` | **GATED** |
| `wallet` | `wallet_account`, `ledger_entry`, `ledger_transaction`, `balance_snapshot` | `platform` (audit/outbox only) | **GATED** (balance reads only, always zero) |
| `payments` | `payment_intent`, `payment_attempt`, `webhook_event`, `refund` | `wallet`, `platform` | **GATED** |
| `ai` | `ai_conversation`, `ai_message`, `ai_usage`, `ai_consent`, `provider_registry` | `catalogue` (read-only), `content`, `platform` | ACTIVE (text assist only) |
| `search` | `search_index_*`, `trend_snapshot` | `platform` — reads other modules only via projections/events | ACTIVE (products, people, posts) |
| `notifications` | `notification`, `notification_preference`, `push_token`, `delivery_attempt` | `identity`, `platform` | ACTIVE |
| `safety` | `report`, `moderation_case`, `moderation_action`, `appeal`, `policy_ack` | `identity`, `content`, `platform` | ACTIVE |
| `admin` | `admin_role`, `admin_action`, `approval_request` | everything, read + audited writes | ACTIVE (minimal) |
| `platform` | `audit_log`, `outbox`, `idempotency_key`, `feature_flag`, `job`, `job_attempt`, `config` | — | ACTIVE |

### 3.4 Forbidden edges (cycle corrections)

A "may call" column that permits mutual edges does not define a dependency contract. The following edges were
previously implied by §3.3 and are **forbidden**. Full layering and rationale: `P1-005-D` §8.

| Forbidden edge | Why it is a defect | Correct mechanism |
|---|---|---|
| `payments` → `orders` | §3.3 previously permitted `orders → payments` **and** `payments → orders`. That is a circular dependency: neither module is buildable or testable alone, and no transaction spanning both can be reasoned about. | `payments` publishes `payment.captured` / `payment.failed` via the outbox; `orders` subscribes and advances state. `orders` never awaits `payments` inside its own transaction. |
| `catalogue` → `search` (synchronous write path) | Couples product-write latency to index health, while `search` is defined as projections only. | `catalogue` emits `product.updated`; `search` consumes. Index lag is bounded and observable, not a write failure. |
| `social` → `media` | Named a module that does not exist in the ownership table. | Corrected to `content`. |
| `wallet` → any business module (L1–L6) | An inbound edge would let an unapproved capability pull regulated state into an active module. Wallet is GATED (DEC-020). | Wallet is a leaf for business logic: it calls only `platform` (audit/outbox) and is read only by `payments`, and only when the gate is open. |
| any module → `admin` | Privilege inversion: a product code path could invoke privileged actions. | `admin` calls modules; modules never call `admin`. Admin actions are requested through the audited admin surface, never from a feature module. |
| `orders` / `payments` / `wallet` → `ai` | An AI path must never move money or mutate an order. | `ai` reads `catalogue` only; any AI-suggested action is a proposal the user confirms through the normal orders path. |

**Enforcement is not yet automated.** Until a Phase 2 lint boundary asserts this table, it is a review
obligation, not an enforced invariant.

**The one rule that prevents this map from decaying:** a module never issues `SELECT`/`UPDATE` against another
module's tables. Cross-module reads go through that module's service function or a published projection.
Enforcement is a lint rule in Phase 2 (see ADR-005), not a hope.

---

## 4. ADRs

Each ADR: decision, alternatives, evidence, consequences, risks, owner, status.

---

### ADR-001 — Mobile framework and toolchain

**Status:** PROPOSED — EVIDENCE-GATED (OD-43 answered by `P1-005-D`; remaining gap is measurement, OD-A2)

**Proposed direction — NOT an approval.** If the required experiment below passes its stated condition, build
the client with **Expo (React Native) + TypeScript**, targeting Android first, with iOS compiled but treated as
second-priority in R1. Expo Router for the route registry, `expo-notifications` for push, `expo-secure-store`
for tokens, `expo-image` for the catalogue-heavy surfaces, EAS Build for binaries. Until the spike runs and the
Project Owner records a decision, **no mobile framework is selected** and no downstream document may describe
one as selected.

**Alternatives considered.**

| Option | Argument for | Argument against |
|---|---|---|
| Expo / React Native | One TypeScript codebase across client and API contracts; huge hiring pool in the target market; OTA updates for policy text; Expo Router maps cleanly onto the 143-route registry | Bridge overhead on heavy lists; native module gaps need config plugins |
| Flutter | Consistent rendering across devices; strong list performance; single binary | Dart is a second language for the team; no shared types with the API; smaller local hiring pool |
| Native Android (Kotlin) + separate iOS | Best platform fidelity, best performance | Two codebases for a small team; unacceptable delivery cost for R1 |
| PWA / web-first | Fastest first release | Push reliability on Android is poor; camera/upload and background behaviour weaker; store distribution expected by the market |

**Evidence.** *No measurement exists.* Both candidate labs exist on `phase0/cross-workstream-poc-readiness` and
the 12-task parity audit in `P1-005-D` §5 finds both viable, so the direction is not unevidenced — but no
benchmark, memory or cold-start data exists on any branch (§2.2 item 5). The recommendation therefore rests on
three non-benchmark factors that are verifiable today: (a) the API contract set in `P1-005-B` is JSON/TypeScript, so a
TypeScript client shares generated types; (b) the five-tab shell and 143-route registry in `P1-003` map to file-
based routing without inventing a second navigation model; (c) the Project Owner's stated constraint that one
coordinated product must ship with a small team favours one codebase.

**Required experiment before Phase 2 locks this.** A two-week spike building the *same* screen set in both
frameworks — a 200-item product grid with images, an infinite-scroll feed with video thumbnails, a chat thread
with 500 messages, and an image-upload flow with progress and retry — measured on the designated real device
(OPPO A5 CPH2727) for: cold start, scroll frame timing, memory ceiling, upload resume after kill, build time and
binary size. Pass condition: the chosen framework must hold the P1-004-A performance budget (60 fps scrolling on
mid-range Android, ≤ 200 MB resident) with no dropped-image artefacts.

**Fallback.** If the spike fails the budget, adopt Flutter and keep the API contracts unchanged — this is why
`P1-005-B` specifies HTTP/JSON contracts independently of any client framework.

**Consequences (if the proposed direction is adopted).** TypeScript end-to-end; generated API types; OTA
policy-text updates without store review; acceptance of Expo's native-module escape hatches. If the spike
selects Flutter instead, these consequences do not apply and the API contracts remain unchanged because
`P1-005-B` specifies HTTP/JSON independently of any client framework.

**Risks.** Expo SDK upgrade cadence can lag a new Android API level; mitigated by pinning the SDK major per
release and testing upgrades in a branch. Heavy media lists can stutter; mitigated by `expo-image`, windowed
lists and the P1-004-A budget.

**Owner.** Project Lead (technical acceptance) · Project Owner (delivery timeline).

---

### ADR-002 — Backend framework and modular boundaries

**Status:** PROPOSED — EVIDENCE-GATED (`P1-005-D` §7 records the evidence as PARTIALLY SUPPORTED; approval is a Lead/Owner
act this document does not perform)

**Decision.** **Node.js 24 LTS + TypeScript**, HTTP via **Fastify**, validation via **Zod**, ORM/query layer via
**Drizzle** (typed SQL, explicit migrations), background work in a **separate worker process** from the same
codebase, single Postgres connection pool per process.

**Alternatives considered.**

| Option | For | Against |
|---|---|---|
| Node + Fastify + Drizzle | One language with the client; typed SQL without hiding it; small runtime; strong Postgres support | Team must enforce module boundaries manually |
| Node + NestJS | Opinionated module structure, DI, decorators | Heavy for a small team; abstraction over the ORM obscures the SQL that marketplace correctness depends on |
| Python + FastAPI | Excellent validation, familiar to data work | Second language; async DB ergonomics weaker under load; no type sharing with the client |
| Go | Performance, single binary, strong concurrency | Slowest feature velocity for a small team; more boilerplate for CRUD-heavy surfaces |
| PHP/Laravel | Fast CRUD, mature ecosystem | Weakest fit for realtime messaging and typed contracts |

**Evidence.** The Phase 0 POC is a NestJS modular monolith that implements the six assigned areas, and its
executed results are recorded in `docs/FYNX_P0_005_BACKEND_REVIEW_AND_READINESS.md` (`P1-005-D` §3). It does **not**
evidence this ADR's own pass condition: no p95 latency at 100 concurrent writers, no forced-crash outbox test and
no pool-exhaustion measurement exists. The POC validates modular boundaries and correctness, not this stack's
performance under the stated load.

**Required experiment before Phase 2 locks this.** Build one vertical slice — `POST /conversations`,
`POST /messages` with idempotency, `GET /messages?cursor=` — against real PostgreSQL and Redis, then measure:
p95 latency at 100 concurrent writers on the messaging endpoints, correctness of the outbox under a forced
crash between commit and dispatch, and pool exhaustion behaviour at 2× expected concurrency. Pass condition: no
lost or duplicated message under crash injection; p95 write latency within the R1 target set in ADR-010.

**Consequences.** Shared types with the client; the team owns its SQL; module boundaries are a review and lint
concern (ADR-005), which is a real ongoing cost.

**Risks.** Node's single-threaded model can be dominated by synchronous JSON work on large payloads; mitigated
by cursor pagination caps (ADR-006) and by keeping media processing in the worker, never in the request path.

**Owner.** Project Lead.

---

### ADR-003 — Worker and background-job design

**Status:** PROPOSED

**Decision.** **Postgres outbox + a polling worker with `SKIP LOCKED`**, not a bespoke broker.

1. Every state change that must trigger side effects writes an `outbox` row **in the same transaction** as the
   business change. No side effect is attempted before commit.
2. The worker claims batches with `SELECT ... FOR UPDATE SKIP LOCKED`, processes, marks `dispatched_at`, and
   retries with capped exponential backoff plus jitter.
3. Attempts are recorded in `job_attempt` with a monotonically increasing `attempt_no`, so duplicate delivery is
   detectable and idempotent handlers are mandatory.
4. A row exceeding `max_attempts` moves to `dead` and raises an alert; nothing is silently dropped.
5. Redis is used for cache, rate-limit counters and ephemeral presence — **not** as the durable queue of record.

**Alternatives.** Redis Streams (fast, but durability depends on AOF policy and loses the single-transaction
guarantee with Postgres); a managed broker (SQS/Cloud Tasks — an external dependency and cost for a workload
that a Postgres table handles at FYNX's R1 volume); in-process `setTimeout` (loses work on every deploy — the
exact failure this design exists to prevent).

**Evidence.** The Phase 0 NestJS POC contains a PostgreSQL outbox dispatcher and worker tests. The latest
backend/PostgreSQL–Redis CI run [48094234390](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390)
passed the outbox suite: concurrent claims across two workers, transient-failure retry, abandoned-lease
recovery, the side-effect-before-ack crash window with one idempotent consumer effect, lease heartbeat,
poison-event dead-letter handling, operator replay and retention. A separate pg-boss/BullMQ reliability
check also recovered and retried jobs with a fresh worker. This supports the outbox mechanics; it does not
prove production alert delivery, measured R1 capacity, or every external consumer's idempotency contract.
The ADR remains PROPOSED pending Lead acceptance.

**Consequences.** Side effects are eventually consistent (seconds, not milliseconds). Client-visible actions must
therefore be optimistic-with-confirmation, never fire-and-forget (P1-002-B MSG-001, P1-002-C MKT-009).

**Risks.** A stalled worker silently stops notifications; mitigated by a heartbeat row and an alert on outbox
depth and on oldest-undispatched age. Duplicate delivery on retry; mitigated by mandatory handler idempotency
keyed on `(outbox.id)` plus a domain key.

**Owner.** Project Lead.

---

### ADR-004 — Database and data ownership

**Status:** PROPOSED

**Decision.** **PostgreSQL 17**, one primary, one schema set, `pgcrypto` for UUID generation, `citext` for
case-insensitive email/handle, `pg_trgm` for product and name search in R1, append-only enforcement by
**database privilege** for `audit_log`, `ledger_entry` and `stock_ledger` (the application role has `INSERT`
and `SELECT` only — no `UPDATE`, no `DELETE`).

**Alternatives.** MySQL (weaker JSON and window-function ergonomics for reporting, weaker partial-index support);
MongoDB (no cross-entity transactions to the standard this product needs for stock and money); SQLite (explicitly
rejected earlier in this project: it cannot demonstrate the concurrency behaviour that marketplace correctness
depends on).

**Evidence.** A synthetic PostgreSQL 17.6 POC schema and real-database tests exist: CHECK constraints,
transactional inventory reservation, stock-ledger invariants, ledger balance/immutability and contention
scenarios are recorded in P1-005-D §§2–4. The marketplace search POC also uses a trigram index. This proves
selected PostgreSQL constraint and concurrency patterns, not the complete Release 1 production schema.
No production query-plan/capacity study or complete expand/contract migration set for every module has been
accepted; backup/restore remains untested. The design targets the access patterns already fixed in P1-002:
cursor-paginated feeds, product browse with category + price filters, conversation threads ordered by a
server-assigned sequence.

**Consequences.** Append-only tables can only be corrected by compensating rows, which is the intended behaviour
for money and stock. Reporting reads must project, not mutate.

**Risks.** A single primary is a write bottleneck at scale; the documented path is a read replica for browse and
search projections in Phase 3, not a shard in R1.

**Owner.** Project Lead.

---

### ADR-005 — Module dependencies and cross-module access

**Status:** PROPOSED

**Decision.** Enforce the §3.3 ownership map with three mechanical rules, checked in CI:

1. **No cross-module table access.** A repository file in module `A` may only name tables owned by `A`. Enforced
   by a static check that greps the query layer for table identifiers against the ownership manifest.
2. **Calls flow through service interfaces.** Module `A` imports `B`'s `service.ts` only, never `B`'s
   `repository.ts`.
3. **One declared dependency direction.** `platform` and `identity` may be imported by anyone; `social`,
   `catalogue`, `shop` may not import `orders`, `wallet` or `payments` (gates must not leak into R1 code paths);
   `orders` may import `catalogue`, `wallet`, `payments`; `admin` may import anything but must write through
   audited service functions.

**Alternatives.** Microservices (rejected in §3.2); a monorepo with per-package boundaries and no enforcement
(boundaries decay within one quarter); a full DI container (does not prevent a `SELECT`).

**Consequences.** Some reads need a projection table instead of a convenient join — accepted, because it also
makes the search index and feed caching possible.

**Risks.** The static check can be bypassed by dynamic SQL; mitigated by review plus a ban on string-built table
names.

**Owner.** Project Lead.

---

### ADR-006 — API conventions and versioning

**Status:** PROPOSED

**Decision.**

- **Base path** `/v1`, version bumped only for a breaking change. Additive fields are not a version bump.
- **JSON** request/response; `snake_case` on the wire; ISO-8601 UTC timestamps with `Z`; **money as integer minor
  units plus an ISO-4217 code** (`{"amount_minor": 125000, "currency": "NGN"}`) — never a float, never a
  formatted string, never an implicit currency.
- **Cursor pagination only** for collections: `?limit=` (default 20, hard max 50) and `?cursor=` (opaque,
  signed, encodes sort key + direction). Offset pagination is prohibited because it duplicates and skips rows
  under concurrent writes.
- **Errors** are a single envelope: `{"error": {"code": "MACHINE_CODE", "message": "human text",
  "request_id": "...", "details": {...}, "retryable": false}}`. `code` is stable and documented; `message` is
  never parsed by the client.
- **Idempotency**: every unsafe method accepts `Idempotency-Key` (client-generated UUIDv4). Replay with the same
  key and body returns the original response with `Idempotent-Replay: true`; same key with a different body
  returns `409 IDEMPOTENCY_KEY_REUSE`. Keys expire after 24 h.
- **Concurrency**: mutable resources expose a version; `PATCH` sends `If-Match: <version>`; mismatch returns
  `409 VERSION_CONFLICT` with the current resource.
- **Authorization** is resource-level on every route (P1-003 §6), evaluated server-side; the client's role claim
  is a hint for rendering only.
- **Gate behaviour**: a disabled capability returns `403 FEATURE_GATED` with a machine-readable
  `gate` field naming the gate — not `404`, so the client can render the honest gate notice from P1-004-A.

**Alternatives.** GraphQL (client flexibility, but per-field authorization cost and N+1 risk on catalogue lists
for a team this size); gRPC (no browser-native story, harder debugging); REST with offset pagination (rejected:
incorrect under load).

**Consequences.** The client must handle `409` conflict and `409` idempotency-reuse distinctly; both are
specified in the screens in P1-004-B.

**Risks.** Cursor opacity means a changed sort key invalidates a session's cursor; mitigated by encoding the sort
key in the cursor and rejecting a mismatched cursor with `400 INVALID_CURSOR` so the client restarts the list
cleanly instead of silently mixing orders.

**Owner.** Project Lead.

---

### ADR-007 — Realtime messaging and event delivery

**Status:** PROPOSED

**Decision.** **Server-authoritative ordering with client catch-up**, delivered over a single multiplexed WSS
connection.

1. Each message gets `conversation_seq` from a per-conversation counter allocated **inside** the insert
   transaction (`UPDATE conversation SET last_seq = last_seq + 1 RETURNING last_seq`). This serialises per
   conversation and gives a total order without a global sequence bottleneck.
2. Clients reconnect with `?after_seq=N` and receive everything after `N`. The REST endpoint
   `GET /v1/conversations/:id/messages?after_seq=N` is the catch-up path when the socket is unavailable — the
   socket is an optimisation, never the only path.
3. Delivery and read receipts are **separate monotonic counters** (`delivered_seq`, `read_seq`), updated by
   `max()` so an out-of-order update can never move them backwards.
4. Socket messages carry a `client_message_id` so the sender can reconcile an optimistic bubble with the
   authoritative row.

**Alternatives.** Firestore/Realtime Database (fast start, but moves the data model out of Postgres and breaks
the single-transaction stock/ledger design); per-conversation channels without a sequence (cannot detect gaps —
the failure that produces permanently missing messages); client-assigned timestamps (unusable for ordering on
mobile clocks).

**Evidence.** The Phase 0 NestJS/PostgreSQL POC implements a limited messaging HTTP path. CI verifies
membership authorization and revocation, 32 concurrent duplicate sends collapsing to one durable message
and one outbox event, and ordered cursor catch-up without duplicate replay; the PostgreSQL messaging HTTP
suite passes 12 tests on run [48094234390](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390).
This is server-side persistence/idempotency evidence only. WebSocket transport, push delivery, client
reconnect, multi-device synchronization, receipt fan-out and production group scale remain untested.

**Consequences.** Per-conversation writes serialise; acceptable because a conversation is a small domain.
Gap detection is possible, which is what makes the "missing message" class of bug detectable instead of silent.

**Risks.** A hot group conversation concentrates writes on one row; mitigated by a cap on group size in R1
(P1-002-B MSG-005 is LATER precisely because group fan-out needs this analysis).

**Owner.** Project Lead.

---

### ADR-008 — Media upload, storage, processing and deletion

**Status:** PROPOSED

**Decision.** **Direct-to-storage resumable upload with server-issued constraints, then server-side
processing.**

1. Client requests `POST /v1/uploads` with declared type, size and checksum; the server validates against policy
   (per-type max bytes, allowed MIME by magic-byte expectation) and returns a signed, short-lived upload target
   plus an `upload_session_id`.
2. The client uploads directly to object storage in resumable chunks. The API process never proxies bytes —
   proxying doubles bandwidth cost and ties up a request worker for the duration of a slow mobile upload.
3. Completion is confirmed server-side by a `HEAD` on the object plus a checksum comparison; only then is
   `media_asset` marked `ready`. A claimed upload is never trusted.
4. Processing (thumbnails, duration probe, metadata strip — including **GPS EXIF removal**) runs in the worker.
   `ready` requires processing success, so an unprocessed asset cannot be published.
5. Deletion is a **two-stage** process: mark `deleted_at`, remove from CDN and listings immediately, then purge
   bytes after the retention window. Deleting a post does not orphan bytes; purging bytes does not break audit
   rows that reference the asset id.
6. Delivery is via CDN with signed URLs for private media (message attachments, dispute evidence).

**Alternatives.** Upload through the API (simpler, but a 40 MB video holds a request worker for minutes on a
2G connection — unacceptable); base64 in JSON (30 %+ payload inflation, no resume); public buckets (leaks
private attachments).

**Consequences.** Three steps instead of one, and the client must handle "uploaded but not yet processed" as a
first-class state (specified in P1-002-B CRT-002).

**Risks.** Orphaned objects when a client disappears mid-upload; mitigated by a sweeper on `upload_session`
expiry. Malicious content in an allowed type; mitigated by magic-byte validation and by processing in an isolated
worker, not in the request path.

**Owner.** Project Lead.

---

### ADR-009 — Search, cache, queue and notification architecture

**Status:** PROPOSED

**Decision.**

- **Search (R1):** Postgres. `pg_trgm` + GIN indexes for product titles, shop names and people; a materialised
  `search_document` projection refreshed by outbox events for post text. One ranked query path shared by
  `/v1/search` and Discover so results cannot diverge. A dedicated search engine is deferred until a measured
  relevance or latency problem exists — adopting one now adds an index-consistency problem with no evidence of
  need.
- **Cache:** Redis for (a) hot product and shop projections, (b) rate-limit counters, (c) presence. Keys are
  namespaced `fynx:{env}:{module}:{entity}:{id}:v{n}` and carry an explicit TTL. **Cache is never the source of
  truth**: every read must be correct with an empty cache. Invalidation is event-driven from the outbox, with
  TTL as the backstop.
- **Queue:** the Postgres outbox (ADR-003). Redis is not the durable queue.
- **Notifications:** in-app rows are authoritative; push is best-effort delivery of an in-app fact. A push
  failure never fails the originating action. Push tokens are per-device, expire on provider rejection, and are
  pruned. Preferences are checked **server-side** at dispatch, so a stale client cannot cause a push the user
  disabled.

**Alternatives.** Elasticsearch/OpenSearch (powerful, operationally heavy for R1, adds a consistency problem);
Algolia (excellent relevance, external dependency and per-search cost, and product data leaves the estate —
which needs the provider review in P1-002-G CMP-008); client-side filtering (cannot paginate correctly).

**Evidence.** The POC has a PostgreSQL marketplace listing-search path using a trigram index and filter/sort
subsets; it has a tested PostgreSQL outbox/worker queue, Redis-backed distributed rate-limit counters, and
recipient-scoped notification-target resolution. The latest backend POC CI run
[48094234390](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390) passes the
search-adjacent marketplace, outbox and social notification-target suites. This is partial evidence only:
there is no universal cross-entity search projection/ranking test, no product/shop cache or presence-cache
invalidation experiment, and no push-provider delivery or preference-enforcement test. The one Redis
rate-limit integration check skipped in this exact run; do not count it as a pass.

**Consequences.** Search quality is "good enough for R1", not best-in-class; the projection refresh lag is
seconds, which must be stated in the UI as a freshness note only if a user can observe it (it is not shown for
catalogue browse, where the source is the table).

**Risks.** Projection drift if an outbox event is lost; mitigated by a nightly reconcile job that compares
counts and re-projects changed rows.

**Owner.** Project Lead.

---

### ADR-010 — Authentication, authorization and sessions

**Status:** PROPOSED (with CONSTRAINED elements from P1-002-A)

**Decision.**

- **Access token**: short-lived (15 min), signed (EdDSA/Ed25519), carrying `account_id`, `session_id`, `roles`
  and `iat/exp`. Not stored in `localStorage` on any web surface; on mobile, `expo-secure-store` (Keychain /
  Keystore).
- **Refresh token**: opaque, 256-bit random, stored **hashed** (Argon2id) server-side, single-use with rotation.
  Reuse of a rotated token is treated as theft: the whole session family is revoked and the account is notified
  (P1-002-A ID-004).
- **Session** is a first-class row (`session`) with device label, created/last-seen, and an explicit revoke.
  "Log out all devices" revokes the family. Session lifetime: 30 days idle, 180 days absolute.
- **Authorization** is enforced by a per-route policy that names the resource and the required relation
  (`owner`, `shop_member`, `moderator`, `admin`), evaluated in one place. Every route in P1-003 §6 has an entry.
  Ownership is checked against the **row**, never against a client-supplied id alone.
- **Blocking** is applied at the query layer for every read path (P1-002-A SOC-004), because a block that only
  hides the profile but leaves posts reachable by deep link is not a block.
- **Privileged actions** (refunds, moderation decisions, role grants) require a second actor for the classes
  listed in P1-002-G ADM-003, enforced server-side by `approval_request`, not by UI.
- **Rate limits** are per-IP and per-account on auth, messaging and report endpoints, with stricter buckets on
  unauthenticated routes.

**Alternatives.** Server-side sessions only with cookies (strong, but awkward for a mobile client and for the
WSS handshake); JWT with no server session (cannot revoke — unacceptable given the account-takeover flow);
third-party identity as the only path (excludes the phone-first market).

**Consequences.** Every authenticated request touches a session check; mitigated by caching the session's
validity in Redis with a short TTL and an explicit invalidation on revoke.

**Risks.** Clock skew on mobile affects the 15-minute access token; mitigated by a 60-second leeway and by the
client refreshing proactively at 80 % of lifetime.

**Owner.** Project Lead · Security review: P1-006.

---

### ADR-011 — Migration, rollback, backup and recovery

**Status:** PROPOSED

**Decision.**

- **Migrations are forward-only**, versioned, and reviewed like code. Every migration must be **expand/contract**
  safe: add nullable → backfill → switch reads → drop later. No migration may drop a column in the same release
  that stops writing it.
- **Every migration is reversible in effect, not in file.** A `down` script is provided where safe; where data
  would be lost, the documented recovery is restore-from-backup plus replay, and that is stated in the migration
  header.
- **Rollback of a deploy** is a previous-image rollout, permitted only when the schema is still compatible with
  the old code — which expand/contract guarantees. This is why migrations and code ship in the same release but
  the schema change is always backward compatible for one release.
- **Backups**: automated daily full + continuous WAL archiving; **restore is tested monthly** into a scratch
  environment and the result recorded. An untested backup is not a backup.
- **Recovery targets**: RPO ≤ 5 minutes, RTO ≤ 4 hours for R1. These are commitments to be validated by a real
  restore drill, not aspirations.
- **Ledger and stock tables are append-only**, so point-in-time recovery cannot be replaced by "just fix the
  row".

**Alternatives.** ORM auto-migrations (unsafe in production — no review, no expand/contract discipline); a
document store with schema-free evolution (moves the risk into application code).

**Evidence.** The POC has a transactionally recorded migration runner for selected session and social schema
changes, with idempotent application and advisory-lock serialization; messaging/outbox upgrade paths have
also been exercised. Coverage is not complete: marketplace and outbox SQL have historically been applied
outside the central runner, and the POC report identifies remaining schema ownership work for messaging and
ledger. No production rollback rehearsal, full backup/WAL restore drill, or measured RPO/RTO exercise is
recorded. This supports only the migration subset, not the backup/recovery commitments in this ADR.

**Consequences.** Two releases of schema churn per breaking change. That is the price of safe rollback.

**Risks.** A long backfill locks a hot table; mitigated by batched backfills in the worker with throttling.

**Owner.** Project Lead.

---

### ADR-012 — Deployment environments and secrets

**Status:** PROPOSED

**Decision.** Three environments: `dev`, `staging`, `production`. Staging runs the same image and the same
migration path as production, with production-like data **shapes** but no real customer data (generated
fixtures). Secrets live in the platform's secret store, injected at runtime, never in the repository, never in
an image layer, never in a log. The application fails fast at boot if a required secret is absent — it does not
start in a degraded mode that silently disables authentication.

Environment separation is enforced by distinct credentials per environment; no shared database between staging
and production, and no production credential available to the dev environment.

**Alternatives.** A single environment (cheap, and the direct cause of most "works in staging" incidents); a
`.env` committed with defaults (leaks credentials and produces silent misconfiguration).

**Consequences.** Three sets of credentials to rotate; a rotation runbook is required before production launch.

**Risks.** A secret pasted into a log by a debug statement; mitigated by the redaction rules in ADR-013 and a
test that asserts known-secret patterns never appear in log output (P1-002-F OBS-002).

**Owner.** Project Lead · Project Owner (hosting decision, OD-44).

---

### ADR-013 — Observability: logs, metrics, traces, audit, alerting

**Status:** PROPOSED

**Decision.**

- **Structured JSON logs** with a correlation `request_id` propagated from the edge, plus `account_id` (never
  email, phone or token). **Redaction is deny-by-default**: an allow-list of loggable fields, not a deny-list of
  sensitive ones, because deny-lists always miss a field.
- **Metrics**: request rate, error rate, latency histogram per route, outbox depth and oldest-undispatched age,
  job failure count, DB pool saturation, WSS connections, AI provider latency and error rate, gate-flag state.
- **Traces**: one trace per request and per job, with the outbox dispatch linked to the originating request.
- **Audit** (`audit_log`) is a separate, append-only, business-level record — who did what to which resource,
  with before/after for privileged actions. It is **not** the application log and is retained on its own
  schedule (P1-006).
- **Alerts** are tied to user-visible symptoms, not to resource graphs: outbox stalled > 5 min, error rate > 2 %
  over 10 min, p95 latency over target for 15 min, AI provider failure rate > 10 %, gate flag unexpectedly
  enabled, audit write failure (this one pages — it means a privileged action was not recorded).
- **R1 latency targets** (to be validated by the ADR-002 experiment): read p95 ≤ 300 ms server-side, write p95 ≤
  500 ms server-side, message send p95 ≤ 400 ms, feed first page p95 ≤ 600 ms.

**Alternatives.** Log-based alerting only (cannot separate a slow route from a broken one); third-party APM at
launch (cost with no measured baseline; adopt after the targets exist).

**Evidence.** The POC provides structured request-ID logging, generic production-like 5xx responses, fixed
safe failure codes, dead-letter visibility/replay, and a reliability/operations runbook. The Phase 0
traceability matrix records request-ID logging and dead-letter visibility as partial observability evidence.
It does not provide the full ADR scope: route-level metrics, distributed traces, production alert delivery,
SLO dashboards, audit retention operations and an exercised incident/on-call path remain absent.

**Consequences.** Instrumentation is written with the feature, not retrofitted.

**Risks.** Cardinality explosion from per-account labels; mitigated by bucketing and by banning unbounded labels.

**Owner.** Project Lead.

---

### ADR-014 — CI/CD, artifacts and release controls

**Status:** PROPOSED

**Decision.**

- **Pipeline per pull request**: typecheck, lint, unit tests, module-boundary check (ADR-005), migration lint
  (expand/contract), **integration tests against real PostgreSQL and Redis service containers**, contract tests
  against the OpenAPI document, and the security scan. A PR cannot merge on a red pipeline.
- **The Phase 1 integration job is the one currently missing on `appjet`**: that branch's workflow (§2.1)
  validates documentation only. A separate Phase 0 POC workflow on `poc/task05-backend-security-reliability`
  provisions PostgreSQL 17.6 and Redis 8.2.1 and passes backend integration jobs (P1-005-D §4). That POC
  workflow does not turn the Phase 1 product acceptance suite into a green test suite; adding product
  integration services and acceptance tests remains a Phase 2 entry task and is not authorized here.
- **Artifacts** are immutable container images tagged by commit SHA, with an SBOM. The image that passed staging
  is the image promoted to production; no rebuild between environments.
- **Release control**: migrations run as an explicit pre-deploy step with a lock, so two deploys cannot race.
  Feature gates (`feature_flag`) are database-backed and audited; flipping a gate is an audited action, not a
  redeploy.
- **The gated set stays off by construction**: `orders`, `wallet` funding, `payments` and `escrow` are disabled
  by a startup check that refuses to enable them without the corresponding approval record existing in
  `approval_request`. A configuration mistake cannot open a payment path.

**Alternatives.** Build once per environment (produces the classic "staging image ≠ production image" defect);
manual deploy (no audit trail); gate flags as environment variables only (a redeploy to change behaviour, and no
audit).

**Consequences.** Every release carries a migration step and a gate check; both are automated.

**Risks.** A migration that takes longer than the deploy window; mitigated by the pre-deploy lock, batched
backfills and a documented manual fallback.

**Owner.** Project Lead.

---

## 5. Phase 2 entry gate — the six POC areas, re-specified as experiments

Phase 0 has already produced meaningful but bounded backend evidence. The table below separates
what was actually exercised from what remains before a production architecture lock. Do not repeat a passing
POC test as if it were absent; do not promote a synthetic POC result into production acceptance. Phase 2
remains unauthorized, and each remaining experiment needs an approved scope and a named evidence run.

| # | Experiment | Infrastructure | Phase 0 evidence already obtained | Remaining delta before production lock | Blocks |
|---|---|---|---|---|---|
| E-01 | Session lifecycle and resource-level authorization | Postgres + Redis | Token hashing, expiry/rotation/reuse detection, family revocation, resource/shop authorization and TOCTOU regression suites pass on the POC. | Complete the representative route-policy matrix against the Phase 1 registry; verify sliding idle expiry, production key custody and real verification/recovery flows. | identity module, ADR-010 |
| E-02 | Messaging persistence, duplicate requests, idempotency | Postgres | 32 concurrent duplicate sends produce one durable message and one outbox event; ordered cursor catch-up/replay and 12 PostgreSQL-backed messaging API tests pass. | Exercise 50 distinct concurrent sends for gapless `conversation_seq`; add WebSocket, push, client reconnect and multi-device journeys. | messaging, ADR-007 |
| E-03 | Inventory consistency under concurrency | Postgres | Concurrent reservation and idempotency tests show the POC cannot oversell in the exercised final-unit race. | Run the full target case (100 concurrent decrements against stock 10, exactly 10 success and 90 clean `409`, no negative stock) through the intended order/catalogue API and ledger. | catalogue, orders gate |
| E-04 | Ledger invariants and financial integrity (sandbox only) | Postgres | BigInt precision, balanced journals, deferred database constraints, currency consistency, append-only enforcement and concurrent duplicate-post idempotency pass. | Prove the complete synthetic provider-event-to-ledger lifecycle, reconciliation/refund paths and operational review. Real funds/wallet activation remain gated. | wallet/payments gate |
| E-05 | Webhook signature verification, duplicates, out-of-order delivery | Postgres | Synthetic raw-body HMAC, timestamp/signature rejection, event idempotency and ordering suites pass; no live provider is used. | Confirm provider-specific signing/sequence contracts, timestamp window, rejected-event retention and full out-of-order state transitions with provider fixtures. | payments gate |
| E-06 | Worker recovery, outbox processing, failure handling | Postgres + Redis | Two-worker claims, idempotent sink, transient retry, dead-worker lease recovery, crash-window replay, lease heartbeat, poison dead-letter, operator replay and retention tests pass; pg-boss/BullMQ fresh-worker recovery checks pass. | Verify alert delivery and runbooks, retry/backoff under sustained load and end-to-end outage recovery with production-like consumers. Do not describe the POC as distributed exactly-once delivery. | all async paths |

**Why these are worth running even though money is gated.** E-03, E-04 and E-05 prove the invariants *before* a
payment provider is connected. Discovering a double-post defect while real money is live is the outcome this
gate exists to prevent.

---

## 6. Risks accepted by this architecture

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Framework choice (ADR-001) proves wrong after Phase 2 starts | Medium | High — rework of client surfaces | Time-boxed spike with a stated pass condition before commitment | Project Lead |
| Modular monolith boundaries decay | Medium | Medium — cross-module coupling | Mechanical boundary check in CI (ADR-005) | Project Lead |
| Outbox stalls silently | Low | High — no notifications, stale projections | Outbox-age alert, heartbeat, reconcile job | Project Lead |
| Search quality insufficient at R1 | Medium | Medium — discovery feels weak | Postgres ranking shared with Discover; measured relevance review before considering an engine | Project Lead |
| Single primary becomes a write bottleneck | Low in R1 | High | Read replica path documented; no sharding in R1 | Project Lead |
| A gate is enabled without approval | Low | Critical — unlicensed money movement | Startup refusal without an `approval_request` record; audited flag flips | Project Owner + Lead |
| Backup restore never tested | Medium | Critical | Monthly restore drill with a recorded result | Project Lead |

---

## 7. Open decisions raised by this task

| ID | Question | Options | Recommendation | Owner |
|---|---|---|---|---|
| **OD-43** | ~~Where is the real Phase 0 backend POC evidence?~~ **ANSWERED and superseded by `P1-005-D`:** the evidence existed on eight other branches; it was never missing from the repository. | (a) Retrieve and cite it (chosen); (b) treat it as absent | (a) — retrieved in `P1-005-D` §2–§7 | Project Lead |
| **OD-44** | Which hosting provider and region for staging and production? | Managed Postgres + container host in-region; or a platform PaaS | Choose an in-region provider so latency and data-residency questions (P1-006) are answerable | Project Owner |
| **OD-45** | Object storage and CDN provider for media | Cloud object storage + CDN; or a media SaaS | Provider review required before adoption (CMP-008); no vendor is approved by this document | Project Owner |
| **OD-46** | Is iOS in R1 scope for store submission, or Android-only at launch? | Both; Android-first with iOS compiled but unreleased | Android-first, iOS compiled and tested, released after R1 stabilises | Project Owner |
| **OD-47** | Accept the R1 latency targets in ADR-013 as contractual? | Accept as internal targets; or set user-facing SLOs | Accept as internal targets until measured, then publish SLOs | Project Lead |

---

## 8. What this document does not claim

- It does not claim the Phase 0 POC **approved or locked** any production ADR. It supplies partial or strong support for selected mechanics only; the final decisions remain PROPOSED until Lead/Owner acceptance.
- It does not claim a mobile framework has been benchmarked on the target device.
- It does not claim any provider, host, storage vendor or search engine is approved (OD-44..45).
- It does not claim a production backup/restore or RPO/RTO recovery drill has run. Limited POC schema migrations have run.
- It does not claim the gated capabilities are safe to enable — they remain gated under P1-002-D and P1-002-E.

---

## Appendix A — Deployment topology (canonical plan P1-005 decision 10)

Required deliverable: environment/deployment topology. Environments are separated by configuration,
never by code branches:

| Environment | Purpose | Data | Promotion gate |
|---|---|---|---|
| `local` | Development and unit/integration tests | Synthetic fixtures only | — |
| `ci` | Ephemeral; real PostgreSQL and Redis service containers | Seeded fixtures, destroyed per run | Demonstrated by the separate Phase 0 POC workflow; the Phase 1 `appjet` product-acceptance workflow still provisions no services (`OD-57`) |
| `staging` | Pre-production verification with real migrations | Anonymised/synthetic only | Migrations run forward **and** rollback rehearsed |
| `production` | Live | Real user data | Separate Project Owner authorisation (Phase 2 gate) |

Network boundary: one public ingress terminating TLS; API, workers, database, cache and object storage
reachable only on the private network. Health checks: `GET /health` (liveness, no dependency calls)
and `GET /ready` (database + queue reachability). Secrets come from the platform secret store, never
the repository; rotation is a documented runbook step. Rollback: previous image tag retained for
instant redeploy, and every migration must ship with a tested down-migration or an explicitly
recorded forward-only exception. Scaling starts with a single API instance and one worker pool sized
to allocated vCPU/RAM; worker concurrency is bounded by configuration, not by host CPU count.

## Appendix B — Mobile framework decision: **BLOCKED, not invented**

Both Expo and Flutter have twelve-task source-level task labs and CI evidence; the parity audit confirms
matching task IDs/titles, not equal implementation depth. Expo typecheck/Android JavaScript bundle export
and Flutter static-analysis/widget checks exist, but the clients are mainly local simulations rather than
equivalent API-backed mobile implementations. Native release builds, camera/media permission flows,
real OS deep links, system-back/gesture behavior, screen-reader verification, and comparative performance,
memory and cold-start measurements on the OPPO A5 CPH2727 remain unverified. The latest backend POC
exit report therefore recommends HOLD for client-side readiness.

This document does **not** select a mobile framework. `ADR-001` remains
**PROPOSED — EVIDENCE-GATED**, with evaluation criteria fixed in advance (startup time on the reference
device class, list-scroll performance, camera/media pipeline, accessibility parity, background messaging,
build reproducibility, team capability and long-term maintenance cost). Closing it requires comparable
API-backed/native evidence in both candidates, authorized by the Project Lead. Selecting one on popularity
would violate the plan's own acceptance rule.


## Current Owner-decision reconciliation — 2026-12-12

- ADR-001's production mobile direction is selected as Expo + React Native + TypeScript under DEC-041. The comparative POC remains partial; native dependency compatibility, runtime journeys, accessibility, measured performance and OPPO A5 CPH2727 physical validation remain acceptance gates.
- The Phase 2 backend starting point is NestJS 11.1.6 with the tested default Express adapter and PostgreSQL under DEC-043. This does not validate Fastify + Zod + Drizzle.
- DEC-044 authorizes Phase 2 Core Platform Foundation implementation; DEC-045 requires reuse-first existing infrastructure. Historical “not authorized” statements and proposal-only mobile/backend selection notes above are not the current authority.
- P1-005 remains PARTIAL. Media pipeline/provider selection (ADR-008), search/cache/push (ADR-009), full migrations and backup/restore (ADR-011), environment/secret rotation (ADR-012), metrics/traces/alerts (ADR-013), and artifact provenance/promotion/rollback (ADR-014) remain evidence gates. No item is marked PASS by this amendment.
