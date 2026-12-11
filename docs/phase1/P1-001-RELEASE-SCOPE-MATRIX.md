# FYNX 2.0 — P1-001 Release Scope Matrix

**Task:** FYNX-P1-001 — Final product scope and Release 1 matrix
**Phase:** Phase 1 — Product Blueprint and Architecture Lock
**Status:** DONE — awaiting Project Lead review
**Branch:** `appjet` — the actual workspace checkout (the intended `phase1/blueprint-execution` cannot be selected from the workspace; see QF-06 in `QUALITY-FINDINGS-CLOSURE-REPORT.md`)
**Executed by:** AppJet (primary executor)
**Accountable for acceptance:** Project Lead (ChatGPT); final scope approval: Project Owner (FYNX Owner)
**Basis:** `docs/FYNX_FEATURE_REGISTER.md` (81 IDs — corrected in the baseline reconciliation, see `APPJET_EXECUTION_RECONCILIATION_REPORT.md`), `docs/FYNX_2.0_MASTER_SPECIFICATION.md`, five-tab navigation decision, `docs/FYNX_OLD_RULES_ADOPTION_REGISTER.md`, `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`, `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`, Phase 0 POC evidence, and the Phase 1 assignment.

---

## 1. Purpose

This document assigns exactly one disposition to **every one of the 81 Feature
Register IDs**. It exists so that Phase 2 engineering can begin without guessing what
belongs in Release 1, what is blocked behind an external approval, what is deferred,
and what must never be built.

It does not re-open settled decisions. Where a decision is genuinely unresolved, the
feature is placed conservatively and the question is recorded in
`P1-001-OPEN-OWNER-DECISION-REGISTER.md` rather than guessed.

---

## 2. Disposition definitions (normative)

| Disposition | Definition | Engineering obligation in Phase 2 |
|---|---|---|
| **CORE** | In Release 1 scope. | Must be specified, built, tested and accepted before R1 ships. |
| **GATED** | In the product plan but cannot be enabled without a named external approval (payment provider, regulator, legal opinion, app-store review, or Project Owner go-live). | Full specification and data model now; built behind a server-enforced disabled state; no user-visible capability until the gate opens. |
| **LATER** | Deliberately deferred beyond R1. | Not built in R1. Retained in the register so it cannot silently vanish. Must not be deleted from specifications. |
| **EXCLUDED** | Out of product scope. | Must not be built. Any old-repository implementation of it must be removed, not migrated. |

**Release labels used in this matrix**

- **R1** — Release 1, the Phase 2 build target.
- **R1 (staged)** — in R1 scope but delivered in named stages within R1 (for example, language packs).
- **R1-gated** — specified in R1, disabled at launch.
- **R2** — deferred beyond Release 1.

**Critical rule for GATED features:** a gated feature must never present a purchase,
transfer, funding, withdrawal, payout or escrow action that appears functional. The
client must render the disabled state from a **server-provided capability flag**, never
from a client-side constant. See `P1-001-RELEASE-DEPENDENCY-MAP.md` §4.

---

## 3. Summary disposition matrix — all 81 IDs

Owner abbreviations: `PL` Project Lead/Product · `OWN` Project Owner · `ENG` engineering workstream · `DES` design · `SEC` security & compliance · `OPS` trust & safety operations.

