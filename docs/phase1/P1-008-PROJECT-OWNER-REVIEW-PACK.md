# FYNX 2.0 — P1-008 Project Owner Blueprint Review Pack

**Task:** FYNX-P1-008 · **Phase:** 1 — Product Blueprint and Architecture Lock  
**Status:** DONE — review pack prepared and reconciled to current Phase 1 evidence  
**Approval status:** **NOT APPROVED.** This pack does not approve itself. Phase 2 remains **NOT AUTHORIZED**.  
**Working branch:** `appjet` · **Project Lead:** ChatGPT · **Decision maker:** Project Owner

---

## 1. Decisions requested from the Project Owner

Two separate decisions are required, and neither is assumed:

1. **Accept or reject the Phase 1 blueprint** (P1-001 through P1-007), with the two remaining evidence gaps in §10 explicitly considered.
2. **Authorise or withhold Phase 2.** Acceptance of the blueprint does not automatically authorise Phase 2.

The current evidence does **not** justify declaring Phase 1 complete: P1-004 and P1-005 remain PARTIAL. P1-007 is DONE as a Phase 1 traceability and test-blueprint deliverable; its product/runtime tests are correctly scheduled for Phase 2. This pack is a review aid, not an approval record.

## 2. Deliverables and current status

| Work package | Status | Verified deliverables and evidence |
|---|---|---|
| **P1-001** Product scope | **DONE** | 81-feature Release 1 matrix, persona/role matrix, dependency map, market/currency decision and 31-item open-decision register |
| **P1-002** Feature specifications | **DONE** | All 81 Feature Register IDs expanded across P1-002-A…G using the 17-point specification template |
| **P1-003** Navigation and routes | **DONE** | 143 canonical routes; route parentage, entry points, auth, Back, deep links and state restoration; admin routes now carry explicit feature-owner metadata |
| **P1-004** Product and visual design | **PARTIAL** | Mirror-glass design system and 59 normative screen specifications; six dedicated reference-oriented browser layouts; 59 PNGs; all 11 connected journey entry points and Marketplace-specific composition assertions pass (run 48497930402; artifact 16377602087). The six layouts remain structural approximations, not pixel-perfect designs. The supplied reference PDF claims 27 images but contains 18 embedded screenshots, and the binaries are not repository-hosted. Native/runtime, hardware and screen-reader acceptance remain separate |
| **P1-005** Architecture blueprint | **PARTIAL** | 14 ADRs, ERD/data dictionary, API/event contracts and module map. Later Phase 0 POC runs add partial worker, search/queue, migration and observability evidence. Evidence score: 3 supported, 8 partially supported, 3 not supported. DEC-041 / ADR-041 records the Owner-approved mobile direction; remaining ADR recommendations and evidence gates are not thereby approved |
| **P1-006** Security and compliance | **DONE** | 16 threats, trust boundaries, data classification, retention/deletion baseline, AI governance, provider register, 12 gated capabilities and LQ-01…LQ-10 legal questions |
| **P1-007** Feature/route traceability and tests | **DONE** | 81 complete feature rows; 16 threat groups; 38 route-acceptance IDs; 142/143 routes feature-owned with the `SHR-001` exception documented. The 135 planned assurance groups are separated into 81 feature groups (52 SPECIFIED, 29 BLOCKED), 16 threat groups and 38 route tests (NOT RUN). Zero product/runtime assertions are claimed as executed. |
| **P1-008** Owner review pack | **DONE** | This pack is prepared for Project Owner review; it does not constitute acceptance |

**Overall:** six work packages DONE; two PARTIAL (P1-004 and P1-005); zero BLOCKED. DEC-041 settles the mobile framework direction; do not ask the Owner to select Expo vs Flutter again. Phase 1 is not accepted and Phase 2 is not authorised.

**Latest exact-PR-head CI:** [Run 48502917106](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48502917106) — SUCCESS for PR #19 validation; governance and 59-screen rendering jobs both passed, including 59/59 screenshot generation and the configured browser journey assertions. Earlier artifact links remain historical evidence, not a claim of native visual fidelity.

## 3. Release 1 scope

