# FYNX 2.0 — P1-001 Open Decision Register

**Task:** FYNX-P1-001 · **Phase:** 1 · **Status:** DONE (register open — decisions pending)
**Purpose:** the single place where every unresolved decision is recorded with its owner,
options, recommendation and evidence requirement. Nothing here is decided by AppJet.

**Decision classes:**
- **OWNER** — Project Owner must decide (commercial, legal, brand, scope risk).
- **LEAD** — Project Lead may decide during review (documentation consistency, structure).
- **GATED** — cannot be decided until external evidence exists (legal, provider, store).

**Status values:** OPEN · RECOMMENDED (recommendation issued, not decided) · DECIDED · DEFERRED

---

## A. Market, money and identity

| ID | Question | Class | Options | Recommendation | Evidence needed | Owner |
|---|---|---|---|---|---|---|
| **OD-01** | Launch market for Release 1 | OWNER | (A) Nigeria only · (B) Nigeria + secondary · (C) different single market · (D) defer | **A — Nigeria only** | Named-market evidence in requirements; see `P1-001-MARKET-AND-CURRENCY-DECISION.md` | Project Owner |
| **OD-02** | Launch currency | OWNER | (A) NGN only · (B) NGN + second · (C) defer | **A — NGN, integer minor units** | Follows OD-01 | Project Owner |
| **OD-05** | Where does the gated Wallet appear in R1 navigation? | OWNER | (A) inside Me → Wallet · (B) inside Me → Money section · (C) hidden until gate opens · (D) visible in Discover | **A** — visible but read-only, so the accounting surface is not a surprise later | Product intent for wallet discoverability | Project Owner |
| **OD-06** | How is Marketplace presented inside Discover? | OWNER | (A) persistent sub-tab row inside Discover · (B) pinned entry card · (C) both | **C — both**, so Marketplace is prominent without becoming a sixth bottom tab | Design review of Discover shell | Project Owner + Project Lead |
| **OD-17** | Business identity model | OWNER | (A) business profile attached to one personal account · (B) separate business accounts · (C) org with members | **A for R1**, C modelled for later | Seller/staff product intent | Project Owner |
| **OD-18** | Seller staff seat limits in R1 | OWNER | (A) no staff in R1 · (B) up to N staff · (C) unlimited | **B with a low cap**, so multi-person shops are real but bounded | Commercial model | Project Owner |

---

## B. Scope structure

| ID | Question | Class | Options | Recommendation | Evidence needed | Owner |
|---|---|---|---|---|---|---|
| **OD-03** | Confirm intra-ID splits recorded in P1-001 (e.g. SOC-002 saves/share CORE vs stories/groups LATER; MKT-009 core listing management CORE vs promotions/analytics LATER) without creating new Feature Register IDs | LEAD | (A) accept splits as documented sub-scope · (B) create new register IDs · (C) move whole IDs to LATER | **A** — preserves the 79 authoritative IDs while allowing honest partial scope | Register ownership rule | Project Lead |
| **OD-04** | What counts as acceptable seller verification evidence in R1? | OWNER + GATED | (A) email + phone only · (B) + business document upload · (C) + manual review of ID | **B** — document upload with manual queue, no automated ID checks | Legal review of what may be collected/stored (CMP-004) | Project Owner + legal |
| **OD-11** | Is the commerce gate a global flag or per-region? | LEAD | (A) global · (B) per-region · (C) per-feature | **C — per-feature, all default off** | Rollout intent | Project Lead |
| **OD-12** | Can reviews/ratings be shown while checkout is gated? | OWNER | (A) yes, with "verified purchase" unavailable · (B) no reviews until gate opens · (C) reviews from completed handovers only | **C** — reviews tied to a real completed handover, so no fabricated trust | Trust model intent | Project Owner |
| **OD-13** | Marketplace fee policy (when gate opens) | OWNER + GATED | (A) no fee · (B) flat % · (C) tiered · (D) undecided | **Defer** — but fee snapshot field (`MKT-012`) must exist in the data model regardless | Commercial model + provider terms | Project Owner |
| **OD-14** | Inspection window for returns (when gate opens) | OWNER + GATED | (A) fixed hours · (B) seller-set within bounds · (C) category-based | **C** — category-based, since electronics and clothing differ materially | Policy + dispute model | Project Owner |
| **OD-15** | AI provider selection | OWNER + GATED | (A) single hosted provider · (B) multi-provider abstraction · (C) self-hosted | **B** — abstraction with one initial provider | Provider terms, data-use position (CMP-006) | Project Owner |
| **OD-16** | Anonymous public product preview? | OWNER | (A) no — sign-in required · (B) read-only preview with limits · (C) fully public | **B** — helps discovery, bounded by rate limits | Growth intent vs privacy | Project Owner |