| ID | Feature | Disposition | Release | Accountable owner | Approval gate |
|---|---|---|---|---|---|
| ID-001 | Registration, login, recovery, sessions | CORE | R1 | ENG + SEC | None |
| ID-002 | Personal/business profiles, verification, privacy | CORE | R1 | ENG + DES | None |
| ID-003 | Email/phone verification, device & session management, account recovery and deletion | CORE | R1 | ENG + SEC | None |
| ID-004 | Profile photo/cover, bio, links, completeness, personal/business mode, verification badges | CORE | R1 | ENG + DES | Badge criteria: PL |
| SOC-001 | Feed, posts, media, comments, reactions, follows | CORE | R1 | ENG + DES | None |
| SOC-002 | Stories, groups, saves, sharing, discovery | CORE | R1 | ENG + DES | Stories/groups deferred — see SOC-005/006 |
| SOC-003 | Home feed ranking, follower lists, friend requests, suggested connections | CORE | R1 | ENG | Ranking policy: PL |
| SOC-004 | Post detail, threaded comments, reactions, saves, reshares, mentions, hashtags, audience | CORE | R1 | ENG | None |
| SOC-005 | Stories/status: create, view, expiry, audience, reactions, viewers | LATER | R2 | ENG + DES | Re-entry: OWN |
| SOC-006 | Groups/communities: create, join, membership, roles, invites, group feed, moderation | LATER | R2 | ENG + OPS | Re-entry: OWN |
| SOC-007 | Block/mute/restrict, hide content, comment controls, report, appeals | CORE | R1 | ENG + OPS | None |
| CRT-001 | Composer, camera/gallery, drafts, media editing | CORE | R1 | ENG + DES | None |
| CRT-002 | Camera/gallery permissions, capture, upload progress, crop/rotate/text | CORE | R1 | ENG | None |
| CRT-003 | Video capture/upload, trimming, captions, thumbnail, playback, compression, recovery | CORE | R1 | ENG | None |
| CRT-004 | Media library, reuse, processing, transcoding, thumbnails, storage lifecycle | CORE | R1 | ENG | Storage cost: PL |
| MSG-001 | One-to-one/group chat, requests, attachments, voice notes | CORE | R1 | ENG + DES | None |
| MSG-002 | Delivery/read status, retries, reconnect, search | CORE | R1 | ENG | None |
| MSG-003 | Voice/video calling | LATER | R2 | ENG | Re-entry: OWN |
| MSG-004 | Message requests, inbox filtering, attachments, media, voice notes, shared media | CORE | R1 | ENG | None |
| MSG-005 | Group messaging membership/roles, invite/remove, mute, pin, search, report | LATER | R2 | ENG | Blocked by SOC-006 |
| MSG-006 | Edit/delete policy, reply/thread, reactions, forwarding, typing/presence, receipts | CORE | R1 | ENG | None |
| MKT-001 | Marketplace home, curated shelves, campaigns, categories | CORE | R1 | ENG + DES | None |
| MKT-002 | Search, filters, sort, recommendations | CORE | R1 | ENG | Ranking policy: PL |
| MKT-003 | Product details, variants, stock, specifications | CORE | R1 | ENG + DES | None |
| MKT-004 | Shops, seller onboarding, seller verification | CORE | R1 | ENG + OPS | Verification criteria: PL |
| MKT-005 | Wishlist, collections, recently viewed, compare, price alerts | CORE | R1 | ENG | None |
| MKT-006 | Product-context buyer/seller messaging | CORE | R1 | ENG | None |
| MKT-007 | Cart, checkout, payment, order confirmation | GATED | R1-gated | ENG + OWN | Payment provider + legal |
| MKT-008 | Fulfilment, tracking, returns, refunds, disputes | GATED | R1-gated | ENG + OPS | Refunds need provider + legal |
| MKT-009 | Verified reviews, seller centre, inventory, promotions, analytics | CORE | R1 | ENG | Promotions/analytics → R2 |
| MKT-010 | Canonical product identity across all surfaces | CORE | R1 | ENG | None |
| MKT-011 | Campaign advertising: review, budgets, targeting, payment, metrics | LATER | R2 | PL | Requires billing + MKT-007 |
| MKT-012 | Fee breakdown, immutable order fee snapshot, seller net accounting | GATED | R1-gated | ENG + OWN | Fee policy + provider |
| MKT-013 | Protected order lifecycle, escrow state machine, dispute-safe release/refund | GATED | R1-gated | ENG + SEC | Custody/escrow legal |
| MKT-014 | Delivery vs pickup handover, evidence, inspection, completion | CORE | R1 | ENG + OPS | Fund release: gated |
| MKT-015 | Inventory reservation, expiry, cancellation, concurrency protection | CORE | R1 | ENG | None |
| MKT-016 | Provider webhook, verification, refund, transfer, reconciliation | GATED | R1-gated | ENG + SEC | Payment provider |
| AI-001 | FYNX Assistant, persistent conversations, attachments | CORE | R1 | ENG + SEC | AI provider terms |
| AI-002 | Contextual writing, captions, product descriptions | CORE | R1 | ENG | None |
| AI-003 | Shopping and seller assistant | LATER | R2 | PL | Requires MKT-003 catalogue depth |
| AI-004 | Voice, AI search, recommendations | LATER | R2 | PL | Requires SRCH-001 + provider review |
| AI-005 | AI Studio, history, privacy, usage controls, safety | CORE | R1 | ENG + SEC | Studio surface → R2 |
| WAL-001 | Wallet home, ledger history, receipts | CORE | R1 | ENG | Ledger-only; no custody |
| WAL-002 | Internal transfers, limits, risk controls | GATED | R1-gated | ENG + SEC | Provider + legal |
| WAL-003 | External funding/payouts, disputes, reconciliation | GATED | R1-gated | ENG + SEC | Provider + legal |
| WAL-004 | Wallet onboarding, balance display, currency, transaction detail, statements | CORE | R1 | ENG | Statement export: PL |
| WAL-005 | Deposits/funding, withdrawals/payouts, transfers, bill payments, limits, fees | GATED | R1-gated | ENG + OWN | Provider + regulatory |
| WAL-006 | Payment status, reversals, failed/pending, reconciliation, fraud, disputes | GATED | R1-gated | ENG + SEC | Provider |
| NTF-001 | Notifications, preferences, device routing | CORE | R1 | ENG | Push credentials: PL |
| NTF-002 | In-app notification centre, unread state, preferences, quiet controls, deep links | CORE | R1 | ENG | None |
| NTF-003 | Social, chat, marketplace, wallet/security, AI notification types with deduplication | CORE | R1 | ENG | None |
| SRCH-001 | Universal search across permitted entities | CORE | R1 | ENG | None |
| SRCH-002 | Global search for people, posts, groups, products, shops, categories | CORE | R1 | ENG | Groups → R2 |
| SRCH-003 | Suggestions, recent searches, filters, ranking, typo handling, empty/error states | CORE | R1 | ENG | None |
| SAF-001 | Report, block, appeal, moderation | CORE | R1 | ENG + OPS | None |
| SAF-002 | Complaints/cases, evidence, moderation queues, enforcement, appeals, escalation | CORE | R1 | OPS + ENG | None |
| SAF-003 | Spam/abuse detection, rate limits, device/session risk, suspicious activity alerts | CORE | R1 | ENG + SEC | None |
| ADM-001 | Admin console, roles, audit trail | CORE | R1 | ENG + SEC | None |
| ADM-002 | Admin dashboard, user/profile controls, seller verification, listing moderation, order support | CORE | R1 | OPS + ENG | None |
| ADM-003 | Announcements, reports, support tooling, RBAC, staff audit, sensitive-action approval | CORE | R1 | ENG + SEC | None |
| ADM-004 | Private Project Owner console: platform dashboard, user/seller/marketplace/order oversight, financial reporting, moderation, announcements, AI/platform controls, analytics | CORE | R1 | ENG + SEC | None (DEC-039) |
| ADM-005 | Owner-level authority, delegated staff RBAC, step-up confirmation, privileged-action approval, immutable audit/access history | CORE | R1 | ENG + SEC | None (DEC-039) |
| BIZ-001 | Business profiles, shop identity, staff roles/permissions, shop settings, contact channels | CORE | R1 | ENG | None |
| BIZ-002 | Seller onboarding, seller centre, product/inventory/order operations, seller support | CORE | R1 | ENG | None |
| GLO-001 | Locale, language, currency, timezone | CORE | R1 | ENG | Currency decision: OWN |
| GLO-002 | Multiple languages, locale formats, currency display, time zones, region, RTL readiness | CORE | R1 (staged) | ENG + DES | Language rollout: OWN |
| REL-001 | Weak-network behavior, offline/retry queues, upload resume, reconnect, degradation | CORE | R1 | ENG | None |
| OBS-001 | Logs, metrics, traces, crash and service health | CORE | R1 | ENG | None |
| OBS-002 | Crash reporting, performance monitoring, alerting, service health, incident audit | CORE | R1 | ENG | None |
| PAY-001 | Payment-provider abstraction, checkout authorization, signed webhooks, idempotency, settlement | GATED | R1-gated | ENG + SEC | Provider contract |
| PAY-002 | Refunds, chargebacks/disputes, transfer reversals, payout reconciliation, financial audit | GATED | R1-gated | ENG + SEC | Provider + legal |
| CMP-001 | Policy register, jurisdiction/storefront applicability, owners, version monitoring | CORE | R1 | SEC | Legal review |
| CMP-002 | Consent/policy versioning, data inventory, DSRs, deletion orchestration, retention | CORE | R1 | SEC + ENG | Legal review |
| CMP-003 | UGC moderation, report/block, appeals, child-safety escalation, prohibited content | CORE | R1 | OPS + SEC | Escalation policy: OWN |
| CMP-004 | Seller verification, prohibited/restricted product taxonomy, terms, complaints, takedowns | CORE | R1 | SEC + OPS | Legal review |
| CMP-005 | Store billing classification, provider approval, KYC/AML, webhook audit, reconciliation | GATED | R1-gated | SEC + OWN | Provider + regulator |
| CMP-006 | AI provider terms, data-use consent, model registry, safety evaluation, confirmation, audit | CORE | R1 | SEC + ENG | Provider terms |
| CMP-007 | SDK/API inventory, privacy manifests, DPAs, sub-processors, SBOM, risk review | CORE | R1 | SEC | None |
| CMP-008 | Incident response, breach notification, support cases, regulator requests, release evidence | CORE | R1 | SEC | Legal review |
| CMP-009 | WCAG/platform accessibility targets, audits, assistive-tech regression | CORE | R1 | DES + ENG | None |
| CMP-010 | Copyright complaints, counter-notices, media/music licences, asset provenance | CORE | R1 | SEC + OPS | Legal review |