| Disposition | Count | Meaning |
|---|---:|---|
| CORE | 62 | In Release 1 scope, subject to normal implementation and acceptance |
| GATED | 12 | Specified but disabled until the named owner/provider/legal gate is satisfied |
| LATER | 7 | Retained in the register, not in Release 1 |
| EXCLUDED | 0 | No feature ID silently removed; exclusions are recorded at capability level |
| **Total** | **81** | Full Feature Register coverage |

Release 1 is designed around social, messaging, marketplace browse/negotiate, identity and platform services. It must not imply that checkout, custody, wallet funding, withdrawal, transfers, escrow or payouts are available. A read-only wallet shell does not mean money movement is authorised.

## 4. Architecture evidence — actual ADRs and status

The authoritative decision descriptions are in `P1-005-A-ARCHITECTURE-AND-ADRS.md`; the evidence score and source inventory are in `P1-005-D-PHASE0-EVIDENCE-AND-MODULE-MAP.md`; the recommended disposition for every ADR is consolidated in `P1-005-E-ARCHITECTURE-DECISION-RECOMMENDATION.md`.

| ADR | Actual subject | Evidence status | Remaining gap |
|---|---|---|---|
| ADR-001 | Mobile framework and toolchain | **Owner-selected: Expo + React Native + TypeScript (DEC-041 / ADR-041); comparative POC remains PARTIAL** | Focused native modules, Android/iOS builds, deep links, accessibility, localization and device/performance acceptance remain open |
| ADR-002 | Backend framework and modular boundaries | **PARTIALLY SUPPORTED** | NestJS 11.1.6 + default Express adapter + PostgreSQL/Redis POC ran; it does not validate the proposed Fastify + Zod + Drizzle stack or compare HTTP adapters directly |
| ADR-003 | Worker and background-job design | **PARTIALLY SUPPORTED** | Outbox claim/retry/lease recovery, crash-window idempotency, heartbeat, poison handling, replay and retention are tested; production alert/capacity evidence remains open |
| ADR-004 | Database and data ownership | **SUPPORTED** | PostgreSQL 17.6 constraints and contention evidence exist; production sizing and migration tooling remain untested |
| ADR-005 | Module dependencies and cross-module access | **SUPPORTED** | 15-module dependency map and 32 forbidden-edge checks are documented; enforcement in application code remains a Phase 2 task |
| ADR-006 | API conventions and versioning | **PARTIALLY SUPPORTED** | Versioned POC routes exist; public contract tests remain absent |
| ADR-007 | Realtime messaging and event delivery | **PARTIALLY SUPPORTED** | Persistence, membership authorization, idempotency and cursor catch-up evidence exists; WebSocket, push and multi-device sync remain untested |
| ADR-008 | Media upload, storage, processing and deletion | **NOT SUPPORTED** | Media was simulated; signed upload, processing and deletion were not exercised |
| ADR-009 | Search, cache, queue and notification architecture | **PARTIALLY SUPPORTED** | Marketplace trigram search, outbox queue, Redis rate-limit counters and recipient-scoped notification targets exist; universal search, product cache/presence and push delivery remain open |
| ADR-010 | Authentication, authorization and sessions | **STRONGLY SUPPORTED** | POC evidence includes the fixed TOCTOU defect; sliding idle timeout and production key custody remain open |
| ADR-011 | Migration, rollback, backup and recovery | **PARTIALLY SUPPORTED** | Selected migrations and upgrade paths are exercised; full module coverage, rollback and backup/restore drills remain open |
| ADR-012 | Deployment environments and secrets | **NOT SUPPORTED** | No environment/secret-management experiment |
| ADR-013 | Observability: logs, metrics, traces, audit, alerting | **PARTIALLY SUPPORTED** | Structured request-ID logging, safe errors and dead-letter operations exist; metrics, traces, alert delivery and SLO dashboards remain open |
| ADR-014 | CI/CD, artifacts and release controls | **PARTIALLY SUPPORTED** | Multi-job CI with real service containers exists on POC evidence branches; signing, promotion and rollback controls remain untested |

**Phase 0 evidence score:** 3 supported (ADR-004, ADR-005, ADR-010), 8 partially supported (ADR-002, ADR-003, ADR-006, ADR-007, ADR-009, ADR-011, ADR-013, ADR-014), 3 not supported by the POC evidence (ADR-001, ADR-008, ADR-012). DEC-041 / ADR-041 is separately settled by the Project Owner as the mobile direction; that does not convert the comparative POC to complete or approve unrelated ADR recommendations. The NestJS POC must not be represented as proof that Fastify/Drizzle was tested.

