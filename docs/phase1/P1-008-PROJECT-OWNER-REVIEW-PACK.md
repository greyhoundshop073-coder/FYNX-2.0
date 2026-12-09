# FYNX 2.0 — P1-008 Project Owner Blueprint Review Pack

**Task:** FYNX-P1-008 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE — review pack prepared
**Approval status:** **NOT APPROVED.** This pack does not approve itself. Phase 2 is **NOT authorized**.
**Reviewer:** Project Lead (ChatGPT) · **Decision maker:** Project Owner (FYNX Owner)

---

## 1. What you are being asked to do

Read this pack, then make two separate decisions:

1. **Accept or reject the Phase 1 blueprint** (P1-001 through P1-007).
2. **Authorise or withhold Phase 2** — which is a different decision from accepting the blueprint.

Accepting the blueprint does not authorise Phase 2. Phase 2 requires the decisions in §7 to be closed and the
Phase 2 entry criteria in §9 to be met.

---

## 2. Deliverable index — what exists, and what it says

Twenty-nine documents, all in `docs/phase1/`, plus one correction to a canonical document.

| Task | Documents | What it establishes |
| --- | --- | --- |
| **P1-001** | `README`, `STARTUP-DECLARATION`, `P1-001-RELEASE-SCOPE-MATRIX`, `P1-001-FEATURE-DISPOSITION-DETAIL-A/B/C`, `P1-001-PERSONA-AND-ROLE-MATRIX`, `P1-001-RELEASE-DEPENDENCY-MAP`, `P1-001-MARKET-AND-CURRENCY-DECISION`, `P1-001-OPEN-DECISION-REGISTER` | Release scope for all 81 features; 9 personas and 14 roles; dependency ordering; market/currency recommendation; the open-decision register |
| **P1-002** | `P1-002-TEMPLATE-AND-CONVENTIONS`, `P1-002-A` … `P1-002-G` | Every one of the 81 Feature Register IDs expanded to the 17-point buildable template |
| **P1-003** | `P1-003-ROUTE-REGISTRY` | 143 routes with IDs, parentage, entry points, back behaviour, deep links, auth class, restoration rules; 38 route acceptance tests |
| **P1-004** | `P1-004-A-DESIGN-SYSTEM`, `P1-004-B-SCREEN-SPECIFICATIONS`, `P1-004-D-SCREEN-COMPLETION-ADDENDUM` | Mirror-glass/pearl-white design system; 59 screen specifications; normative addendum completing role/auth, actions, data source, accessibility and Back for every screen |
| **P1-005** | `P1-005-A-ARCHITECTURE-AND-ADRS`, `P1-005-B-DATA-AND-API-CONTRACTS` | 14 ADRs, module map, ERD/data dictionary, ~70 endpoint contracts, 16 event topics, risk register |
| **P1-006** | `P1-006-SECURITY-PRIVACY-COMPLIANCE`, `P1-006-A-THREAT-MODEL-AND-DATA`, `P1-006-B-COMPLIANCE-AND-GATES` | 16 threats, 6 trust boundaries, 9 asset classes, C1–C5 classification, retention schedule, AI governance, provider register, LQ-01–LQ-10 legal questions, 12 gated capabilities |
| **P1-007** | `P1-007-A-TRACEABILITY-MATRIX`, `P1-007-B-TEST-BLUEPRINT` | The full requirement→evidence chain; 9 test layers, 5 statuses, 8 release gates |

**Canonical document correction:** `docs/FYNX_ROADMAP.md` was updated so its phase status matches DEC-040
(Phase 0 closed, Phase 1 active). No other canonical document was altered, no governance document was edited,
and no shared contract was changed.

---

## 3. Release scope — the headline numbers

| Disposition | Count | Meaning |
| --- | --- | --- |
| **CORE** (R1) | 62 | Ships in Release 1 with no external gate |
| **GATED** | 12 | Built to the gate, disabled until a named approval exists |
| **LATER** | 7 | Designed, deliberately not in R1 |
| **EXCLUDED** | 0 | No register entry is excluded; exclusions are recorded at capability level (§5 of the release matrix) |
| **Total** | **81** | Every Feature Register ID accounted for, none silently dropped |

**Four things R1 can honestly claim:**

