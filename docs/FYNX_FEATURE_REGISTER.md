# FYNX 2.0 — Initial Feature Register
Status: **81 feature IDs**. Release placement is approved under **DEC-046 (2026-12-11)** and recorded in `docs/phase1/P1-001-RELEASE-SCOPE-MATRIX.md`: **63 CORE, 14 GATED, 3 LATER and one split CORE/LATER feature (AI-005)**. All 81 IDs are mapped exactly once. Money Planner remains EXCLUDED under DEC-004 and carries no Feature Register ID. The per-row `Status` column below records the **original inventory** state (Proposed / Open / gated) and is retained unchanged for traceability — it is **not** the release disposition. V means mentioned in old repository documentation, not runtime verified.

**Phase placement amendment — DEC-051 (2026-12-20):** The Owner's P3 assignment brings core journeys for MSG-001/002/004–006, NTF-001–003, SRCH-001–003, MKT-001–006, the core Seller Centre/listing/inventory sub-scope of MKT-009, MKT-010 and BIZ-001–002 into active P3 tasks P3-008/P3-009/P3-010. This changes sequencing only; DEC-046 release dispositions are unchanged. Calls (MSG-003), live transactions, checkout, escrow/protected funds, Wallet operations, advertising, advanced analytics and provider-dependent push/media remain gated or later. See `docs/phase3/FYNX_P3_COMPLETE_MOBILE_APPLICATION_DELIVERY.md`.

| ID | Domain | Feature groups | Status |
|---|---|---|---|
| ID-001 | Identity | Registration, login, recovery, sessions | Proposed |
| ID-002 | Identity | Personal/business profiles, verification, privacy | Proposed / V |
| SOC-001 | Social | Feed, posts, media, comments, reactions, follows | Proposed / V |
| SOC-002 | Social | Stories, groups, saves, sharing, discovery | Open / V |
| MKT-001 | Marketplace | Marketplace Home, curated shelves, campaigns, categories | Proposed |
| MKT-002 | Marketplace | Search, filters, sort, recommendations | Proposed |
| MKT-003 | Marketplace | Product details, variants, stock, specifications | Proposed |
| MKT-004 | Marketplace | Shops, seller onboarding, seller verification | Proposed |
| MKT-005 | Marketplace | Wishlist, collections, recently viewed, compare, price alerts | Proposed |
| MKT-006 | Marketplace | Product-context buyer/seller messaging | Proposed |
| MKT-007 | Marketplace | Cart, checkout, payment, order confirmation | Open |
| MKT-008 | Marketplace | Fulfilment, tracking, returns, refunds, disputes | Open |
| MKT-009 | Marketplace | Verified reviews, seller centre, inventory, promotions, analytics | Proposed |
| MKT-010 | Marketplace | Canonical product identity shared across Marketplace, Home, business profile, ads, chat, orders and reviews | Proposed |
| MKT-011 | Marketplace | Campaign advertising with review, budgets, targeting, payment and metrics | Open |
| MKT-012 | Marketplace | Fee breakdown, immutable order fee snapshot and seller net accounting | Open |
| MKT-013 | Marketplace | Protected order lifecycle, escrow state machine and dispute-safe release/refund | Open / V |
| MKT-014 | Marketplace | Delivery vs pickup handover, evidence, inspection and completion | Proposed / V |
| MKT-015 | Marketplace | Inventory reservation, expiry, cancellation and concurrency protection | Proposed / V |
| MKT-016 | Marketplace | Provider webhook, verification, refund, transfer and reconciliation | Open / V |
| MSG-001 | Messaging | One-to-one/group chat, requests, attachments, voice notes | Proposed / V |
| MSG-002 | Messaging | Delivery/read status, retries, reconnect, search | Proposed / V |
| MSG-003 | Messaging | Voice/video calling | Open / V |
| AI-001 | AI | FYNX Assistant, persistent conversations, attachments | Agreed / V |
| AI-002 | AI | Contextual writing, captions, product descriptions | Proposed / V |
| AI-003 | AI | Shopping and seller assistant | Proposed |
| AI-004 | AI | Voice, AI search, recommendations | Proposed / V |
| AI-005 | AI | AI Studio, history, privacy, usage controls and safety | Open / V |
| WAL-001 | Wallet | Wallet home, ledger history, receipts | Proposed / V |
| WAL-002 | Wallet | Internal transfers, limits, risk controls | Open / V |
| WAL-003 | Wallet | External funding/payouts, disputes, reconciliation | Open / V |
| CRT-001 | Create | Composer, camera/gallery, drafts, media editing | Proposed / V |
| NTF-001 | Platform | Notifications, preferences, device routing | Proposed / V |
| SRCH-001 | Platform | Universal search across permitted entities | Proposed / V |
| SAF-001 | Safety | Report, block, appeal, moderation | Proposed / V |
| ADM-001 | Admin | Admin console, roles, audit trail | Proposed / V |
| GLO-001 | Platform | Locale, language, currency, timezone | Proposed |
| OBS-001 | Platform | Logs, metrics, traces, crash and service health | Proposed |