The module dependency map is present and internally checked: 15 modules, 32 forbidden dependency edges, six explicit forbidden-edge rules. This closes the documentation gap OD-A5; code-level enforcement is still future implementation work.

## 5. Product and visual design evidence

The approved direction remains premium mirror-glass / pearl-white: restrained surfaces, semantic tokens, subtle depth, strong text contrast, consistent spacing, accessible focus and reduced-motion behaviour. The rejected dark navy/blue-purple direction is not substituted into the design specification.

**Rendered evidence:** the isolated branch `phase1/visual-preview-evidence` renders Home, Discover, Create, Messages and Me at 390×844 and 1440×1000. Playwright produced 10 PNG screenshots, checked active-tab state and horizontal overflow, and verified the Home Like control changes to Liked.

- Evidence record: `P1-004-E-RENDERED-PREVIEW-EVIDENCE.md`
- Workflow: [Run 48375551298](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48375551298)
- Screenshots: [10-image artifact](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48375551298/artifacts/16322425239)

A second specification-derived preview at `docs/phase1/preview/59-screen-preview.html` renders all 59 screen contracts as searchable wireframes. It is a browser review aid, not the native application or a full-fidelity interaction implementation. Neither preview proves device behaviour or screen-reader acceptance. The OPPO A5 CPH2727 remains untested. The agreed Release 1 visual direction remains pearl-white / mirror-glass; OD-39 concerns a separate optional dark appearance policy and does not reopen that settled direction.

## 6. Security, privacy and compliance

The security baseline records 16 threats, six trust boundaries, nine asset classes, C1–C5 data classification, authorization controls, retention/deletion requirements and audit obligations.

No legal, regulatory or provider approval is claimed:
- No payment custody, escrow, wallet funding, withdrawal, transfer or payout approval is assumed.
- No Paystack/provider contract or production payment integration is approved by this pack.
- No NDPC registration/licence, DPO appointment or legal opinion is claimed.
- Apple App Store and Google Play policy decisions remain external requirements.
- LQ-01…LQ-10 remain questions for qualified Nigerian counsel, not legal conclusions.

DEC-020 remains the money-movement gate. The product must not accept, hold or move customer funds until the relevant provider, legal and Owner approvals exist.

## 7. Decisions and external approvals still open

The full register, with options, evidence, dependencies and named decision owners, is `P1-001-OPEN-DECISION-REGISTER.md`. It currently records **31 open decisions**. High-impact items include:

| Decision | Decision owner | Why it remains open |
|---|---|---|
| OD-39 — dark theme/appearance policy | Project Owner | No dark palette approved |
| OD-43 — Expo/React Native vs Flutter | **CLOSED / SUPERSEDED** | Project Owner selected Expo + React Native + TypeScript under DEC-041 / ADR-041 on 2026-12-10. Do not reopen absent new material evidence. |
| OD-A1 — backend framework | Project Lead / Owner as governed | NestJS POC does not validate proposed Fastify/Drizzle stack |
| OD-57 — CI service-container policy | Project Owner | Approval to extend the required test environment is still recorded open; document-only CI is not a database test |
| OD-49 — age policy | Project Owner | Product positioning and restricted-mode decision |
| OD-50 — AI provider/terms | Project Owner + provider | Blocks all five AI features |
| OD-53 — store payment policy for digital goods | Project Owner + platform policy | Must be resolved before checkout work |
| OD-54 — moderation staffing/SLA | Project Owner | A moderation queue needs an operating owner and service level |
| OD-55 — seller verification criteria | Project Owner | Defines what a verified seller badge promises |
| OD-56 — discovery/trend ranking policy | Project Owner | Ranking transparency and product policy |
| OD-48 — log retention | Project Owner / counsel as applicable | Retention schedule needs approval |
| OD-24/25/26 — push, translators, analytics consent | Project Owner + providers | Credentials, language quality and consent policy |
| OD-51/52 — breached-password and error-tracking providers | Project Owner | Vendor and data-processing approval |
| DEC-033/034/036/037/038 | Project Owner | Marketplace inspection, Create flow, fee, calls and advertising decisions |
| LQ-01…LQ-10 | Qualified Nigerian counsel | Legal/regulatory questions remain unanswered |
| DEC-020 — money movement | Project Owner + provider + qualified counsel | No custody, escrow, wallet funding or payouts without approval |