---

## C. Content, ranking and policy

| ID | Question | Class | Options | Recommendation | Evidence needed | Owner |
|---|---|---|---|---|---|---|
| **OD-07** | Feed ranking policy for R1 | OWNER | (A) reverse-chronological only · (B) lightweight relevance · (C) full engagement ranking | **B** — transparent signals, no dark patterns, explainable | Product ethics stance | Project Owner |
| **OD-08** | Paid placement in search/marketplace during R1 | OWNER | (A) none · (B) clearly labelled promoted slots | **A** — none in R1; paid ranking needs disclosure policy first | Disclosure/regulatory question (CMP-001) | Project Owner |
| **OD-09** | Video length and size limits in R1 | LEAD | (A) short-form only (e.g. ≤60s) · (B) longer · (C) defer | **A** — short-form, matches SOC-003 scope | Storage/bandwidth cost model | Project Lead |
| **OD-10** | Statement export format and retention (WAL-004) | OWNER + GATED | (A) on-demand CSV/PDF, no long retention · (B) retained archives | **A** — generate on demand | Data-minimisation position (CMP-002) | Project Owner |
| **OD-19** | May moderators read private message content when a report includes it? | OWNER + GATED | (A) never · (B) only the reported fragment, with user notice · (C) full conversation access | **B** — narrowest access that allows adjudication | Privacy/legal review (CMP-002) | Project Owner + legal |
| **OD-20** | Can users mute security/account notifications? | OWNER | (A) no — security notices always delivered · (B) yes | **A** — security notices are non-optional | Account-safety stance | Project Owner |
| **OD-21** | Are private messages ever ranked or recommended? | OWNER | (A) never · (B) request-folder ranking only | **A** — inbox is chronological; only message *requests* may be filtered | Trust stance | Project Owner |
| **OD-27** | Child-safety escalation path | GATED | — | Document the escalation requirement; do **not** invent a legal reporting duty or timeline | Legal input | Project Owner + legal |
| **OD-28** | Restricted-product taxonomy source | OWNER + GATED | (A) FYNX-authored list · (B) adopt an existing taxonomy · (C) per-market legal list | **A for R1** as a starting policy, reviewed against legal input | Legal review | Project Owner + legal |

---

## D. Operations, reliability and localization

| ID | Question | Class | Options | Recommendation | Evidence needed | Owner |
|---|---|---|---|---|---|---|
| **OD-22** | Moderation/support response-time targets | OWNER | (A) publish targets · (B) internal targets only · (C) none | **B for R1**, publish once staffing is known | Staffing model | Project Owner |
| **OD-23** | Language completeness for Hausa/Igbo/Yoruba in R1 | OWNER | (A) full UI translation · (B) key journeys translated · (C) English only at launch, others later | **B** — core journeys + safety/legal strings, never machine-only for legal text | Translation capacity; this contradicts nothing settled | Project Owner |
| **OD-24** | Log retention period | OWNER + GATED | (A) short (e.g. 30 days) · (B) 90 days · (C) longer | **A** with security-relevant logs retained longer | Legal/retention input (CMP-002) | Project Owner + legal |
| **OD-25** | Crash/analytics SDK data handling | OWNER + GATED | (A) first-party only · (B) third-party with minimisation · (C) none | **B** with a strict field allow-list | Vendor due diligence (CMP-007) | Project Owner + legal |
| **OD-26** | Retention periods per data class | GATED | — | Table proposed in P1-006; each period needs legal confirmation | Legal input | Project Owner + legal |
| **OD-29** | Breach-notification timelines | GATED | — | Requirement documented; **no timeline asserted** | Legal input | Project Owner + legal |
| **OD-30** | Accessibility conformance target | OWNER | (A) WCAG 2.2 AA · (B) partial · (C) none | **A** — AA as the engineering target | Brand/legal position | Project Owner |
| **OD-31** | Copyright/takedown process | OWNER + GATED | (A) in-product notice + queue · (B) email only · (C) none | **A** — mechanism exists even if the legal policy is pending | Legal input | Project Owner + legal |

