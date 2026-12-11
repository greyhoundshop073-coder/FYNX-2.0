# FYNX 2.0 — P1-001 Release Scope Matrix

**Task:** FYNX-P1-001 — Final product scope and Release 1 matrix
**Phase:** Phase 1 — Product Blueprint and Architecture Lock
**Status:** COMPLETE — OWNER APPROVED (DEC-046, 2026-12-11)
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

**Status: APPROVED BY PROJECT OWNER — 2026-12-11 (DEC-046).** This is the accepted Release 1 planning baseline; later changes require an explicit Decision Log amendment. Coverage check: all 81 current Feature Register IDs are mapped exactly once. The approved distribution is 63 CORE, 14 GATED, 3 LATER and one split CORE/LATER row (AI-005). Money Planner remains excluded under DEC-004. This is a product scope decision, not an implementation authorization, provider approval, legal conclusion or compliance certification. The Feature Register remains the canonical feature-ID inventory; this table is the release-disposition view.

**Disposition meanings**
- **CORE:** required for a coherent first public product release, subject to its own complete requirements, security, QA and operational gates.
- **GATED:** specify and design now, but keep disabled until the named legal/provider/security/operational trigger is met. A disabled or sandbox-only route must not imply a live capability.
- **LATER:** intentionally deferred from the first public release; retain the feature and its ID for a later phase/release.
- **EXCLUDED:** removed from the product scope only by an explicit Project Owner decision. No Feature Register item below is silently excluded. Money Planner remains explicitly excluded under DEC-004.

**Important split-scope rule:** where an existing feature ID combines multiple capabilities, the table states which part is CORE and which part is deferred/gated. P1-002 must split these into atomic requirements without creating duplicate feature IDs. CORE does not mean every sub-capability under that ID ships on day one.

