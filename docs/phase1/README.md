# FYNX 2.0 — Phase 1 Deliverable Index

**Phase:** Phase 1 — Product Blueprint and Architecture Lock
**Status:** CLOSED — OWNER ACCEPTED WITH CARRY-FORWARD GATES (DEC-042–DEC-046); Phase 2 ACTIVE — OWNER AUTHORIZED (DEC-044)
**Primary executor:** AppJet
**Project Lead:** ChatGPT
**Project Owner:** FYNX Owner
**Review delivery branch:** `phase1/blueprint-review-reconciliation` (PR #19, draft/open/unmerged).
**PR target:** `appjet` at base SHA `e8ec7919efd5fabdda08e73d7a5101c3e835d790` when PR #19 was opened.
**Repository:** `greyhoundshop073-coder/FYNX-2.0`
The historical AppJet checkout limitation recorded in §5 explains the original execution branch; the completed review package is now isolated on the dedicated source branch above. It is not yet integrated into `appjet`.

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
| Phase 1 | CLOSED — accepted with carry-forward gates | DEC-042–DEC-044; P1-001 scope amendment DEC-046 |
| Phase 2 | ACTIVE — owner authorized | DEC-044; scope remains bounded by DEC-020/DEC-045 and task acceptance gates |

Phase state is governed by the canonical Decision Log. DEC-044 records the bounded Phase 1 acceptance and Phase 2 authorization; DEC-046 records the 2026-12-11 Release 1 scope and age recommendation approval.

---

## 2. Deliverables by task

### P1-001 — Final product scope and Release 1 matrix
| Document | Contents |
|---|---|
| [`P1-001-RELEASE-SCOPE-MATRIX.md`](P1-001-RELEASE-SCOPE-MATRIX.md) | Disposition definitions, 81-feature summary matrix, release composition, exclusion register, consistency counts |
| [`P1-001-FEATURE-DISPOSITION-DETAIL-A.md`](P1-001-FEATURE-DISPOSITION-DETAIL-A.md) | Per-feature disposition detail — Identity, Social, Create, Messaging (21 IDs) |
| [`P1-001-FEATURE-DISPOSITION-DETAIL-B.md`](P1-001-FEATURE-DISPOSITION-DETAIL-B.md) | Per-feature disposition detail — Marketplace, Wallet, AI, Payments (29 IDs) |
| [`P1-001-FEATURE-DISPOSITION-DETAIL-C.md`](P1-001-FEATURE-DISPOSITION-DETAIL-C.md) | Per-feature disposition detail — Platform, Safety, Admin, Business, Compliance (29 IDs) |
| [`P1-001-PERSONA-AND-ROLE-MATRIX.md`](P1-001-PERSONA-AND-ROLE-MATRIX.md) | Personas, platform roles, permission model, staff roles |
| [`P1-001-RELEASE-DEPENDENCY-MAP.md`](P1-001-RELEASE-DEPENDENCY-MAP.md) | Feature dependency graph, critical path, gated-capability blockers |
| [`P1-001-MARKET-AND-CURRENCY-DECISION.md`](P1-001-MARKET-AND-CURRENCY-DECISION.md) | Launch market, currency, locale and provider questions with evidence and recommendation |
| [`P1-001-OPEN-DECISION-REGISTER.md`](P1-001-OPEN-DECISION-REGISTER.md) | Every unresolved owner-level decision, options, recommendation, decision owner |
| [`STARTUP-DECLARATION.md`](STARTUP-DECLARATION.md) | GOV-001 startup declaration for this execution session |

### P1-002 — Feature-by-feature buildable specifications
| Document | Contents |
|---|---|
| [`P1-002-TEMPLATE-AND-CONVENTIONS.md`](P1-002-TEMPLATE-AND-CONVENTIONS.md) | The 17-point feature template, ID conventions, state vocabulary, contract conventions |
| [`P1-002-A-IDENTITY-AND-SOCIAL.md`](P1-002-A-IDENTITY-AND-SOCIAL.md) | ID-001..004, SOC-001..007 (11 IDs) |
| [`P1-002-B-CREATE-AND-MESSAGING.md`](P1-002-B-CREATE-AND-MESSAGING.md) | CRT-001..004, MSG-001..006 (10 IDs) |
| [`P1-002-C-MARKETPLACE-CORE.md`](P1-002-C-MARKETPLACE-CORE.md) | MKT-001..005, 009, 010, 015 (8 IDs) |
| [`P1-002-D-MARKETPLACE-GATED.md`](P1-002-D-MARKETPLACE-GATED.md) | MKT-006..008, 011..014, 016 (8 IDs) |
| [`P1-002-E-WALLET-PAYMENTS-AI.md`](P1-002-E-WALLET-PAYMENTS-AI.md) | WAL-001..006, PAY-001..002, AI-001..005 (13 IDs) |
| [`P1-002-F-PLATFORM-SERVICES.md`](P1-002-F-PLATFORM-SERVICES.md) | NTF-001..003, SRCH-001..003, GLO-001..002, REL-001, OBS-001..002 (12 IDs) |
| [`P1-002-G-SAFETY-ADMIN-COMPLIANCE.md`](P1-002-G-SAFETY-ADMIN-COMPLIANCE.md) | SAF-001..003, ADM-001..003, BIZ-001..002, CMP-001..010 (17 IDs) |

### P1-003 — Final route and navigation contract
| Document | Contents |
|---|---|
| [`P1-003-ROUTE-REGISTRY.md`](P1-003-ROUTE-REGISTRY.md) | Five-tab shell lock, 143 routes with parentage, entry points, back behaviour, deep links, auth class, state restoration; 38 route acceptance tests (all `NOT RUN`) |

### P1-004 — Screen specifications and design system
| Document | Contents |
|---|---|
| [`P1-004-A-DESIGN-SYSTEM.md`](P1-004-A-DESIGN-SYSTEM.md) | Semantic tokens, typography, spacing, elevation, component rules, all interaction states, motion, light/dark policy, accessibility |
| [`P1-004-B-SCREEN-SPECIFICATIONS.md`](P1-004-B-SCREEN-SPECIFICATIONS.md) | 59 screen specifications with section order, actions, states, layout bands, focus order |
| [`P1-004-D-SCREEN-COMPLETION-ADDENDUM.md`](P1-004-D-SCREEN-COMPLETION-ADDENDUM.md) | Normative completion of all 59 screens: role/auth, actions, data source, accessibility obligations, Back behaviour |
| [`P1-004-E-RENDERED-PREVIEW-EVIDENCE.md`](P1-004-E-RENDERED-PREVIEW-EVIDENCE.md) | Five primary tab surfaces, 10 exact-viewport screenshots, plus searchable browser wireframes and 59 Playwright PNG captures for all 59 screen contracts (`preview/59-screen-preview.html`); 11 journey paths and gated-state smoke tests passed in exact-PR-head run 48482402643 (artifact 16371170761) |
| [`P1-004-C-DESIGN-RECONCILIATION.md`](P1-004-C-DESIGN-RECONCILIATION.md) | Design-system reconciliation: computed contrast findings, universal requirements U-1…U-10, 59-row class matrix |

### P1-005 — Architecture decisions and technical contracts
| Document | Contents |
|---|---|
| [`P1-005-A-ARCHITECTURE-AND-ADRS.md`](P1-005-A-ARCHITECTURE-AND-ADRS.md) | ADR-001..014, module map and ownership, framework comparison against Phase 0 evidence, risk register |
| [`P1-005-B-DATA-AND-API-CONTRACTS.md`](P1-005-B-DATA-AND-API-CONTRACTS.md) | ERD and data dictionary, database invariants, ~70 endpoint contracts, 16 event topics and payloads |
| [`P1-005-C-ARCHITECTURE-RECONCILIATION.md`](P1-005-C-ARCHITECTURE-RECONCILIATION.md) | Historical appjet-only evidence snapshot; superseded for current repository-wide evidence by P1-005-D |
| [`P1-005-D-PHASE0-EVIDENCE-AND-MODULE-MAP.md`](P1-005-D-PHASE0-EVIDENCE-AND-MODULE-MAP.md) | Phase 0 evidence retrieved from eight branches (E1–E10), ADR support matrix, **§8 module dependency map closing OD-A5** |
| [`P1-005-E-ARCHITECTURE-DECISION-RECOMMENDATION.md`](P1-005-E-ARCHITECTURE-DECISION-RECOMMENDATION.md) | Evidence-led recommendation for all 14 ADRs, coherent proposed baseline and exact remaining evidence gates; no unapproved ADRs are promoted |

### P1-006 — Security, privacy, safety and compliance
| Document | Contents |
|---|---|
| [`P1-006-SECURITY-PRIVACY-COMPLIANCE.md`](P1-006-SECURITY-PRIVACY-COMPLIANCE.md) | Index and summary of the security baseline |
| [`P1-006-A-THREAT-MODEL-AND-DATA.md`](P1-006-A-THREAT-MODEL-AND-DATA.md) | 16 threats (T-01..T-16), 6 trust boundaries, assets A1–A9, classification C1–C5, authorization model, deletion sequence |
| [`P1-006-B-COMPLIANCE-AND-GATES.md`](P1-006-B-COMPLIANCE-AND-GATES.md) | Retention schedule, AI provider governance, provider register, store obligations, LQ-01..LQ-10 legal questions, gated-capability register |

### P1-007 — Traceability and test blueprint
| Document | Contents |
|---|---|
| [`P1-007-A-TRACEABILITY-MATRIX.md`](P1-007-A-TRACEABILITY-MATRIX.md) | Full requirement→feature→canonical route→API→owner→control→test chain for all 81 IDs; 143 routes, 142 feature-owned plus the documented `SHR-001` exception; 16 threats mapped; 7 exposed gaps |
| [`P1-007-B-TEST-BLUEPRINT.md`](P1-007-B-TEST-BLUEPRINT.md) | Nine test layers, five-status vocabulary, real PostgreSQL/Redis mandate, evidence requirements, 8 release gates, Phase 2 entry criteria |
| [`P1-007-C-TRACEABILITY-CLOSURE.md`](P1-007-C-TRACEABILITY-CLOSURE.md) | Traceability closure: five-state test separation, 142-of-143 route correction, exposed gaps |

### P1-008 — Project Owner blueprint review pack
| Document | Contents |
|---|---|
| [`P1-008-PROJECT-OWNER-REVIEW-PACK.md`](P1-008-PROJECT-OWNER-REVIEW-PACK.md) | Consolidated review pack: scope, architecture, decisions required, risks, limitations, proposed Phase 2 entry plan. Not self-approved. |

---

## 3. Status of Phase 1 tasks

| Task | Title | Status |
|---|---|---|
| P1-001 | Final product scope and Release 1 matrix | DONE — Project Owner approved 81-ID matrix and 18+ initial-release recommendation under DEC-046 (2026-12-11) |
| P1-002 | Feature-by-feature buildable specifications | DONE — all 81 IDs specified |
| P1-003 | Final route and navigation contract | DONE — 143 routes, 38 acceptance tests specified |
| P1-004 | Complete screen specifications and design system | **PARTIAL** — design system + all 59 screen specifications complete; five tab surfaces have 10 exact-viewport screenshots and all 59 screens now have a searchable browser wireframe preview plus 59 Playwright PNG captures (browser job run 48482402643; artifact 16371170761). Browser smoke checks cover connected Marketplace/Profile journeys and gated seller orders. Native/runtime acceptance, OPPO A5 measurement and screen-reader pass remain open; device testing is Owner-owned. See [`P1-004-E-RENDERED-PREVIEW-EVIDENCE.md`](P1-004-E-RENDERED-PREVIEW-EVIDENCE.md). |
| P1-005 | Architecture decisions and technical contracts | **PARTIAL** — 14 ADRs, ERD, API/event contracts, module dependency map and a complete evidence-led recommendation for all 14 ADRs are present. The proposed baseline favours the tested NestJS + PostgreSQL + Redis POC; mobile framework selection and media, recovery, secrets and production observability evidence remain gated. Latest backend POC run [48094234390](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390) passed both jobs but does not approve an ADR. See [`P1-005-D`](P1-005-D-PHASE0-EVIDENCE-AND-MODULE-MAP.md) and [`P1-005-E`](P1-005-E-ARCHITECTURE-DECISION-RECOMMENDATION.md). |
| P1-006 | Security, privacy, safety and compliance | DONE — 16 threats, retention, 12-ID gate register |
| P1-007 | Full traceability and test blueprint | **DONE** — 81/81 feature rows, 16 threat groups and 38 route-acceptance tests are mapped with owners, pass conditions and truthful execution states. The 31 BLOCKED feature groups and 38 NOT RUN route tests are carried into Phase 2; they are not missing Phase 1 blueprint work. Zero product/runtime assertions are claimed as executed. See [`P1-007-C-TRACEABILITY-CLOSURE.md`](P1-007-C-TRACEABILITY-CLOSURE.md). |
| P1-008 | Project Owner blueprint review pack | DONE — Project Owner accepted Phase 1 with P1-004/P1-005 carry-forward gates and authorized Phase 2 under DEC-044 |

**Phase 1 is CLOSED — accepted with carry-forward gates.** P1-001, P1-002, P1-003, P1-006 and P1-007 are complete as blueprint deliverables; P1-004 and P1-005 remain PARTIAL for the explicitly accepted visual/native/device/accessibility and architecture-evidence residuals. P1-008 records the Project Owner's bounded acceptance and Phase 2 authorization under DEC-044. DEC-046 records the 81-ID release matrix and 18+ recommendation. No production application code or product runtime test exists. Five primary tab surfaces have 10 smoke-tested screenshots, and a new searchable browser wireframe preview now covers all 59 written screen contracts. This is specification-derived visual coverage, not a 59-screen native implementation. OPPO A5 hardware and manual screen-reader checks remain Owner-owned. P1-004 is partial only for native/runtime and accessibility/device acceptance; P1-005 is partial for the technical evidence and decision gates listed in P1-005-E.

Two vocabularies are used and must not be confused:

- **Task status** (this table): `DONE` (every canonical deliverable exists and is
  internally checked), `PARTIAL` (deliverables exist but a mandatory acceptance
  element is missing and named), `IN_PROGRESS`, `BLOCKED` (external prerequisite missing).
- **Test status** (P1-007 only): `EXECUTED`, `SPECIFIED`, `BLOCKED`, `NOT RUN`, `WAIVED`.
  A `SPECIFIED` test is never reported as executed.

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

**G-01 — CLOSED.** Previously recorded that `docs/FYNX_DECISION_LOG.md` ended at `DEC-029`, leaving the
Phase 0/Phase 1 state evidenced only by the assignment. Re-verified directly against the log: `DEC-030` …
`DEC-040` are present, with `DEC-040` recording the Phase 0 exit (approved 2026-12-09). The phase state is now
evidenced by the Decision Log itself. No decision text was authored by AppJet.

**G-02 — CLOSED.** The canonical Phase 1 execution guide is now present at
[`docs/research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md`](../research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md)
on both `appjet` and `main`. It was absent from the original AppJet baseline, as recorded
historically in `APPJET_EXECUTION_RECONCILIATION_REPORT.md` §B, but was later merged with the
canonical `main` corpus. The earlier statement that the file does not exist on `main` or
`appjet` is superseded. This closes the plan-location discrepancy; it does not imply Project
Owner approval, Phase 1 acceptance or Phase 2 authorization.

**G-03 — Stale phase status in canonical documents.** `docs/FYNX_ROADMAP.md` records
Phase 0 as `IN_PROGRESS` and Phase 1 as `NOT_STARTED`. This contradicts the active
assignment. Corrected with a dated status note that cites the assignment as authority
and does not fabricate decision-log content.

**G-04 — Duplicate master specification.** `FYNX_2.0_MASTER_SPECIFICATION.md` (root)
and `docs/FYNX_2.0_MASTER_SPECIFICATION.md` both exist. The `docs/` copy is treated as
canonical for Phase 1; the duplication is flagged for Project Lead resolution rather
than deleted by AppJet.

**G-06 — Phase 1 work is committed to `appjet`, not the dedicated branch.** The workspace
checkout is pinned to `appjet` and the branch selector is a control only the Project
Owner can operate. Every Phase 1 commit therefore landed on `appjet`; the dedicated
branch `phase1/blueprint-execution` exists but stops at an early commit. This is a
delivery-governance discrepancy, not a content defect. Resolution: switch the AppJet
branch selector to `phase1/blueprint-execution` and request a re-sync.

**G-05 — CLOSED.** The navigation map previously recorded itself as unlocked. It was corrected in round 1: it
now states the five-tab shell (`Home | Discover | Create | Messages | Me`) is **locked** under `DEC-010` and
points to the 143-route registry.

**G-08 — CLOSED.** ADR-002 was overstated as fully supported because the NestJS POC was treated as evidence for the proposed Fastify + Zod + Drizzle stack. The POC proves a Node/NestJS + PostgreSQL/Redis baseline, not the proposed Fastify/Drizzle stack. ADR-002 remains PARTIALLY SUPPORTED; after reconciling later worker, search, migration and observability evidence, the score is 3 supported / 8 partial / 3 unsupported. The validator checks the score against the ADR table.

**G-09 — OPEN (Owner/Phase 2 evidence gate).** The latest POC adds selected support for marketplace trigram search, Redis rate limits, recipient-scoped notification targets, versioned migrations, structured request-ID logs and outbox operations. The complete capabilities remain absent: media upload/storage/processing/deletion (ADR-008); universal search projection, product/presence cache and push delivery (ADR-009); full module migration coverage plus backup/restore (ADR-011); environment and secret management (ADR-012); and full metrics, traces, alert delivery and SLO dashboards (ADR-013). These are remaining evidence gaps, not claims that no related POC code exists.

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
- [`docs/FYNX_FEATURE_REGISTER.md`](../FYNX_FEATURE_REGISTER.md) — the 81-ID inventory reconciled by P1-001
- [`docs/FYNX_DECISION_LOG.md`](../FYNX_DECISION_LOG.md) — `DEC-nnn` decisions
- [`docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`](../FYNX_NAVIGATION_AND_SCREEN_MAP.md) — navigation intent
- [`docs/FYNX_DESIGN_SYSTEM.md`](../FYNX_DESIGN_SYSTEM.md) — visual direction
- [`docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`](../FYNX_SECURITY_PRIVACY_AI_RULES.md) — security and AI rules
- [`docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`](../FYNX_COMPLIANCE_AND_PLATFORM_RULES.md) — compliance rules
- [`docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`](../FYNX_ENGINEERING_AND_DELIVERY_RULES.md) — delivery gates
- [`docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md`](../FYNX_UI_NAVIGATION_INTERACTION_RULES.md) — UI contract

---

## 8. Validation

Run against the delivered tree:

```
python3 scripts/phase1_validate.py
checks passed: 67   failed: 0
Phase 1 blueprint validation passed.
```

The Phase 1 validator checks 81/81 feature-ID coverage; the exact 63 CORE / 14 GATED / 3 LATER / 1 split release matrix; complete feature traceability and route-owner agreement; all 143 route IDs; 59 screen specifications and addendum rows; all six Wallet features, routes and screens remaining GATED in R1; 14 ADRs at 3 supported / 8 partial / 3 not supported; 16 threats; all 15 module dependencies and 32 forbidden edges; phase-state consistency; relative-link resolution; conflict markers; stale route counts; and agreement between this README, the handover report and ADR data.

It is **not** a product test. No Phase 1 production application code exists, so nothing here proves runtime behaviour; Phase 0 POC code exists on separate evidence branches. P1-007 inventories 135 planned assurance groups: 81 feature groups (50 SPECIFIED, 31 BLOCKED), 16 threat groups and 38 route tests (NOT RUN). Three repository/document check groups are recorded as executed; zero product/runtime assertions are claimed as executed.

**CI:** Latest exact-PR-head Phase 1 validation: run [48471837615](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48471837615), SUCCESS on `a09bd40852882772216b07a7bca4de5d7ef68dcf`, 81 checks passed, 0 failed; 59/59 browser previews rendered. Artifact [16366407515](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48471837615/artifacts/16366407515). The visual preview run [48389632312](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48389632312) rendered 10 screenshots; see P1-004-E. Latest Phase 0 backend POC run [48094234390](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390) also passed its backend and PostgreSQL/Redis jobs; neither run counts as Phase 1 product-acceptance execution.