Every feature must follow FYNX_ENGINEERING_AND_DELIVERY_RULES.md, FYNX_UI_NAVIGATION_INTERACTION_RULES.md and FYNX_SECURITY_PRIVACY_AI_RULES.md. Each feature must be expanded using the full feature specification template in the master specification. Old-repository mentions are not proof of working functionality.

## Expanded feature inventory — all product sessions
The entries below ensure the register covers the complete product, not only the latest Marketplace and AI discussions. These are planned capabilities; release priority and implementation status must be tracked separately. Release placement is recorded in `docs/phase1/P1-001-RELEASE-SCOPE-MATRIX.md`; the `Status` values below remain the original inventory state.

| ID | Domain | Feature groups | Status |
|---|---|---|---|
| ID-003 | Identity | Email/phone verification, device/session management, trusted devices, logout all sessions, account recovery and deletion | Proposed |
| ID-004 | Profiles | Profile photo/cover, bio, links, privacy, profile completeness, personal/business mode and verification badges | Proposed |
| SOC-003 | Social | Home feed ranking, following/follower lists, friend requests/relationships, profile activity and suggested connections | Proposed |
| SOC-004 | Social | Post detail, threaded comments/replies, reactions, saves, reshares, mentions, hashtags and post privacy/audience | Proposed |
| SOC-005 | Stories/status | Create/view stories, expiry, audience controls, reactions/replies, viewer list and story privacy | Proposed / V |
| SOC-006 | Groups/communities | Create/join groups, public/private membership, roles, invite links, group feed, group chat, moderation and leave/report | Proposed / V |
| SOC-007 | Social safety | Block/mute/restrict, hide content, comment controls, report posts/profiles and appeals | Proposed |
| CRT-002 | Create/media | Camera/gallery permissions, capture, upload progress, drafts, crop, rotate, text overlays and basic image editing | Proposed / V |
| CRT-003 | Create/media | Video capture/upload, trimming, captions, thumbnail selection, playback, compression and upload recovery | Proposed / V |
| CRT-004 | Create/media | Media library, reuse existing uploads, content processing, transcoding, thumbnails and storage lifecycle | Proposed |
| MSG-004 | Messaging | Message requests, inbox filtering, attachments, image/video messages, voice notes and shared media | Proposed / V |
| MSG-005 | Messaging | Group membership/roles, invite/remove, admin controls, mute, pin, search, report and leave group | Proposed / V |
| MSG-006 | Messaging | Message edit/delete policy, reply/thread, reactions, forwarding, typing/presence and delivery/read receipts | Proposed / V |
| NTF-002 | Notifications | In-app notification centre, unread state, preferences, quiet controls, push delivery and deep-link routing | Proposed |
| NTF-003 | Notifications | Social, chat, marketplace/order, wallet/security and AI task notification types with deduplication | Proposed |
| SRCH-002 | Search | Global search for people, posts, groups, products, shops and categories with permission-aware results | Proposed |
| SRCH-003 | Search | Search suggestions, recent searches, filters, ranking, typo handling and empty/error states | Proposed |
| WAL-004 | Wallet | Wallet onboarding, balance display, currency, transaction detail, receipts and downloadable statements | Proposed |
| WAL-005 | Wallet | Deposits/funding, withdrawals/payouts, internal transfers, bill payments where supported, limits and fees | Open / V |
| WAL-006 | Wallet | Payment status, reversals, failed/pending states, reconciliation, fraud checks, disputes and support cases | Proposed |
| SAF-002 | Trust & safety | Complaints/cases, evidence, moderation queues, policy enforcement, appeals and escalation | Proposed |
| SAF-003 | Trust & safety | Spam/abuse detection, rate limits, device/session risk, suspicious activity alerts and account protection | Proposed |
| ADM-002 | Admin | Admin dashboard, user/profile controls, seller verification, listing moderation and order/dispute support | Proposed |
| ADM-003 | Admin | Announcements, reports, support tooling, role-based access, staff audit logs and sensitive-action approval | Proposed |
| ADM-004 | Owner Admin | Private Project Owner console: platform dashboard, user/seller/marketplace/order oversight, financial reporting, moderation, announcements, AI/platform controls and analytics | Proposed |
| ADM-005 | Owner Admin Security | Owner-level authority, delegated staff RBAC, step-up confirmation, privileged-action approval and immutable audit/access history | Proposed |
| BIZ-001 | Business | Business profiles, shop identity, staff roles/permissions, shop settings and customer contact channels | Proposed |
| BIZ-002 | Business | Seller onboarding, seller centre, product/inventory/order operations and seller support | Proposed |
| GLO-002 | Platform | Multiple languages, locale formats, currency display, time zones, country/region settings and RTL readiness | Proposed |
| REL-001 | Platform | Weak-network behavior, offline/retry queues, upload resume, reconnect and graceful service degradation | Proposed |
| OBS-002 | Platform | Crash reporting, performance monitoring, logs/traces, alerting, service health and incident audit | Proposed |
| PAY-001 | Payments | Payment-provider abstraction, checkout authorization, signed webhooks, idempotency and settlement reconciliation | Open |
| PAY-002 | Payments | Refunds, chargebacks/disputes, transfer reversals, payout reconciliation and financial audit | Open |