| Feature ID | Domain | Feature group | Recommended disposition | Release boundary / rationale |
|---|---|---|---|---|
| ID-001 | Identity | Registration, login, recovery, sessions | **CORE** | Account creation, sign-in and recovery are foundational. |
| ID-002 | Identity | Personal/business profiles, verification, privacy | **CORE** | Personal/business identity and privacy are needed across all journeys; verification must be evidence-backed. |
| SOC-001 | Social | Feed, posts, media, comments, reactions, follows | **CORE** | The connected social feed is a primary product surface. |
| SOC-002 | Social | Stories, groups, saves, sharing, discovery | **CORE** | Status, groups, saves and sharing are core social journeys; each capability still needs its own acceptance contract. |
| MKT-001 | Marketplace | Home, curated shelves, campaigns, categories | **CORE** | Marketplace discovery and browse are core; paid campaigns/sponsored shelves are excluded from this CORE scope. |
| MKT-002 | Marketplace | Search, filters, sort, recommendations | **CORE** | Search, filters and sorting are needed to find products and shops. |
| MKT-003 | Marketplace | Product details, variants, stock, specifications | **CORE** | Canonical product detail, variants and specifications are core catalogue requirements. |
| MKT-004 | Marketplace | Shops, seller onboarding, seller verification | **CORE** | Seller onboarding and shop identity are required for a multi-vendor marketplace; verification is shown only when approved evidence exists. |
| MKT-005 | Marketplace | Wishlist, collections, recently viewed, compare, price alerts | **LATER** | Wishlist, compare, price alerts and advanced collections can follow the core browse/listing journey. |
| MKT-006 | Marketplace | Product-context buyer/seller messaging | **CORE** | Product-context buyer/seller enquiries connect commerce and messaging without making chat authoritative for price or order state. |
| MKT-007 | Marketplace | Cart, checkout, payment, order confirmation | **GATED** | Specify the full cart/checkout journey now; live payment and order acceptance remain disabled until DEC-017/019/020 and provider/legal gates are satisfied. |
| MKT-008 | Marketplace | Fulfilment, tracking, returns, refunds, disputes | **GATED** | Specify order tracking, returns, refunds and disputes; activate live transaction handling only after provider/legal and operational approval. |
| MKT-009 | Marketplace | Verified reviews, seller centre, inventory, promotions, analytics | **CORE** | Seller Centre, product/inventory and order workspace are core; promotions and advanced analytics are deferred until real data and release need exist. |
| MKT-010 | Marketplace | Canonical product identity shared across Marketplace, Home, business profile, ads, chat, orders and reviews | **CORE** | Canonical product identity is a cross-domain integrity requirement. |
| MKT-011 | Marketplace | Campaign advertising with review, budgets, targeting, payment and metrics | **LATER** | Advertising is later/gated under DEC-038; no ads in private chats, Groups/Communities, Orders/Shop Chats, checkout or payment confirmation. |
| MKT-012 | Marketplace | Fee breakdown, immutable order fee snapshot and seller net accounting | **GATED** | Record the seller-paid fee direction, but do not charge until the rate, tax, provider fee treatment, disclosure and settlement model are approved. |
| MKT-013 | Marketplace | Protected order lifecycle, escrow state machine and dispute-safe release/refund | **GATED** | Specify the protected-order state machine; do not hold, custody, delay or release customer funds without DEC-020 legal/provider approval. |
| MKT-014 | Marketplace | Delivery vs pickup handover, evidence, inspection and completion | **CORE** | Seller-arranged delivery and pickup, evidence and buyer receipt are core product journeys; any funds-release effect remains gated. |
| MKT-015 | Marketplace | Inventory reservation, expiry, cancellation and concurrency protection | **CORE** | Catalogue stock integrity is core; reservation/expiry enforcement must be activated with the approved checkout transaction model. |
| MKT-016 | Marketplace | Provider webhook, verification, refund, transfer and reconciliation | **GATED** | Provider webhooks, refunds, transfers and reconciliation are activated only with the selected and approved provider flow. |
| MSG-001 | Messaging | Canonical one-to-one and group conversations, message requests, attachments, voice notes and conversation membership | **CORE** | Direct/group conversations, requests, attachments and voice notes are core messaging. |
| MSG-002 | Messaging | Delivery/read status, retries, reconnect, search | **CORE** | Delivery/read state, retry, reconnect and search are required for reliable messaging. |
| MSG-003 | Messaging | Voice/video calling | **LATER** | Conventional calling is later/gated under DEC-037; do not expose active call controls. |
| AI-001 | AI | FYNX Assistant, persistent conversations, attachments | **CORE** | FYNX Assistant is a core product domain, subject to privacy, authorization and user-confirmation rules. |
| AI-002 | AI | Contextual writing, captions, product descriptions | **CORE** | Contextual writing and captions are useful core assistance; user reviews before publishing. |
| AI-003 | AI | Shopping and seller assistant | **CORE** | Shopping and seller assistance connects AI to Marketplace; external research must cite sources and actions require confirmation. |
| AI-004 | AI | Voice, AI search, recommendations | **CORE** | AI search and recommendations are core assistance; voice interaction is separately gated by safety, privacy and operating-cost review. |
| AI-005 | AI | AI Studio, history, privacy, usage controls and safety | **CORE / LATER** | History, privacy, usage and safety controls are CORE whenever AI is available; advanced AI Studio/generation capabilities are LATER and require separate scope/provider/IP review. |
| WAL-001 | Wallet | Wallet home, ledger history, receipts | **GATED** | Wallet information/history must not show invented balances; expose only accurate, legally permitted records after ledger/provider design approval. |
| WAL-002 | Wallet | Internal transfers, limits, risk controls | **GATED** | Internal transfers and stored-value movement require legal classification, provider approval, ledger controls and fraud operations. |
| WAL-003 | Wallet | External funding/payouts, disputes, reconciliation | **GATED** | Funding, withdrawal, payout and reconciliation require written provider/legal approval and tested financial controls. |
| CRT-001 | Create | Composer, camera/gallery, drafts, media editing | **CORE** | One Create Studio supports drafts, camera/gallery and destination-specific composition. |
| NTF-001 | Platform | Notifications, preferences, device routing | **CORE** | Notifications and device routing are shared product infrastructure. |
| SRCH-001 | Platform | Universal search across permitted entities | **CORE** | One permission-aware search entry spans supported FYNX entities. |
| SAF-001 | Safety | Report, block, appeal, moderation | **CORE** | Report, block, appeal and moderation are launch safety controls. |
| ADM-001 | Admin | Admin console, roles, audit trail | **CORE** | Role-based administration and audit are required for safe operation. |
| GLO-001 | Platform | Locale, language, currency, timezone | **CORE** | Locale-safe currency/date/time/language behavior is required from the first market. |
| OBS-001 | Platform | Logs, metrics, traces, crash and service health | **CORE** | Logs, metrics, traces and service health are required for safe operation. |
| ID-003 | Identity | Email/phone verification, device/session management, trusted devices, logout all sessions, account recovery and deletion | **CORE** | Verification, sessions, recovery and deletion are account-safety requirements. |
| ID-004 | Profiles | Profile photo/cover, bio, links, privacy, profile completeness, personal/business mode and verification badges | **CORE** | Profiles and personal/business context support social and commerce identity. |
| SOC-003 | Social | Home feed ranking, following/follower lists, friend requests/relationships, profile activity and suggested connections | **CORE** | Following, relationships and feed controls support the Home experience. |
| SOC-004 | Social | Post detail, threaded comments/replies, reactions, saves, reshares, mentions, hashtags and post privacy/audience | **CORE** | Post detail, comments, reactions, mentions and audience controls are core social interactions. |
| SOC-005 | Stories/status | Create/view stories, expiry, audience controls, reactions/replies, viewer list and story privacy | **CORE** | Status is a distinct social format with audience, expiry and privacy controls. |
| SOC-006 | Groups/communities | Create/join groups, public/private membership, roles, invite links, group feed, group chat, moderation and leave/report | **CORE** | Groups and Communities are separate connected destinations; community features require moderation and membership controls. |
| SOC-007 | Social safety | Block/mute/restrict, hide content, comment controls, report posts/profiles and appeals | **CORE** | Blocking, muting, privacy and reporting are launch safety requirements. |
| CRT-002 | Create/media | Camera/gallery permissions, capture, upload progress, drafts, crop, rotate, text overlays and basic image editing | **CORE** | Capture, permissions, upload and editing must use one shared media pipeline. |
| CRT-003 | Create/media | Video capture/upload, trimming, captions, thumbnail selection, playback, compression and upload recovery | **CORE** | Video capture/upload, captions, thumbnails and recovery are core media capabilities; listing videos remain canonical product media. |
| CRT-004 | Create/media | Media library, reuse existing uploads, content processing, transcoding, thumbnails and storage lifecycle | **CORE** | Media reuse, processing, thumbnails and lifecycle are shared platform foundations. |
| MSG-004 | Messaging | Unified Messages Inbox with distinct Chats, Groups, Communities and Orders / Shop Chats destinations; shared permission-aware search, new-message entry, attachments, image/video messages, voice notes and shared media | **CORE** | The Messages inbox must keep Chats, Groups, Communities and Orders/Shop Chats distinct. |
| MSG-005 | Messaging | Group membership/roles, invite/remove, admin controls, mute, pin, search, report and leave; community membership/moderation remains a distinct entity and permission model | **CORE** | Group roles and controls are core; community membership/moderation remains a distinct permission model. |
| MSG-006 | Messaging | Message edit/delete policy, reply/thread, reactions, forwarding, typing/presence and delivery/read receipts | **CORE** | Message edit/delete, reply, reactions, forwarding and receipts require explicit policy and abuse controls. |
| NTF-002 | Notifications | In-app notification centre, unread state, preferences, quiet controls, push delivery and deep-link routing | **CORE** | A unified Activity/Notifications Centre with preferences and authorized deep links is core. |
| NTF-003 | Notifications | Social, chat, marketplace/order, wallet/security and AI task notification types with deduplication | **CORE** | Notification types and deduplication support enabled product areas; wallet events appear only when wallet capability is enabled. |
| SRCH-002 | Search | Global search for people, posts, groups, products, shops and categories with permission-aware results | **CORE** | People, posts, groups, products and shops need unified permission-aware results. |
| SRCH-003 | Search | Search suggestions, recent searches, filters, ranking, typo handling and empty/error states | **CORE** | Suggestions, filters, ranking and safe empty/error states are required for usable search. |
| WAL-004 | Wallet | Wallet onboarding, balance display, currency, transaction detail, receipts and downloadable statements | **GATED** | Wallet onboarding and statements depend on the approved wallet/legal model; no simulated live balance. |
| WAL-005 | Wallet | Deposits/funding, withdrawals/payouts, internal transfers, bill payments where supported, limits and fees | **GATED** | Deposits, withdrawals, transfers and bill payments remain disabled until each supported service is approved. |
| WAL-006 | Wallet | Payment status, reversals, failed/pending states, reconciliation, fraud checks, disputes and support cases | **GATED** | Financial reversals, disputes and reconciliation are required before any live payment capability is activated. |
| SAF-002 | Trust & safety | Complaints/cases, evidence, moderation queues, policy enforcement, appeals and escalation | **CORE** | Case handling, evidence, queues and appeals require staffed operational processes. |
| SAF-003 | Trust & safety | Spam/abuse detection, rate limits, device/session risk, suspicious activity alerts and account protection | **CORE** | Abuse prevention, account protection and suspicious-activity handling are baseline safety controls. |
| ADM-002 | Admin | Admin dashboard, user/profile controls, seller verification, listing moderation and order/dispute support | **CORE** | Staff tools for user/seller/listing/order support require least privilege and audit. |
| ADM-003 | Admin | Announcements, reports, support tooling, role-based access, staff audit logs and sensitive-action approval | **CORE** | Support, announcements and staff controls are core operational capabilities with approval boundaries. |
| ADM-004 | Owner Admin | Private Project Owner console: platform dashboard, user/seller/marketplace/order oversight, financial reporting, moderation, announcements, AI/platform controls and analytics | **CORE** | Private Owner Admin is required for platform oversight; it is not part of consumer navigation. |
| ADM-005 | Owner Admin Security | Owner-level authority, delegated staff RBAC, step-up confirmation, privileged-action approval and immutable audit/access history | **CORE** | Owner authority, delegated staff RBAC, step-up confirmation and immutable audit are security requirements. |
| BIZ-001 | Business | Business profiles, shop identity, staff roles/permissions, shop settings and customer contact channels | **CORE** | Business identity and delegated shop staff roles connect personal and seller activity. |
| BIZ-002 | Business | Seller onboarding, seller centre, product/inventory/order operations and seller support | **CORE** | Seller onboarding and seller operations are central to a multi-vendor marketplace. |
| GLO-002 | Platform | Multiple languages, locale formats, currency display, time zones, country/region settings and RTL readiness | **CORE** | Plan English, Nigerian Pidgin, Hausa, Igbo and Yorùbá with staged translation quality and locale handling; RTL readiness is not a launch promise. |
| REL-001 | Platform | Weak-network behavior, offline/retry queues, upload resume, reconnect and graceful service degradation | **CORE** | Weak-network, offline, retry, resumable upload and reconnect behavior are essential for Nigerian mobile conditions. |
| OBS-002 | Platform | Crash reporting, performance monitoring, logs/traces, alerting, service health and incident audit | **CORE** | Crash/performance monitoring, alerts and incident audit are operational release requirements. |
| PAY-001 | Payments | Payment-provider abstraction, checkout authorization, signed webhooks, idempotency and settlement reconciliation | **GATED** | Provider abstraction, signed webhooks and idempotency are designed before integration; live checkout remains gated. |
| PAY-002 | Payments | Refunds, chargebacks/disputes, transfer reversals, payout reconciliation and financial audit | **GATED** | Refunds, chargebacks, reversals and payout reconciliation must be approved and tested before live transactions. |
| CMP-001 | Compliance | Policy register, jurisdiction/storefront applicability, owners, version monitoring and evidence | **CORE** | Applicable obligations, ownership and evidence must be mapped before release. |
| CMP-002 | Privacy | Consent/policy versioning, data inventory, data-subject requests, deletion orchestration and retention | **CORE** | Consent, data inventory, user rights, deletion and retention must be designed before collecting real user data. |
| CMP-003 | Trust & safety | UGC moderation, report/block, appeals, child-safety escalation and prohibited-content controls | **CORE** | UGC moderation, child-safety escalation and prohibited-content controls are release requirements. |
| CMP-004 | Marketplace compliance | Seller verification, prohibited/restricted product taxonomy, buyer/seller terms, complaints and takedowns | **CORE** | Seller verification, restricted products, buyer/seller terms and takedowns are marketplace release requirements. |
| CMP-005 | Payments compliance | Store billing classification, provider approval, KYC/AML partner controls, webhook audit and reconciliation | **GATED** | Payment compliance controls are mandatory before payment activation; do not enable financial flows until applicability and provider approvals are documented. |
| CMP-006 | AI governance | Provider terms, data-use consent, model registry, safety evaluation, user confirmation and audit | **CORE** | AI provider terms, data-use consent, safety evaluation and user confirmation are required for any AI release. |
| CMP-007 | Vendor governance | SDK/API inventory, privacy manifests, data processing terms, sub-processors, SBOM and risk review | **CORE** | Vendor/SDK inventory, data-processing terms and security/privacy review are required before adoption. |
| CMP-008 | Operational compliance | Incident response, breach notification, support cases, regulator requests and release evidence | **CORE** | Incident response, breach handling, support and regulator-request processes must be ready before launch. |
| CMP-009 | Accessibility | WCAG/platform accessibility targets, audits and assistive-technology regression | **CORE** | Accessibility targets and assistive-technology regression are release requirements. |
| CMP-010 | IP & licensing | Copyright complaints, counter-notices, media/music licences and asset provenance | **CORE** | Copyright/IP complaints, music/media licensing and asset provenance controls are required for UGC/media release. |