---

## 4. Release composition

### 4.1 Counts (consistency check)

| Disposition | Count | IDs |
|---|---|---|
| CORE | **62** | all IDs not listed below |
| GATED | **12** | MKT-007, MKT-008, MKT-012, MKT-013, MKT-016, WAL-002, WAL-003, WAL-005, WAL-006, PAY-001, PAY-002, CMP-005 |
| LATER | **7** | SOC-005, SOC-006, MSG-003, MSG-005, MKT-011, AI-003, AI-004 |
| EXCLUDED | **0** | — |
| **Total** | **81** | matches the Feature Register exactly (81 IDs) |

There are **zero EXCLUDED Feature Register IDs**. Every register entry remains part of
the product plan in some form. Exclusions exist at the *capability* level, not the
register level, and are recorded in §5. This is a deliberate finding: the register was
written to preserve optionality, and no Project Owner decision has removed a register
entry. AppJet has not invented an exclusion to make the matrix look decisive.

### 4.2 Release 1 (CORE, 62 features)

Release 1 delivers one connected platform — **Connect. Discover. Trade.** — with the
five-tab shell `Home | Discover | Create | Messages | Me`.

**R1 is complete when a user can:** register and secure an account; build a personal or
business identity and switch modes; post, comment, react, follow and share; discover
people, content and products in one surface; list and manage products as a seller;
message in a product context; search everything they are permitted to see; report,
block and appeal; and be governed by working consent, deletion and audit machinery.

