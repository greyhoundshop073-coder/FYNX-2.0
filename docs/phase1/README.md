# FYNX 2.0 — Phase 1 Deliverable Index

**Phase:** Phase 1 — Product Blueprint and Architecture Lock
**Status:** ACTIVE (Phase 2 NOT authorized)
**Primary executor:** AppJet
**Project Lead:** ChatGPT
**Project Owner:** FYNX Owner
**Working branch:** `appjet/phase1-blueprint-execution`
**Repository:** `greyhoundshop073-coder/FYNX-2.0`

This directory holds the Phase 1 execution deliverables. It is an **index and
working register**, not a replacement for any canonical governing document. Where
this directory and a canonical document disagree on product intent, the canonical
document plus recorded Project Owner decisions win; where they disagree on Phase 1
scope, this directory records the reconciliation and the discrepancy explicitly.

---

## 1. Phase state authority

| Item | Recorded state | Source of authority |
|---|---|---|
| Phase 0 | CLOSED | Project Owner / Project Lead assignment (see §5, gap G-01) |
| Phase 1 | ACTIVE | Project Owner / Project Lead assignment |
| Phase 2 | NOT AUTHORIZED | Project Owner / Project Lead assignment |

The phase decision is recorded here as instructed by the Project Owner. It is **not**
recorded as a new `DEC-nnn` entry in `docs/FYNX_DECISION_LOG.md`, because that log is
owned by the Project Lead and AppJet does not author decision-log entries on the
Project Owner's behalf. The required decision-log update is tracked as open item
**G-01** in `P1-001-OPEN-OWNER-DECISION-REGISTER.md`.

---

## 2. Deliverables by task

### P1-001 — Final product scope and Release 1 matrix
| Document | Contents |
|---|---|
| [`P1-001-RELEASE-SCOPE-MATRIX.md`](P1-001-RELEASE-SCOPE-MATRIX.md) | Disposition definitions, 79-feature summary matrix, release composition, exclusion register, consistency counts |
| [`P1-001-FEATURE-DISPOSITION-DETAIL-A.md`](P1-001-FEATURE-DISPOSITION-DETAIL-A.md) | Per-feature disposition detail — Identity, Social, Create, Messaging (21 IDs) |
| [`P1-001-FEATURE-DISPOSITION-DETAIL-B.md`](P1-001-FEATURE-DISPOSITION-DETAIL-B.md) | Per-feature disposition detail — Marketplace, Wallet, AI, Payments (29 IDs) |
| [`P1-001-FEATURE-DISPOSITION-DETAIL-C.md`](P1-001-FEATURE-DISPOSITION-DETAIL-C.md) | Per-feature disposition detail — Platform, Safety, Admin, Business, Compliance (29 IDs) |
| [`P1-001-PERSONA-AND-ROLE-MATRIX.md`](P1-001-PERSONA-AND-ROLE-MATRIX.md) | Personas, platform roles, permission model, staff roles |
| [`P1-001-RELEASE-DEPENDENCY-MAP.md`](P1-001-RELEASE-DEPENDENCY-MAP.md) | Feature dependency graph, critical path, gated-capability blockers |
| [`P1-001-MARKET-AND-CURRENCY-DECISION-RECORD.md`](P1-001-MARKET-AND-CURRENCY-DECISION-RECORD.md) | Launch market, currency, locale and provider questions with evidence and recommendation |
| [`P1-001-OPEN-OWNER-DECISION-REGISTER.md`](P1-001-OPEN-OWNER-DECISION-REGISTER.md) | Every unresolved owner-level decision, options, recommendation, decision owner |
| [`P1-STARTUP-DECLARATION.md`](P1-STARTUP-DECLARATION.md) | GOV-001 startup declaration for this execution session |

### P1-002 to P1-008
Populated as each task completes. A task is listed here only once its deliverable
files exist in this directory.

---

## 3. Status of Phase 1 tasks

| Task | Title | Status |
|---|---|---|
| P1-001 | Final product scope and Release 1 matrix | DONE — awaiting Project Lead review |
| P1-002 | Feature-by-feature buildable specifications | NOT RUN |
| P1-003 | Final route and navigation contract | NOT RUN |
| P1-004 | Complete screen specifications and design system | NOT RUN |
| P1-005 | Architecture decisions and technical contracts | NOT RUN |
| P1-006 | Security, privacy, safety and compliance | NOT RUN |
| P1-007 | Full traceability and test blueprint | NOT RUN |
| P1-008 | Project Owner blueprint review pack | NOT RUN |

Status vocabulary is fixed and used identically in every Phase 1 document:
`DONE` (deliverable exists and is internally checked), `IN_PROGRESS`, `BLOCKED`
(external prerequisite missing), `NOT RUN` (not started).

