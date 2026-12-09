# P1-005-C — Architecture and Technical Contract Reconciliation

**Task:** P1-005 — Architecture decisions and technical contracts
**Branch:** `appjet`
**Status:** **SUPERSEDED SNAPSHOT** — initial appjet-only evidence audit; use P1-005-D for current repository-wide evidence and module-map status
**Reconciles:** `P1-005-A-ARCHITECTURE-AND-ADRS.md`, `P1-005-B-DATA-AND-API-CONTRACTS.md`

---

> **Historical snapshot notice:** This file records the initial audit of the `appjet` branch before evidence retrieval from other branches. Statements such as `MISSING on appjet` are branch-scoped and time-scoped; they do not mean the evidence was absent from the repository. The current authoritative evidence inventory, ADR support score and module map are in `P1-005-D-PHASE0-EVIDENCE-AND-MODULE-MAP.md`. Do not use the historical `MISSING` status rows below as the current project status.

## 1. The headline finding, stated first

**No Phase 0 experiment report exists on this branch.** `docs/research/` contains exactly four files:

```
FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md
FYNX_PHASE0_POC_AUTHORIZATION.md
FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md
FYNX_PHASED_DELIVERY_STRUCTURE_AUDIT.md
```

The exit register *records* Phase 0 findings and the authorization *permits* the POC, but the POC
implementation and its experiment results live on `poc/phase0-technical-validation`, not here. Consequently
**no ADR in this document set can cite a POC artefact that a reviewer can open from this branch.** That is the
material evidence gap P1-005 cannot close by writing more architecture prose, and it is why the ADRs remain
PROPOSED.

---

## 2. All 14 ADRs reconciled

Statuses as measured in `P1-005-A` (grep on `**Status:`).

| ADR | Subject | Status | Decision recorded | Supporting evidence available on this branch |
|---|---|---|---|---|
| ADR-001 | Mobile framework and toolchain | **PROPOSED — EVIDENCE-GATED (OD-43)** | No framework selected | None — no Expo or Flutter spike |
| ADR-002 | Backend framework and modular boundaries | **PROPOSED — EVIDENCE-GATED (OD-43)** | Node 24 LTS + TypeScript, Fastify, Zod, ORM layer | None — no benchmark, no spike |
| ADR-003 | Worker and background-job design | PROPOSED | Postgres outbox + polling worker with `SKIP LOCKED` | None — POC worker recovery report absent |
| ADR-004 | Database and data ownership | PROPOSED | PostgreSQL 17, one primary, `pgcrypto`, `citext` | Exit register only — no concurrency evidence |
| ADR-005 | Module dependencies and cross-module access | PROPOSED | Three mechanical rules enforced in CI | Self-contained (rules are checkable by design) |
| ADR-006 | API conventions and versioning | PROPOSED | `/v1` conventions, error envelope | Self-contained |
| ADR-007 | Realtime messaging and event delivery | PROPOSED | Server-authoritative ordering, single multiplexed WSS | None — messaging POC report absent |
| ADR-008 | Media upload, storage, processing, deletion | PROPOSED | Direct-to-storage resumable upload, server-issued constraints | None |
| ADR-009 | Search, cache, queue and notification architecture | PROPOSED | Postgres FTS first, cache and queue per contract | None |
| ADR-010 | Authentication, authorization and sessions | **PROPOSED (CONSTRAINED elements from P1-002-A)** | Session model, resource-level authz | None — session POC report absent |
| ADR-011 | Migration, rollback, backup and recovery | PROPOSED | Forward-only migrations, tested restore | None |
| ADR-012 | Deployment environments and secrets | PROPOSED | `dev` / `staging` / `production`, same image | Self-contained |
| ADR-013 | Observability | PROPOSED | Logs, metrics, traces, audit, alerting | Self-contained |
| ADR-014 | CI/CD, artifacts and release controls | PROPOSED | Pipeline and release gates | Partially — the workflow exists and was reproduced |