**Coverage check:** 81/81 current Feature Register IDs are mapped exactly once. The Project Owner accepted this matrix on 2026-12-11 under DEC-046. P1-001 is COMPLETE — OWNER APPROVED. The matrix does not decide legal/provider questions or authorize implementation of gated capabilities.


## 4. Release composition

### 4.1 Approved counts (DEC-046)

| Disposition | Count | Release treatment |
|---|---:|---|
| CORE | 63 | Required R1 scope, subject to each feature's acceptance and operational gates |
| GATED | 14 | Fully specified, but disabled until the named external/legal/provider/owner gate is satisfied |
| LATER | 3 | Retained in the product plan but deferred beyond initial public release |
| Split CORE/LATER | 1 (AI-005) | AI safety, history, privacy and usage controls are CORE whenever AI is available; advanced AI Studio/generation scope is LATER |
| **Total Feature Register IDs** | **81** | **81/81 mapped exactly once** |

### 4.2 Initial public-release age recommendation

The Project Owner approved an **18+ only initial public-release recommendation** on 2026-12-11 (DEC-046). Before public release, confirm the applicable Nigerian legal position, current Apple App Store and Google Play rules, qualified legal advice and the age-assurance/enforcement design. This approval is not a legal opinion, store approval or certification. Do not permit an age-restricted flow to rely on a client-side-only check.

### 4.3 Release and financial boundaries

CORE does not mean all sub-capabilities under a feature ID are automatically enabled. GATED items must remain server-disabled until their own written approvals and acceptance evidence exist. No live checkout, Wallet funding, custody/escrow, transfer, withdrawal, payout or other regulated financial activity is authorized by DEC-046; DEC-020 and the applicable provider/legal gates remain controlling.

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

1. The 63 CORE / 14 GATED / 3 LATER / one split CORE-LATER (AI-005), and specifically that **R1 ships with commerce
   disabled** (§4.2).
2. That no register ID should move between CORE and LATER before P1-002 begins, since
   P1-002's volume depends on this matrix.
3. Resolution of gaps G-01 to G-05 in `docs/phase1/README.md` §5, particularly the
   missing canonical Phase 1 plan document (G-02).

Project Owner decisions required are listed in
`P1-001-OPEN-OWNER-DECISION-REGISTER.md`; none block P1-002 from proceeding.