**R1 explicitly ships with commerce disabled by default.** Cart, checkout, payment,
escrow, refunds, fees, transfers, funding, withdrawal and payouts are present as
specified, modelled and gated capability with server-enforced disabled states. R1 is a
trusted social + discovery + catalogue product with a complete seller back office, not
a payments product. This is the single most important scope statement in this document.

### 4.3 Release 1 staged (GLO-002)

R1 ships the localization *framework* plus English. Hausa, Igbo and Yoruba are in R1
scope as named stages, not deferred to R2, because the Project Owner has fixed
Nigerian-language support as a product requirement. Stage order is a Project Lead
decision (see open decision OD-06).

### 4.4 Release 2 (LATER, 7 features)

Stories, groups, group messaging, voice/video calling, campaign advertising, shopping
assistant and AI voice/search/recommendations. Note the coupling: MSG-005 depends on
SOC-006, and AI-003/AI-004 depend on catalogue and search maturity. These are deferred
as coherent clusters, not individually.

### 4.5 Gated cluster (12 features)

All 12 gated features share one external dependency chain rooted in a payment provider
contract and a legal position on custody. They must be designed and modelled in Phase 2
but cannot be enabled. See `P1-001-RELEASE-DEPENDENCY-MAP.md` §4 for the gate chain and
`P1-001-MARKET-AND-CURRENCY-DECISION-RECORD.md` for the market question.

---

## 5. Exclusion register (capability level, not register IDs)

These capabilities are **EXCLUDED** and must not be built. They are listed here because
they appear in the old FYNX repository or in adjacent product discussions and would
otherwise leak back into scope.

| Exclusion | Reason | Authority |
|---|---|---|
| Money Planner | Explicitly excluded by Project Owner; duplicate standalone tool | Project Owner decision, restated in assignment §5.6 |
| Budget calendars / personal finance planning | Part of the Money Planner exclusion | Project Owner |
| Personal task management / to-do tools | Duplicate standalone tool outside Connect/Discover/Trade | Project Owner |
| Duplicate standalone tools of any kind | Violates the one-connected-platform principle | Master specification |
| Advanced visual effects / Face FX | Register guardrail: practical media tools first | Feature Register guardrail |
| Music licensing / in-app music catalogue | Deferred decision; licensing not obtained | Feature Register guardrail |
| Live voice/video calling in R1 | Postponed by register guardrail (see MSG-003 → LATER) | Feature Register guardrail |
| Seller advertising in R1 | Postponed until core marketplace reliable (MKT-011 → LATER) | Feature Register guardrail |
| Advanced business analytics/reporting and automation/scheduling in R1 | Postponed by register guardrail | Feature Register guardrail |
| Any real-money movement in R1 | Gated cluster; no custody, funding, withdrawal, escrow, transfer or payout | Assignment §6 |