1. Social platform — feed, posts, comments, reactions, follows, short video, profiles.
2. Messaging — one-to-one, group, attachments, delivery/read receipts, product-context threads.
3. Marketplace **browse and negotiate** — catalogue, search, product detail, shops, Seller Centre listings and
   inventory, wishlist, reviews, handover/inspection model.
4. Platform services — notifications, universal search, localisation framework, account security, privacy
   controls, moderation and administration.

**Four things R1 cannot claim, and must not appear to offer:**

1. **Buying.** Cart, checkout, orders, disputes, refunds and payouts are gated. There is no money movement.
2. **Wallet.** Visible, with a structurally zero balance. No funding, withdrawal, transfer, escrow or custody.
3. **AI.** Specified in full, blocked on one provider decision (OD-50).
4. **Full localisation.** Hausa, Igbo and Yoruba are designed into the system; translation is blocked on OD-25.

---

## 4. Architecture — what was decided, and the evidence behind it

Decisions are in `P1-005-A`. The ones that will shape every Phase 2 task:

| ADR | Decision | Grounded in |
| --- | --- | --- |
| ADR-001 | **No framework selected — PROPOSED / EVIDENCE-GATED (OD-43).** Expo/React Native is the *candidate under test*, not an approved choice | **No equivalent Expo/Flutter POC evidence exists**; requires the time-boxed spike defined in `P1-005-A` ADR-001 to close |
| ADR-002 | **Modular monolith** with enforced module boundaries, not microservices | Phase 0 POC: the operational cost of services is not justified at this stage |
| ADR-003 | **PostgreSQL as the single system of record**, with real transactions | Phase 0 evidence that in-memory substitutes hide the defects that matter |
| ADR-004 | **Transactional outbox** for all cross-module events | Phase 0 worker-recovery findings: no dual-write |
| ADR-005 | **Append-only ledger** with deferred zero-sum enforcement | Financial integrity must be provable at the database, not the handler |
| ADR-006 | Server-authoritative authorization on every route, no client-trusted roles | The IDOR class found in Phase 0 |
| ADR-007 | Idempotency keys on every mutating endpoint, scoped by actor | Duplicate-request findings |
| ADR-008 | Signed, short-lived media URLs; no public buckets | Asset exposure risk |
| ADR-009 | Deny-by-default log redaction with an allowlist | A leaked message body cannot be unleaked |
| ADR-010 | Gate state served by the server, never hard-coded in the client | So a closed gate cannot be re-opened by a stale app build |
| ADR-011 | Feature flags per gate, defaulting closed | Same reason, at the config layer |
| ADR-012 | Version-guarded state machines for order and moderation | Concurrent-transition findings |
| ADR-013 | Two-person approval for money and privileged admin actions | Single-actor abuse |
| ADR-014 | CI must provide real PostgreSQL and Redis service containers | Constraint and concurrency tests are meaningless without them |

**The gate rule that follows from ADR-010/011:** the client never decides whether a capability is open. It asks
`/v1/config`, and the server answers. A build shipped today cannot enable a capability the owner has not approved.

---

## 5. Design — the visual direction is preserved, not reinvented

`P1-004-A` and `P1-004-B` implement the approved premium clean mirror-glass / pearl-white direction:

- Restrained metallic surfaces, subtle highlights, high contrast, measured spacing, clear hierarchy.
- Semantic tokens only — no raw hex in components, so the theme is changeable in one place.
- Full state coverage: focus, pressed, selected, disabled, loading, error, empty, offline.
- Light and dark policy defined; reduced-motion behaviour defined.
- Touch targets, font scaling, contrast and focus order specified per screen.

The rejected dark navy / blue-purple direction is **not** present anywhere in the specification.

**Honest limitation:** these are specifications, not rendered screens. No preview build, no screenshot, and no
physical-device verification exists. The OPPO A5 CPH2727 was named as the target device; **no test has been run
on it**, and no dimensions have been invented.

---

## 6. Security and compliance — engineering recommendations, clearly separated from legal determinations

**Established engineering baseline (P1-006-A):** 16 threats with controls and tests; 6 trust boundaries; 9 asset
classes with C1–C5 classification; authorization model with a server-side ownership check on every route;
retention schedule; deletion sequence; audit with append-only database grants.

**Explicitly NOT claimed:**