No item above is closed merely because it appears in this pack.

## 8. Principal risks

| Risk | Severity | Existing control / remaining dependency |
|---|---|---|
| Gated money movement is presented as available | High | DEC-020, server-side gate model and 12-ID gate register; provider/legal approval absent |
| Cross-user data access / IDOR | High | Server-authoritative authorization and route inventory; implementation tests remain future work |
| Message or personal data leaks through logs, push or search | High | Data classification, redaction and retention rules; provider/implementation verification remains |
| Oversell or inconsistent stock | High | PostgreSQL constraints/ledger design and concurrency POC evidence; production migrations and runtime tests remain |
| Moderation without staffed operations | High | OD-54 and moderation controls; Owner must define staffing and SLA |
| Unapproved AI or third-party data processing | High | OD-50, consent and provider register; no provider is approved |
| UI is assumed device-ready from written specs | Medium | 59-screen browser preview and six reference-oriented compositions exist; human reference-conformance review, native rendering and OPPO A5 validation remain open |
| Blueprint drifts during implementation | Medium | 81-row traceability matrix, 143-route registry and 61-check CI validator; continue checks at each milestone |

## 9. Phase 2 — proposal only, not authorisation

Phase 2 must not start from this pack. Before the first Phase 2 production commit:
1. Project Owner formally accepts or rejects the Phase 1 blueprint and records any accepted residual gaps.
2. P1-004 and P1-005 have verified closure evidence or explicit Owner-approved residual-risk dispositions.
3. The client/backend stack and required technical ADRs are accepted through the governance process.
4. CI has the approved real PostgreSQL/Redis test environment and product acceptance tests are runnable.
5. Required provider, store-policy, privacy and legal approvals are obtained before their gated capabilities are implemented or enabled.
6. Project Owner separately authorises Phase 2.

A possible implementation order can be prepared after these gates; it is not approved here.

## 10. What is genuinely not done

- **P1-004:** 59 written specifications and 59 browser previews are complete; six primary compositions are reference-oriented approximations. Human reference-conformance review, native rendering, screen-reader pass and OPPO A5 measurement remain separate acceptance gates. OD-39 is an optional dark-appearance policy decision and does not block the settled pearl-white Release 1 direction.
- **P1-005:** architecture blueprint and module map exist; 3 ADRs are supported, 8 partial, 3 unsupported. Mobile framework measurements, backend stack selection, complete search/cache/push, media pipeline, backup/restore, secrets and full observability remain open.
- **P1-007:** DONE as the Phase 1 traceability/test blueprint. It maps 81 feature groups, 16 threat groups and 38 route tests (135 planned assurance groups). Within the 81 feature groups, 52 are SPECIFIED and 29 are BLOCKED; the 38 route tests are NOT RUN. The old 89-entry aggregate (3 executed / 54 specified / 32 blocked) is retired because it combined unlike inventories. **Zero product/runtime acceptance assertions have executed.**
- No native production application is implemented in Phase 1.
- No physical OPPO A5 CPH2727 validation or screen-reader pass has occurred.
- No Owner acceptance, Phase 2 authorisation, payment-provider approval or legal approval is implied.

## 11. Recommendation to the Project Lead

Maintain the current state: Phase 1 is **ACTIVE and NOT ACCEPTED**; P1-001, P1-002, P1-003, P1-006 and P1-007 are DONE; P1-004 and P1-005 remain PARTIAL; Phase 2 remains **NOT AUTHORIZED**. Do not convert documentation checks or a static browser prototype into claims of production readiness. Use the full open-decision register and the evidence records to drive the remaining Owner and external reviews.

## 12. Acceptance checklist for this pack

| Check | State |
|---|---|
| Eight Phase 1 work packages have consistent recorded status | **MET** — six DONE, two PARTIAL |
| All 81 feature IDs are accounted for | **MET** |
| All 143 route IDs are inventoried; 142 feature-owned and one documented exception | **MET** |
| All 59 screen specifications have normative completion rows | **MET** |
| Visual screenshot evidence is recorded with limitations | **MET** — 59 browser previews; six primary reference-oriented compositions; not pixel-perfect/native acceptance |
| Architecture evidence and ADR gaps are stated accurately | **MET** — 3/8/3 Phase 0 evidence score is explicit; DEC-041 mobile direction is Owner-approved; remaining ADR gates are open |
| Security/compliance gates and external approvals are identified | **MET** |
| Product/runtime acceptance tests pass | **NOT MET** — zero executed |
| P1-004 and P1-005 are fully closed | **NOT MET** — remain PARTIAL |
| Project Owner accepts Phase 1 | **NOT DECIDED** |
| Project Owner separately authorises Phase 2 | **NOT DECIDED — Phase 2 remains NOT AUTHORIZED** |