---

## 4. Disposition vocabulary

| Disposition | Meaning |
|---|---|
| **CORE** | In Release 1 scope. Must be specified, built, tested and accepted in R1. |
| **GATED** | In the product plan, but cannot be enabled until a named external approval exists (payment provider, regulator, legal, store). Specified now; built behind a disabled state. |
| **LATER** | Deliberately deferred beyond R1. Retained in the register so it cannot silently disappear. |
| **EXCLUDED** | Out of product scope. Must not be built. |

A `GATED` feature is not a cancelled feature and a `LATER` feature is not a rejected
feature. Both remain in the register and are traceable.

---

## 5. Recorded gaps and discrepancies

These are observed facts about the repository at the start of Phase 1. They are
reported, not silently repaired.

**G-01 — Phase decision not present in the decision log.** `docs/FYNX_DECISION_LOG.md`
ends at `DEC-029`. The assignment states Phase 0 is closed under `DEC-040` and Phase 1
is active. Decisions `DEC-030` through `DEC-040` are not in the log on `main`. AppJet
has not invented their content. The phase state is therefore recorded from the
assignment and flagged for Project Lead authoring.

**G-02 — Canonical Phase 1 plan document not found.** The assignment names
`docs/research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md` as the
canonical execution guide. No such file exists on `main`, on `appjet`, or on
`project-lead/phase1-blueprint-planning`. Only
`docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md` and
`docs/research/FYNX_PHASED_DELIVERY_STRUCTURE_AUDIT.md` exist under `docs/research/`.
Phase 1 was therefore executed against the assignment text plus the existing
governance documents. AppJet has **not** created a competing Phase 1 plan document.
If the Project Lead holds that plan outside the repository, it should be committed and
this execution reconciled against it.

**G-03 — Stale phase status in canonical documents.** `docs/FYNX_ROADMAP.md` records
Phase 0 as `IN_PROGRESS` and Phase 1 as `NOT_STARTED`. This contradicts the active
assignment. Corrected with a dated status note that cites the assignment as authority
and does not fabricate decision-log content.

**G-04 — Duplicate master specification.** `FYNX_2.0_MASTER_SPECIFICATION.md` (root)
and `docs/FYNX_2.0_MASTER_SPECIFICATION.md` both exist. The `docs/` copy is treated as
canonical for Phase 1; the duplication is flagged for Project Lead resolution rather
than deleted by AppJet.

**G-05 — Navigation map records itself as unlocked.** `docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`
states "proposed; main navigation is not locked", while the Project Owner has decided
the five-tab shell (`Home | Discover | Create | Messages | Me`). P1-003 will record the
locked contract. The stale status line is flagged for correction in P1-003, not
silently overwritten here.

---

## 6. Phase 1 restrictions honoured

- No Phase 2 production application code written.
- No replacement application created.
- No POC source merged into `main`.
- No paid infrastructure provisioned, no production credentials, no real customer data.
- No live payments, wallet custody, escrow, funding, withdrawal or payout activated.
- No external legal, regulatory, provider or app-store approval claimed.
- No existing requirement or canonical document deleted.
- No incomplete feature marked implemented.
- Branch not merged; no deployment.

---

## 7. Related canonical documents

- [`FYNX_READ_FIRST.md`](../../FYNX_READ_FIRST.md) — GOV-001 startup protocol
- [`AGENTS.md`](../../AGENTS.md) — contributor instructions
- [`docs/FYNX_2.0_MASTER_SPECIFICATION.md`](../FYNX_2.0_MASTER_SPECIFICATION.md) — product specification and feature template
- [`docs/FYNX_FEATURE_REGISTER.md`](../FYNX_FEATURE_REGISTER.md) — the 79-ID inventory reconciled by P1-001
- [`docs/FYNX_DECISION_LOG.md`](../FYNX_DECISION_LOG.md) — `DEC-nnn` decisions
- [`docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`](../FYNX_NAVIGATION_AND_SCREEN_MAP.md) — navigation intent
- [`docs/FYNX_DESIGN_SYSTEM.md`](../FYNX_DESIGN_SYSTEM.md) — visual direction
- [`docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`](../FYNX_SECURITY_PRIVACY_AI_RULES.md) — security and AI rules
- [`docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`](../FYNX_COMPLIANCE_AND_PLATFORM_RULES.md) — compliance rules
- [`docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`](../FYNX_ENGINEERING_AND_DELIVERY_RULES.md) — delivery gates
- [`docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md`](../FYNX_UI_NAVIGATION_INTERACTION_RULES.md) — UI contract