- No NDPC registration, licence, or approval exists.
- No Data Protection Officer is appointed.
- No payment provider agreement exists.
- No Apple App Store or Google Play approval exists.
- No legal advice has been given or received. LQ-01 through LQ-10 are **open questions for qualified Nigerian
  counsel**, written as questions rather than answers.

**The hardest gate — LQ-05 (custody and payment licensing).** This single legal question keeps eight features
closed: wallet funding, withdrawal, escrow/protected funds, transfers, refunds, seller payouts, and both payment
provider features. It cannot be resolved by engineering. Until counsel answers it, the product must not accept,
hold, or move a naira.

---

## 7. Decisions required from the Project Owner

These are genuine owner-level choices. Work cannot proceed past them by assumption.

| ID | Decision | Blocks | Recommendation |
| --- | --- | --- | --- |
| **OD-49** | Age policy: minimum age and restricted mode | `CMP-006`, `SAF-003`, threat `SEC-T15` | Recommend 18+ for selling, 13+ for browsing with a restricted band; needs owner sign-off because it is a product-positioning choice |
| **OD-50** | AI provider and contract terms | **All five AI features** (`AI-001`–`AI-005`) | Highest-leverage decision in the register — one choice unblocks five features |
| **OD-53** | Store payment policy for digital goods | `MKT-007` onward | Must be settled before any checkout work, not after |
| **OD-55** | Seller verification criteria | `MKT-004`, all selling | Recommend tiered verification; owner decides what "verified" promises users |
| **OD-56** | Discovery/trend ranking policy | `SRCH-002`, feed quality | Recommend a documented, published ranking policy — the alternative is unexplainable reach |
| **OD-54** | Moderation staffing and SLA | `SAF-002`, all safety | A moderation queue with no staff is a liability, not a feature |
| **OD-57** | Approval to modify the CI workflow to add PostgreSQL and Redis service containers | **Every database test** | Required before Phase 2 can produce a single valid DB test result |
| **OD-48** | Log retention period | `OBS-001`, `OBS-002` | Recommend 30 days operational, 24 months audit |
| **OD-24** | Push notification credentials | `NTF-002` | Needed before notifications can be verified |
| **OD-25** | Hausa/Igbo/Yoruba translators | `GLO-001` | Until resolved, R1 must be described as English-only |
| **OD-26** | Analytics and tracking consent model | `CMP-008` | Analytics off by default until decided |
| **OD-51 / OD-52** | Breached-password provider; error-tracking SDK | `ID-001`, `OBS-001` | Either can be deferred without blocking R1 core |

Full register with options, evidence and owners: `P1-001-OPEN-DECISION-REGISTER.md`.

---

## 8. Risks the blueprint surfaces

| # | Risk | Severity | Mitigation in the blueprint |
| --- | --- | --- | --- |
| R-1 | A gated capability is presented as available | **High** | ADR-010/011 server-served gate state; gate-honesty tests (G-6) |
| R-2 | Money bug before LQ-05 resolves | **High** | Ledger has no funded path; balance structurally zero; G-1 gate |
| R-3 | IDOR in a new endpoint | **High** | Route-inventory authorization test fails on any unannotated route |
| R-4 | Message content leaks via logs, push or search | **High** | ADR-009 allowlist redaction; `SEC-T08`; `SRCH-001` excludes messages |
| R-5 | Oversell under concurrency | Medium | `CHECK (on_hand >= 0)` + append-only stock ledger + real-Postgres test |
| R-6 | Localisation claimed but not delivered | Medium | GAP-07 recorded; R1 described as English-only until OD-25 closes |
| R-7 | Reviews claim "verified purchase" with no orders | Medium | GAP-02: unverified reviews in R1, badge only when `MKT-008` opens |
| R-8 | Moderation queue without staff | Medium | OD-54 escalated as a launch precondition |
| R-9 | Blueprint drifts from implementation | Medium | Traceability matrix is bidirectional; orphan check runs each milestone |
| R-10 | Single provider decision stalls five features | Medium | GAP-06 escalated as the highest-leverage decision |

---

## 9. Proposed Phase 2 entry plan

**This is a proposal. The Project Lead reviews it; the Project Owner authorises it. Neither has happened.**

### Preconditions (must be true before the first Phase 2 commit)

1. OD-57 approved so CI can provide real PostgreSQL and Redis service containers.
2. OD-49, OD-50, OD-53, OD-55, OD-56, OD-54 decided or explicitly deferred with a stated consequence.
3. The eight release gates in `P1-007-B` §7 accepted as blocking.