---

## Appendix A — Phase 1 exit checklist

1. Product scope and Release 1 matrix: **MET** (81/81).
2. Feature-by-feature specifications: **MET** (81/81).
3. Navigation and route contract: **MET** (143 routes; canonical route ownership and traceability checks pass).
4. Screen specifications and design system: **PARTIAL** (59 specifications; six reference-oriented layouts and 59 browser screenshots; source image package discrepancy, repository asset hosting, visual review, and separate native/accessibility/device gates remain).
5. Architecture and technical blueprint: **PARTIAL** (module map and evidence reconciliation complete; 3/8/3 ADR evidence score; approvals/gaps remain).
6. Security, privacy and compliance blueprint: **MET as a specification**; no legal/provider approval claimed.
7. Feature/route validation and test blueprint: **DONE** (81 feature groups, 16 threat groups and 38 route tests mapped; zero product/runtime assertions executed, as expected for the Phase 1 blueprint stage).
8. Final handover and Owner review pack: **PREPARED**; Owner acceptance still outstanding.

## Appendix B — Budget and provider assumptions

No paid infrastructure has been provisioned and no provider has been engaged or approved by this pack. Managed PostgreSQL, queue/cache, object storage/CDN, push, email, SMS OTP, AI inference, analytics and crash reporting remain procurement and data-processing decisions. No recurring spend is authorised here.

## Appendix C — Phase 0 evidence references

The Phase 0 evidence inventory and source refs are consolidated in `P1-005-D-PHASE0-EVIDENCE-AND-MODULE-MAP.md` (E1–E10, retrieved across eight repository branches). The evidence includes the NestJS backend POC, PostgreSQL/Redis service-container runs, messaging/auth/reliability findings and cross-workstream records. The evidence supports only the ADR states shown in §4; it does not approve an untested stack or prove production readiness.


> OWNER DECISION — 2026-12-10 (supersedes the earlier NOT APPROVED / NOT AUTHORIZED wording below). The Project Owner has explicitly decided: VISUAL DESIGN: APPROVE. ARCHITECTURE: APPROVE. PHASE 2: AUTHORIZE. The Owner accepts the Phase 1 blueprint on a bounded basis and authorizes Phase 2 — Core Platform Foundation. Phase 1 status is CLOSED — ACCEPTED WITH CARRY-FORWARD GATES. P1-004 and P1-005 remain honestly PARTIAL, not relabelled DONE. Their residuals are accepted only as Phase 2/pre-release gates: (1) reference asset package reconciliation (the supplied PDF contains 18 embedded images, not the 27 stated, and binaries are not yet repository-hosted), human reference-conformance and native rendering; screen-reader and Owner OPPO A5 physical validation; (2) remaining mobile TASK-01–TASK-12 evidence, native dependency/build/navigation/media/messaging/notification/accessibility/localization/performance acceptance; backend media, backup/restore, secrets, observability, migration and operational evidence. These must be tracked to owners and tested before affected feature/release acceptance. The approved design source remains the Owner's pearl-white/mirror-glass references and measured positioning; screenshots are layout/style references only, never a source of fake live users, products, messages, prices, counts or activity. The approved architecture baseline is Expo + React Native + TypeScript; NestJS 11.1.6 with the tested default Express adapter; PostgreSQL as durable source of truth; Redis for justified queue/cache/ephemeral workloads; modular monolith plus worker(s). No Fastify/Drizzle POC validation is claimed. DEC-020 and all legal/provider/store gates remain in force: this authorization does not permit live checkout, custody/escrow, wallet funding, withdrawal, transfers or payouts. Production foundation work is authorized only within Phase 2 scope and governance; do not merge to main or activate regulated capabilities. See DEC-042, DEC-043 and DEC-044 in the canonical Decision Log.