---

## E. Governance and documentation gaps (raised by this work)

| ID | Question | Class | Finding | Recommendation | Owner |
|---|---|---|---|---|---|
| **OD-G1** | `docs/research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md` (the assignment's named canonical guide) **does not exist** in the repository on `main`, `appjet` or `project-lead/phase1-blueprint-planning` | LEAD | Confirmed absent by direct file read and branch listing | Either supply the file or accept this Phase 1 deliverable set (`docs/phase1/`) as the authoritative execution record | Project Lead |
| **OD-G2** | `docs/FYNX_DECISION_LOG.md` ends at **DEC-029**. The assignment states Phase 0 closed under **DEC-040** | LEAD | Confirmed; DEC-030..DEC-040 absent | Append the missing decisions, or record the phase-state change as a new decision so the log matches reality | Project Lead |
| **OD-G3** | `docs/FYNX_ROADMAP.md` still states Phase 0 IN_PROGRESS / Phase 1 NOT_STARTED | LEAD | Confirmed stale | Corrected in this branch with an explicit amendment note (no decision text invented) | Project Lead |
| **OD-G4** | Two master specifications exist: `FYNX_2.0_MASTER_SPECIFICATION.md` (root) and `docs/FYNX_2.0_MASTER_SPECIFICATION.md` | LEAD | Confirmed duplicate | Designate `docs/` as canonical; root becomes a pointer | Project Lead |
| **OD-G5** | `docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md` self-describes as "not locked" while the five-tab shell is settled | LEAD | Confirmed contradiction | P1-003 supersedes it as the locked route contract | Project Lead |

---

## F. Decisions already settled — do not reopen

Recorded so no future contributor treats them as open:

1. Product promise: **Connect. Discover. Trade.**
2. Five bottom tabs: **Home | Discover | Create | Messages | Me.**
3. Marketplace is a **prominent destination inside Discover**, with contextual entry points elsewhere.
4. Seller Centre lives **inside Marketplace**, never as a bottom tab.
5. **Money Planner is excluded** from the product.
6. AI Assistant **remains** part of the product direction.
7. Wallet **remains planned**; funding, withdrawal, custody, escrow, transfers and payouts are **gated**.
8. Visual direction: **premium mirror-glass / pearl-white**. The dark navy/blue-purple direction is **rejected**.
9. Hausa, Igbo and Yoruba are **required** in the localization plan.
10. Buyer and seller journeys are designed **together**.
11. No isolated buttons or screens — every control has its complete connected behaviour.
12. The old FYNX app is **reference only**; classify ADOPT/ADAPT/REJECT/INVESTIGATE.

---

13. Release 1 scope matrix: **81/81 Feature Register IDs approved** under DEC-046 (2026-12-11): 63 CORE, 14 GATED, 3 LATER and one split CORE/LATER (AI-005).
14. Initial public-release age recommendation: **18+ only** approved under DEC-046 (2026-12-11), subject to applicable Nigerian law, current Apple/Google policies, qualified legal review and server-side age-assurance acceptance. This does not close the legal/store gate.

## G. Open decisions and carry-forward gates

Ordered by blocking impact. Everything else can proceed under documented assumption.

| Priority | ID | Why it blocks |
|---|---|---|
| 1 | **OD-01 / OD-02** | Market and currency shape every money and locale contract |
| 2 | **OD-03** | Determines whether the scope matrix is final |
| 3 | **OD-06 / OD-05** | Determine Discover and Me navigation structure (P1-003) |
| 4 | **OD-17 / OD-18** | Determine identity and permission model (P1-002, P1-006) |
| 5 | **OD-12** | Determines whether reviews exist in R1 |
| 6 | **OD-23** | Determines localization scope and effort |
| 7 | **OD-30** | Determines the accessibility acceptance bar |
| 8 | **OD-19 / OD-24 / OD-26** | Determine privacy controls and retention design |

**Non-blocking for Phase 1:** OD-13, OD-14, OD-15, OD-27, OD-28, OD-29, OD-31 — all sit
behind the commerce gate or require legal input that Phase 1 does not need in order to
produce a correct specification of the *disabled* state.