**Count: 14 ADRs — 2 evidence-gated, 1 constrained, 11 proposed, 0 approved.** No ADR is presented as decided by
the Project Owner. `docs/phase1/P1-008` was corrected in the previous round so it no longer lists a selected
framework.

### 2.1 Correction applied to ADR-002

ADR-002 previously read as a settled technology choice. It remains **PROPOSED — EVIDENCE-GATED**. The repository now contains a NestJS + PostgreSQL + Redis POC and passing CI evidence on other branches; that evidence validates a Node/NestJS baseline but does not exercise the proposed Fastify + Zod + Drizzle stack or compare it against NestJS. Selecting Fastify and a specific ORM without that comparison would still be an unevidenced preference.

---

## 3. Phase 0 POC evidence: what each ADR needs, and what exists

| POC area (FYNX-P0-005 scope) | ADR it would support | Evidence present on `appjet` | Decision it can close |
|---|---|---|---|
| Backend session management and resource authorization | ADR-010 | **MISSING** | Session model, authz enforcement point |
| Messaging persistence, duplicate requests, idempotency | ADR-007 | **MISSING** | Ordering authority, dedupe key design |
| Inventory consistency under concurrency | ADR-004 | **MISSING** | Constraint strategy, locking |
| Ledger invariants and financial integrity | ADR-004 | **MISSING** (and gated) | Append-only ledger shape |
| Webhook signature, duplicate and out-of-order events | ADR-003, ADR-007 | **MISSING** | Inbox pattern, replay handling |
| Worker recovery, outbox processing, failure handling | ADR-003 | **MISSING** | Retry/backoff, poison-message policy |
| Client framework spike (Expo vs Flutter) | ADR-001 | **MISSING** | Framework selection |
| Backend framework spike | ADR-002 | **MISSING** | Framework selection |

**At the time of this initial audit, 8 of 8 POC evidence items were missing from `appjet`.** An intermediate retrieval later found 5 of 8 evidence classes across eight other branches; this is the historical snapshot recorded at that revision only. The subsequent consolidated inventory expanded to ten collections (E1–E10) and reclassified the bounded evidence in `P1-005-D` §7, with the current score **3 supported / 8 partially supported / 3 not supported**. This paragraph is retained only to explain the audit history; it is not the current repository-wide evidence score.

---

## 4. Contract artefact reconciliation

| Artefact | Location | Present | Finding |
|---|---|---|---|
| Entity-relationship overview | `P1-005-B` §2 | Yes | Covers identity, social, messaging, catalogue, gated financial |
| Data dictionary | `P1-005-B` §3–§7+ | Yes | ~30 tables with columns, types, ownership; `stock_ledger` and `order_event` marked append-only |
| Event schemas | `P1-005-B` | Yes | Outbox event envelopes defined |
| Authorization rules | `P1-005-A` (6 references) | Yes | Resource-level rules stated per module |
| Deployment topology | `P1-005-A` (2 references) | Yes | Three environments, same image |
| Ownership map | `P1-005-A` §3.3 | Yes | Three mechanical CI rules |
| **Module map (diagram or table of modules and their dependencies)** | — | **NO** | The dependency *rules* exist; a module *map* naming each module and its permitted edges does not. **Gap recorded** (§6 OD-A5) |

### 4.1 Gating check against DEC-020

`DEC-020` is not cited in either architecture document (0 occurrences). Gating is instead expressed structurally:
`order` is tagged `(GATED)`, `order_event` is append-only, and the wallet/payments modules carry gate markers.

**Correction applied:** the gated modules in `P1-005-A` now cite **DEC-020** explicitly as the authority for
their gated state, so a Phase 2 engineer cannot mistake the gate for a scoping suggestion. The gated set —
payments, wallet, protected funds, escrow, refunds, payouts — remains **gated**; nothing in this round opened
any of them, and no provider or legal approval is claimed.