## Compliance and governance feature groups

| ID | Domain | Feature groups | Status |
|---|---|---|---|
| CMP-001 | Compliance | Policy register, jurisdiction/storefront applicability, owners, version monitoring and evidence | Proposed |
| CMP-002 | Privacy | Consent/policy versioning, data inventory, data-subject requests, deletion orchestration and retention | Proposed |
| CMP-003 | Trust & safety | UGC moderation, report/block, appeals, child-safety escalation and prohibited-content controls | Proposed |
| CMP-004 | Marketplace compliance | Seller verification, prohibited/restricted product taxonomy, buyer/seller terms, complaints and takedowns | Proposed |
| CMP-005 | Payments compliance | Store billing classification, provider approval, KYC/AML partner controls, webhook audit and reconciliation | Open / gated |
| CMP-006 | AI governance | Provider terms, data-use consent, model registry, safety evaluation, user confirmation and audit | Proposed |
| CMP-007 | Vendor governance | SDK/API inventory, privacy manifests, data processing terms, sub-processors, SBOM and risk review | Proposed |
| CMP-008 | Operational compliance | Incident response, breach notification, support cases, regulator requests and release evidence | Proposed |
| CMP-009 | Accessibility | WCAG/platform accessibility targets, audits and assistive-technology regression | Proposed |
| CMP-010 | IP & licensing | Copyright complaints, counter-notices, media/music licences and asset provenance | Proposed |

Every CMP feature follows `FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`; the register is not a substitute for legal advice or provider approval.

## Explicit scope guardrails carried from prior planning
- Keep Wallet in scope: balance/history, receipts, and provider-supported funding, withdrawals, transfers and bill payments subject to legal/provider approval.
- Exclude Money Planner, budget calendars, personal task management and duplicate standalone tools.
- Keep first media tools practical: camera/gallery, crop/rotate/text, basic video trimming and captions. Advanced effects/Face FX and music/licensing are later decisions.
- Postpone conventional voice/video calls unless a later release decision changes; do not confuse these with AI voice/realtime assistant capabilities.
- Postpone seller advertising, advanced business analytics/reports and automation/scheduling until the core marketplace and seller journeys are reliable.
- Stories, groups, unified notifications, global search and basic delivery tracking are part of the product plan and must not disappear simply because a different module is being discussed.


## Screen and route traceability
The detailed screen/route catalogue and feature-to-journey behavior are in FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md. Use the existing feature IDs above; do not create duplicate feature IDs for every button or route. At minimum, maintain this crosswalk:

| Feature IDs | Primary screen/route families |
|---|---|
| ID-001–ID-004 | AUTH routes, Me/Profile, Edit Profile, Settings/Security |
| SOC-001–SOC-007 | Home, Post Detail, Comments, Reactions, Story Viewer/Composer, Public Profile, Groups and Safety |
| CRT-001–CRT-004 | Create Studio, Gallery, Edit & Compose, Drafts, Product Listing Composer |
| MSG-001–MSG-006 | Messages Inbox, Requests, Open Chat, Attachments, Voice Notes, Group Chat/Info, Call route if approved |
| NTF-001–NTF-003 | Notifications Centre, Notification Preferences, deep-link fallback |
| SRCH-001–SRCH-003 | Universal Search, Suggestions, Search Results, Discover filters |
| MKT-001–MKT-006, MKT-009–MKT-010 | Marketplace Home, Category/Search, Product Details, Shopfront, Seller Centre, Wishlist/Collections, Product-linked Chat |
| MKT-007–MKT-008, MKT-012–MKT-016, PAY-001–PAY-002 | Cart, Addresses, Fulfillment, Checkout, Payment, Orders, Delivery/Inspection, Disputes, Refunds, Payout and reconciliation (provider/legal gated) |
| BIZ-001–BIZ-002 | Public Shopfront, Seller Onboarding, Seller Centre, Shop Settings and team roles |
| AI-001–AI-005 | AI Assistant, History, AI Search/Compare, Seller Assistance and AI Controls |
| WAL-001–WAL-006 | All Wallet capabilities GATED in R1; no Wallet UI, balance, ledger, receipt, statement or money movement |
| SAF-001–SAF-003, ADM-001–ADM-005 | Report/Block/Appeal, staff Admin Web routes and private Owner Admin console with owner-only authority |
| GLO-001–GLO-002, REL-001, OBS-001–OBS-002, CMP-001–CMP-010 | Shared settings, offline/retry, accessibility, observability, compliance and operations |

A route is not a feature-completion claim. The owning feature still requires full user outcome, data/API, authorization, failure behavior, notifications/analytics where appropriate, tests and evidence.

## Legacy-to-FYNX 2.0 traceability appendix — Phase 0 reconciliation (2026-12-08)

**Purpose:** Close the traceability gap identified by P0-001 by connecting legacy product requirements to the existing FYNX 2.0 feature IDs. This appendix does not import old implementation or old UI as the new design baseline.

**Disposition meanings**
- **ADOPT** — carry the product requirement forward, subject to the FYNX 2.0 feature specification and current approval.
- **ADAPT** — retain the user value, but redesign the journey, interface, architecture or policy for FYNX 2.0.
- **REJECT** — explicitly excluded from current FYNX 2.0 scope or not accepted as an automatic carry-forward.
- **INVESTIGATE** — preserve as reference material until the named owner supplies evidence and a decision.
- A disposition is not proof that the feature is implemented, release-approved, legally permitted or ready for production.