### Proposed Phase 2 sequence

| Step | Scope | Exit evidence |
| --- | --- | --- |
| **P2-001** | Repository scaffold, CI with real PostgreSQL + Redis, route-inventory authorization test, log-redaction test | CI green; inventory test fails correctly on an unannotated route |
| **P2-002** | Identity: registration, login, verification, recovery, sessions, 2FA | `ID-001`–`ID-004` tests green; `SEC-T01/T02/T13` green |
| **P2-003** | Schema and migrations for all modules, with invariant tests | `CHECK (on_hand>=0)`, ledger zero-sum, append-only grants all proven |
| **P2-004** | Social core: feed, posts, comments, reactions, follows, profiles | `SOC-001`–`SOC-004`, `SOC-007` green |
| **P2-005** | Messaging: conversations, messages, receipts, attachments | `MSG-001`, `MSG-002`, `MSG-004` green; `SEC-T03` green |
| **P2-006** | Create Studio: capture, drafts, publish idempotency | `CRT-001`–`CRT-004` green |
| **P2-007** | Marketplace browse: catalogue, search, product detail, shops | `MKT-001`–`MKT-005`, `MKT-010`, `MKT-015` green |
| **P2-008** | Seller Centre: listings, inventory, orders (state machine, gated) | `MKT-009` green; gate-honesty tests green |
| **P2-009** | Platform services: notifications, search, localisation framework, admin, audit | `NTF-*`, `SRCH-*`, `ADM-*` green |
| **P2-010** | Safety and compliance: reporting, moderation, blocking, deletion, export | `SAF-*`, `CMP-002`–`CMP-004`, `CMP-007` green |
| **P2-011** | Design system implementation and the 59 specified screens | Visual baselines committed; automated a11y green |
| **P2-012** | Gate surface verification across every gated feature | Every gate shows its notice; no enabled-looking purchase control |

Gated and later features are built **to their gate** in the step where their domain lands, not deferred to a
separate phase — so the gate is real from the first commit rather than retrofitted later.

---

## 10. What is genuinely not done

Stated plainly, because a review pack that hides its gaps is not a review pack.

1. **No code.** Phase 1 is blueprint work. Nothing is implemented, and Phase 2 is not authorised.
2. **No tests executed.** Over 430 assertions are specified; **zero have run**. `P1-007-B` explains why and what
   would change that.
3. **No rendered UI.** The design system and 59 screens are specifications. No preview, no screenshot.
4. **No device testing.** The OPPO A5 CPH2727 target has not been used.
5. **No accessibility verification.** No screen-reader pass has been performed; only the requirements are written.
6. **No external approval of any kind.** No legal, regulatory, DPO, payment-provider, Apple or Google approval.
7. **Twelve owner decisions are open**, listed in §7.
8. **Delivery-branch limitation.** All Phase 1 commits landed on `appjet` because the workspace checkout is pinned
   to it and the branch selector is a UI control only the Project Owner can operate. The dedicated Phase 1 branch
   `phase1/blueprint-execution` exists but does not contain this work. Switching the selector to that branch and
   asking for a re-sync would move the delivery to the branch governance requires.
9. **No deployment.** Deployment is prohibited in this phase and none was attempted.
10. **Seven gaps** the traceability matrix exposed are recorded in `P1-007-A` §14, not smoothed over.

---

## 11. Recommendation to the Project Lead

The blueprint is internally consistent: 81 features each trace to a route, an API, a data owner, a control and a
test; 143 routes all resolve to a feature with zero orphans; 16 threats each map to a test group. The scope is
honest about what R1 can and cannot claim, and the gate architecture means a capability cannot quietly appear
without an owner decision.

**Recommendation:** accept P1-001 through P1-007 as the Phase 1 blueprint, and **withhold Phase 2 authorisation**
until OD-57 and the six product decisions in §7 are closed. Beginning Phase 2 without real database services in
CI would produce test results that cannot be trusted — which is the exact failure mode Phase 0 identified.

---

## 12. Acceptance checklist for this pack