---

## 5. Is this a buildable blueprint or a technology list?

Evidence that it is a blueprint, not a list:

- **Data ownership is assigned per table**, and append-only tables are named, so write authority is unambiguous.
- **Cross-module access is mechanically enforced** by three rules designed to be checked in CI (ADR-005), which
  is the difference between "modules should not reach into each other" and an enforceable boundary.
- **Ordering authority is server-side** (ADR-007), which resolves the client/server authority question for
  messaging rather than leaving it to Phase 2.
- **Gated modules have a defined disabled state**, tying DEC-020 to schema shape.
- **Every route in the 143-route registry has a data owner** through the P1-007 chain.

Evidence that it is **not yet** a locked blueprint:

- Two foundational choices (client framework, backend framework) are unselected by design.
- The module map was missing at the time of this snapshot; it is now present in `P1-005-D` §8 and OD-A5 is CLOSED.
- No POC evidence exists on this branch (§3), so the concurrency, idempotency and recovery designs are
  reasoned rather than demonstrated.

---

## 6. Unresolved architecture decisions — owner, evidence, closure condition

| ID | Decision | Owner | Required evidence | Closure condition |
|---|---|---|---|---|
| OD-43 | Client framework: Expo/React Native vs Flutter | Project Owner, advised by Project Lead | Equivalent spike on both: build time, cold start, list scroll, camera/upload, accessibility, test tooling | Owner records the choice in the Decision Log; ADR-001 moves to ACCEPTED |
| OD-A1 | Backend framework (ADR-002) | Project Lead | Backend spike: routing, validation, ORM ergonomics, throughput baseline | ADR-002 moves to ACCEPTED or is replaced |
| OD-A2 | Retrieval/reconciliation of Phase 0 POC results | Project Lead | P1-005-D evidence inventory | 5/8 evidence classes retrieved; 3 absent items explicitly identified for Owner/Phase 2 disposition |
| OD-A3 | Locking and constraint strategy for inventory | Project Lead | Inventory concurrency POC result | ADR-004 accepted with measured behaviour |
| OD-A4 | Retry, backoff and poison-message policy | Project Lead | Worker recovery POC result | ADR-003 accepted with measured behaviour |
| OD-A5 | Module map artefact | AppJet (authoring) / Lead (acceptance) | Module list with permitted dependency edges | **CLOSED** — 15-module map and 32 forbidden-edge checks in `P1-005-D` §8 |
| OD-A6 | Session storage and rotation policy | Project Lead | Session POC result | ADR-010 accepted |
| OD-A7 | Dark theme surface ramp | Project Owner | Design decision (OD-39) | Owner approves a dark palette |
| OD-57 | CI service containers for PostgreSQL and Redis | Project Owner | Authorisation to change the workflow | Database-level tests become runnable |

**Current status:** OD-A5 is CLOSED. OD-A2 is ADVANCED (5/8 evidence classes retrieved; 3 absent). OD-43 and OD-A1 remain open framework decisions; OD-A3, OD-A4, OD-A6 and OD-57 retain their evidence/approval requirements.

---

## 7. Why P1-005 remains PARTIAL

| Acceptance element | State |
|---|---|
| 14 ADRs with alternatives, consequences, risks | DONE |
| ERD, data dictionary, event schemas, authz, topology | DONE |
| Gating aligned to DEC-020 | DONE (corrected this round) |
| Module map | **DONE — supplied in P1-005-D §8; OD-A5 CLOSED** |
| Framework selections | **NOT MADE — correctly gated (OD-43, OD-A1)** |
| Phase 0 POC evidence | **PARTIAL — 5/8 evidence classes retrieved; 3 absent; see P1-005-D §7** |

P1-005 remains PARTIAL until the remaining evidence gaps and framework decisions are resolved or explicitly accepted by the Project Owner. OD-A5 is already closed; do not reopen it.