| Legacy capability / lesson | FYNX 2.0 feature IDs | Disposition | Phase 0 finding, owner and acceptance boundary |
|---|---|---|---|
| Registration, authentication, account recovery, profile and privacy | ID-001–004 | ADAPT | Retain the identity/profile requirements, but use the newly approved FYNX 2.0 journey, session/security model and privacy design. Product/UX owns screens and outcomes; Architecture owns identity/API mechanisms; Compliance owns privacy/retention decisions. Old app source is reference, not proof. |
| Social feed, posts, comments, reactions, follows and profile activity | SOC-001, SOC-003, SOC-004 | ADAPT | Preserve the connected social capability; define ranking, visibility, moderation and interactions against the FYNX 2.0 experience. Product/UX owns feed journeys; Architecture owns event/data contracts; no old UI is copied. |
| Stories/status, groups, communities and sharing | SOC-002, SOC-005–007, MSG-005 | ADAPT | Retain Stories, groups and communities as connected features; specify audience, membership, safety and route behavior in FYNX 2.0. Do not silently omit these because the first POC task list focuses on other journeys. |
| One-to-one chat, group messaging, attachments, voice notes and realtime transport | MSG-001–006, NTF-002–003 | ADAPT | Preserve messaging value but re-evaluate delivery, reconnect, presence, media, push and encryption boundaries. Backend POC tests prove selected server slices only; mobile clients currently simulate local messages. Architecture/Security own transport and encryption mechanisms; Product/UX owns chat flows. |
| AI assistant conversations, attachments, scoped tools and confirmation gates | AI-001–005, CMP-006 | ADAPT | Carry forward the assistant and contextual AI intent, not old providers, credentials, models or data access. AI data use, consent, provider/subprocessor and consequential-action rules are unresolved P0-007 decisions. Product/UX owns AI task journeys; Architecture/Security owns capability enforcement. |
| Marketplace catalogue, canonical product identity, product detail, seller context and buyer/seller communication | MKT-001–006, MKT-009–010, BIZ-001–002, SRCH-002–003 | ADAPT | Retain the cross-surface product identity and visible Marketplace intent. Seller Centre remains within Marketplace rather than being assumed as a bottom tab. Product/UX owns discoverability and buyer/seller journeys; Architecture owns catalogue and authorization contracts. |
| Protected orders, fee snapshots, stock reservation, delivery/pickup, dispute and payout lifecycle | MKT-007–008, MKT-012–016, PAY-001–002, WAL-002–006 | INVESTIGATE / GATED | Preserve requirements for future design, but no custody/escrow, live checkout, wallet funding, transfer or payout is approved by a POC test. Legal jurisdiction, provider capability/permission and financial state model must be approved before activation. P0-007 and Project Owner decision required. |
| Legacy Paystack integration / provider-specific assumptions | PAY-001–002, CMP-005, CMP-007 | REJECT as automatic provider selection | A legacy provider name or old code is not a provider decision for FYNX 2.0. Reassess the provider, terms, marketplace model, store billing classification, KYC/AML and settlement path in the current jurisdiction. No live provider use in Phase 0. |
| Internal Wallet capability | WAL-001–006, PAY-001–002 | ADAPT / GATED | Retain Wallet as a product-planning capability, but separate balance/history/receipts from real-money custody, funding, withdrawals, internal transfers and payout. Enable only after legal/provider approval and Project Owner authorization. |
| Money Planner, budget calendar and personal planning tools | No FYNX 2.0 feature ID | REJECT / EXCLUDED | Explicitly excluded from FYNX 2.0 initial scope. Do not reintroduce under Wallet or AI without a new approved decision. |
| Media camera/gallery, photo/video upload, editing and storage | CRT-001–004, REL-001 | ADAPT | Preserve practical capture, drafts, preview and resilient upload requirements. Rebuild on selected FYNX 2.0 platform APIs with permission denial, retry/cancel, upload recovery and retention controls. POC media fixtures are not actual OS picker/storage acceptance. |
| Notifications, deep links and universal search | NTF-001–003, SRCH-001–003 | ADAPT | Retain unified notifications and permission-aware search. Verify native push, cold/warm deep links and safe targets; current POC route mutations are local simulations. |
| Reporting, blocking, moderation, staff admin, Owner Admin and audit controls | SAF-001–003, ADM-001–005, CMP-003, CMP-008 | ADAPT | Retain user safety, reporting, appeals and accountable administration. ADM-004/ADM-005 add the separate private Project Owner console and owner-level access controls agreed in DEC-039; they do not grant staff owner privileges. Assign moderation ownership, escalation, evidence retention and audit controls before real users/content. |
| Hausa, Igbo, Yorùbá, locale, currency and timezone requirements | GLO-001–002 | ADOPT / EXPAND | Retain multilingual and locale support as first-class requirements. Validate truncation, content reflow, localization and accessibility on supported screens; do not count source strings alone as language acceptance. |
| Weak-network behavior, offline/retry, crash/performance monitoring and operations | REL-001, OBS-001–002 | ADOPT / EXPAND | Preserve reliability as a cross-cutting acceptance requirement. Backend retry/outbox tests are useful server evidence, but mobile offline/reconnect, profiling, alerting, backup/restore and disaster recovery remain separate gates. |
| Legacy five-tab navigation (Home, Chat, Friends, Marketplace, More) | DEC-010, DEC-030; related SOC/MSG/MKT/AI feature IDs | REJECT as current FYNX 2.0 navigation; ADAPT destination access | Do not carry the legacy tab labels/order forward. The current Project Owner-approved FYNX 2.0 navigation is Home, Discover, Create, Messages, Me. Marketplace is prominent within Discover and linked contextually from Home/product/shop surfaces; Seller Centre is nested inside Marketplace, not a bottom tab. Preserve valuable destination access and user outcomes through the new route hierarchy rather than copying the old shell. |
| Legacy dark navy/blue-black and blue/purple visual system | FYNX 2.0 Design System; all UI feature IDs | ADAPT | Do not copy old colors/screens. Current FYNX 2.0 visual direction is clean premium mirror-glass; the canonical Design System and approved screen specifications govern. |
| Legacy Kotlin/Jetpack Compose, Node/Express, PostgreSQL, WebSockets and AWS S3 technical choices | P0-003 architecture decision records; relevant ID/SOC/MSG/MKT/CRT/OBS features | INVESTIGATE — not mandated | Treat old technologies as reference evidence only. Architecture must compare the current POC candidates and workload/data boundaries, record support/version policy and obtain approval. Do not infer that legacy stack decisions bind the fresh-start product. |
| Conventional voice/video calls and advanced AI image/video generation | MSG-003, AI-005, CRT-003 | INVESTIGATE / DEFERRED | Do not assume these are committed Release 1 capabilities. Keep scope and provider/licensing/cost/safety decisions explicit; do not conflate AI voice/realtime assistant features with conventional calling. |
| Seller advertising, advanced analytics and automation/scheduling | MKT-011, MKT-009, ADM/OBS feature groups | INVESTIGATE / DEFERRED | Preserve as visible future requirements, but defer until core Marketplace and seller journeys, policy, payment and measurement rules are approved. |