**Re-entry rule:** an excluded capability can only return through a new Project Owner
decision recorded in `docs/FYNX_DECISION_LOG.md`. Documentation alone does not re-open
an exclusion.

---

## 6. Preserved product decisions

Restated verbatim in intent so no downstream Phase 1 document contradicts them:

1. FYNX is one connected platform: **Connect. Discover. Trade.**
2. Five tabs: **Home | Discover | Create | Messages | Me.** The five-versus-six-tab
   question is closed and is not reopened in P1-003 or P1-004.
3. **Marketplace is a prominent destination inside Discover**, with contextual entry
   points from Home, product cards, shops, business profiles and notifications.
4. **Seller Centre lives inside Marketplace**, not as a bottom tab.
5. **Money Planner is excluded.**
6. **AI Assistant remains part of the product direction** (AI-001, AI-002, AI-005 CORE).
7. **Wallet remains in the product plan**, but regulated funding, withdrawal, custody,
   escrow, transfers and payouts remain gated.
8. Visual direction is **premium mirror-glass / pearl-white**. The rejected dark
   navy/blue-purple direction is not to be used.
9. **Hausa, Igbo and Yoruba** are required in the localization plan.
10. **Buyer and seller journeys are designed together** — never as separate products.
11. **No isolated buttons or screens** without their complete connected behaviour.
12. The old FYNX app is **reference material only**: classify ADOPT / ADAPT / REJECT /
    INVESTIGATE. Do not copy its UI blindly.

---

## 7. Old-repository adoption classification

The Feature Register marks many entries `V` (mentioned in old repository docs, not
runtime verified). Phase 1 classifies old capability rather than copying it. Full
per-feature classification is in `P1-001-FEATURE-DISPOSITION-DETAIL-*.md`; the summary:

| Classification | Meaning | Example |
|---|---|---|
| **ADOPT** | Old concept is sound; rebuild on the new architecture | ID-001 session model, SOC-001 feed concept |
| **ADAPT** | Keep the user value, change the design or data model | MKT-001 curated shelves → Discover-integrated shelves |
| **REJECT** | Old approach contradicts current decisions | Old five-tab shell with `Chat/Friends/More`; dark navy theme |
| **INVESTIGATE** | Old feature's viability unproven; needs evidence before placement | MKT-016 provider webhook behaviour, MSG-003 calling stack |

No old implementation is migrated as-is. The old Android shell's `More` tab and
`Chat`/`Friends` labels are **REJECTED** in favour of the locked five-tab contract.

---

## 8. Acceptance implications

For Release 1 to be accepted, each CORE feature must have, in Phase 2:

- A buildable specification under P1-002 (all 17 template sections).
- At least one route in the P1-003 canonical registry, or an explicit justification
  that it is a non-navigable capability.
- A screen or defined surface in P1-004, or an explicit non-visual justification
  (for example OBS-001).
- At least one API or event contract in P1-005.
- A security/privacy control entry in P1-006.
- A test case with an owner and status in P1-007.
- Traceability from requirement to evidence.

A CORE feature with no route, no screen and no test case is not accepted, and must be
either specified properly or re-dispositioned by the Project Owner.

GATED features have the additional acceptance rule: **the disabled state is a tested
requirement.** A gated feature that renders an enabled-looking action is a defect, not
an unfinished feature.

---

## 9. What this document does not decide

- The launch market and currency (recommendation in
  `P1-001-MARKET-AND-CURRENCY-DECISION-RECORD.md`; decision is the Project Owner's).
- Fee policy, escrow model or provider selection for the gated cluster.
- Final language rollout order within R1.
- Workstream ownership assignment for each feature (accountable *role* is recorded;
  named human ownership is a Project Lead action — see OD-01).
- Any legal, regulatory or provider conclusion.

---

## 10. Review request

Project Lead is asked to confirm:

1. The 60/12/7/0 disposition split, and specifically that **R1 ships with commerce
   disabled** (§4.2).
2. That no register ID should move between CORE and LATER before P1-002 begins, since
   P1-002's volume depends on this matrix.
3. Resolution of gaps G-01 to G-05 in `docs/phase1/README.md` §5, particularly the
   missing canonical Phase 1 plan document (G-02).

Project Owner decisions required are listed in
`P1-001-OPEN-OWNER-DECISION-REGISTER.md`; none block P1-002 from proceeding.