| # | Item | State |
| --- | --- | --- |
| 1 | All eight Phase 1 tasks delivered with documents, not intentions | ✅ |
| 2 | Release scope covers all 81 Feature Register IDs | ✅ |
| 3 | Traceability is bidirectional with zero orphans | ✅ |
| 4 | Gated features are gated in architecture, not just in prose | ✅ |
| 5 | Legal questions recorded as questions, with no invented conclusions | ✅ |
| 6 | Design direction preserved; rejected direction absent | ✅ |
| 7 | Every unresolved decision has an ID, owner and consequence | ✅ |
| 8 | Phase 2 entry plan proposed, **not** self-authorised | ✅ |
| 9 | Limitations stated: no code, no tests run, no device or a11y verification, no external approvals | ✅ |
| 10 | Pack not self-approved; Project Lead review and Project Owner decision outstanding | ✅ |

---

## Appendix A — Phase 1 exit checklist (canonical plan §8)

Mapped item by item. **No item is marked complete on the Project Owner's behalf.**

| # | Exit condition | State | Evidence / reason |
|---|---|---|---|
| 1 | Every requirement and Feature Register ID has a reviewed disposition | **DONE (awaiting review)** | 81/81 machine-checked, 62 CORE / 12 GATED / 7 LATER / 0 EXCLUDED |
| 2 | Every feature has a buildable specification or an owned decision gate | **DONE (awaiting review)** | 81/81 expanded on the 17-point template; gates in P1-006-B |
| 3 | One canonical navigation and route contract is approved | **DONE (awaiting review)** | 143 routes, decision record NDR-01…NDR-10 in P1-003 Appendix A |
| 4 | Every approved screen has a specification and visual acceptance reference | **PARTIAL** | 59 screens specified, each with role/auth, actions, data source, a11y and Back (`P1-004-D`, machine-checked); **no rendered visual reference exists** |
| 5 | One coherent design system covering responsive, accessibility, localisation | **PARTIAL** | Tokens are PROVISIONAL; measurement requires rendered screens |
| 6 | Mobile/backend architecture selected with evidence and ADRs | **PARTIAL / BLOCKED** | Backend ADRs recorded; **mobile framework blocked** — no Expo/Flutter POC evidence exists |
| 7 | Module/data ownership, ERD, migrations and API/event contracts reviewed | **DONE (awaiting review)** | P1-005-A/B, isolation and versioning appendices |
| 8 | Security, privacy, AI, trust/safety, compliance and vendor controls specified | **DONE (awaiting review)** | P1-006-A/B incl. vendor register and activation matrix |
| 9 | All requirements, routes, APIs, controls, risks, owners and tests traceable | **DONE (awaiting review)** | P1-007-A at 81/81, 0 orphan routes |
| 10 | No competing source-of-truth documents or ownership conflicts | **DONE** | Root duplicate spec reduced to a pointer stub |
| 11 | Risks, external approvals, dependencies, owners and safe disabled states explicit | **DONE (awaiting review)** | LQ-01…LQ-10, OD-24…OD-58 |
| 12 | Project Lead consistency review complete | **NOT RUN** | Requires the Lead |
| 13 | Project Owner explicitly approves Phase 1 closure | **NOT RUN** | Owner decision |
| 14 | Project Owner separately decides on Phase 2 authorisation | **NOT RUN** | Owner decision; never implied by this pack |

**Recommendation: HOLD.** Items 4–6 cannot be closed honestly inside Phase 1 restrictions, because
they require rendered screens and a mobile spike that Phase 1 prohibits. The correct route is either a
narrow Phase 1 addendum authorising a design preview and a framework spike, or explicit acceptance of
the residual gaps.

## Appendix B — Budget and provider assumptions

No paid infrastructure has been provisioned and no provider has been engaged. Assumptions that would
need owner approval before Phase 2: managed PostgreSQL, cache/queue, object storage plus CDN, push,
email, SMS OTP, AI inference, analytics and crash reporting. Every one is a recurring cost; none is
committed. The AI provider choice (`OD-50`) is the largest unbounded cost and blocks `AI-001…AI-005`.

## Appendix C — Phase 0 evidence references and reopened defects

Phase 0 closed under DEC-040. Referenced evidence: the backend technical POC (Workstream 5), the
security/reliability findings, and the CI workflow that provisions PostgreSQL 17.6 and Redis 8.2.1.

**Reopened Phase 0 defect:** the workflow's automatic trigger targets
`poc/phase0-technical-validation`, so the task branch received no exact-head verification. Recorded as
`OD-57`; not fixed here, because changing CI governance requires authorisation.