### P0-001 ownership and completion rule

- **P0-001 coordinator:** Project Lead maintains this traceability appendix and checks that each legacy finding has an existing FYNX 2.0 feature ID or is explicitly rejected/investigated.
- **Product/UX:** confirms user value, user journeys, screen placement, user-visible states and acceptance for ADOPT/ADAPT items. Product/UX wording is authoritative for user outcomes.
- **Architecture/Security:** confirms technical dependencies and records architecture choices separately; it does not replace Product/UX task wording.
- **Compliance/Platform:** confirms jurisdiction, privacy, safety, provider, store and vendor gates; an INVESTIGATE item remains blocked until evidence/decision is recorded.
- **Project Owner:** approves material scope changes, release placement and phase transitions.

**Completion boundary:** This closes the initial legacy-to-feature-ID mapping gap, not all P0-001 acceptance. P0-001 remains **IN REVIEW / PARTIAL** until Product/UX and Architecture confirm their mappings, unresolved INVESTIGATE items have named decision owners, and the Project Owner accepts the resulting scope. Feature status in the tables above remains planning status, not implementation completion.



## Notification foundation implementation status — 2026-12-12

- **NTF-001 / GLO-001:** initial native notification-centre overlay, Home bell, Me entry point, unread badge, grouped list, refresh, cursor pagination and read/read-all interactions are in draft PR #55. It is an overlay, not a route. Complete target routing/deep-link authorization and offline cache remain open.
- **NTF-002 / ME-021:** native preference route and in-context preferences panel, in-app category toggles, locked categories, quiet-hours preference storage and push-provider-unavailable state are in draft PR branch `project-lead/p2-007-native-notification-preferences`. Exact-head CI pending. Quiet-hours enforcement, offline pre-disable, FCM/device tokens/OS permission and legal/consent review remain open.
- **NTF-003:** target resolution, cold/warm push tap handling, auth continuation, deleted/unauthorized target outcomes and all product target families remain NOT RUN / PARTIAL.

## P2 completion batch status update — 2026-12-16

> Historical status snapshot as of 2026-12-16. Phase status was superseded by `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`: P2 is closed for phase progression with restricted carry-forward and P3 is active. The external provider, owner, trusted-proxy and live-recovery gates recorded below remain binding carry-forward restrictions.

P2 code/evidence updated in the 2026-12-16 backend batch (P2-004/005/007/008/003/006), including the composition-root `AlertNotifier` startup fix: see [P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md](phase2/P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md). Feature scope and release dispositions in this document are unchanged; P2 remains PARTIAL/HOLD pending external provider, owner, trusted-proxy and live-recovery gates. Verification at code commit `8c875d7`: backend typecheck/build + 25 suites / 174 tests including PostgreSQL integration passed locally; GitHub Actions run 49829269125 passed the exact-code-commit backend, live round-trip and secret-scan jobs. Do not infer P2 acceptance or P3 authorization from this update.

## DEC-050 Home/Discover placement note — 2026-12-16

Marketplace Home and its category/curated shelves are inside the Marketplace destination reached from Discover. They are not generic shelves on the app's social Home. App Home remains For You/Following, Stories and ordinary social posts; shoppable content appears only when the creator explicitly attaches a product/collection. Seller Centre remains nested inside Marketplace. This placement note governs MKT-001 and related Home/Discover routes without changing the 81 feature IDs or Release 1 CORE/GATED/LATER counts.
