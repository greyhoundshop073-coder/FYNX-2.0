# FYNX 2.0 — Master Product Specification
Version 0.3 · Approved Release 1 product baseline · Status reconciled 2026-12-18 · P2 closed for phase progression with restricted carry-forward; P3 active.

## Product purpose
FYNX is a connected platform where people connect socially, communicate privately, discover people/content/products, create and publish, buy and sell through a trusted marketplace, use a secure wallet and access useful AI assistance.

**Product direction:** Connect. Discover. Trade.

## Principles
1. Connected journeys across social, messaging, marketplace, wallet and AI.
2. Trust, privacy, moderation and fraud prevention built in.
3. AI helps with real tasks and never takes consequential action without user confirmation.
4. Clean, measured, responsive visual design; no duplicated headings, clipping, drift or unexplained whitespace.
5. Real functionality only; no fake transactions or decorative controls.
6. International readiness for locale, language, currency, time zone and network conditions.
7. Accessible, resilient behavior including font scaling, screen readers, retry and offline states.
8. Evidence-based completion: tests, exact-commit builds, runtime behavior and visual review.

## Core systems
- **Identity:** registration, sign-in, recovery, sessions, personal/business profiles, privacy, verification, security and deletion.
- **Social:** feed, posts, photos/video, comments, reactions, follows, shares, saves, stories, groups and discovery.
- **Marketplace:** buyer and seller journeys; search, categories, filters, product variants/stock/specifications, shop storefronts, seller onboarding, wishlist, compare, contextual enquiries, cart, checkout, orders, fulfilment, tracking, returns, refunds, disputes, verified reviews, seller centre, promotions, analytics and marketplace moderation. One canonical product identity connects product detail, optional social-feed sharing, business profiles, advertising, chat, orders, reviews, inventory and analytics. Transaction design separately models order state, protected-funds state, inventory reservation, fee breakdown/snapshots, provider events, fulfillment evidence and dispute resolution.
- **Messaging:** private/group chat, requests, attachments, voice notes, delivery/read state, reconnect, search, block/report and later calling.
- **AI:** FYNX Assistant, contextual writing, shopping/seller assistance, AI search, voice, AI Studio, history, attachments, controls and safety.
- **Wallet:** overview, authoritative transaction history, receipts, internal transfers, provider-backed payments/payouts, limits, risk checks and reconciliation. Money Planner is excluded from initial scope. Wallet remains a planned product domain, but real-money funding, custody, escrow, transfers, withdrawals and payouts are gated by DEC-020 and the Release Scope Matrix; no live money movement is authorized.
- **Create/media:** camera/gallery, composer, drafts, editing, publishing and product media.
- **Shared services:** search, notifications, deep links, media, permissions, analytics, moderation, admin, localization and observability.

## Differentiation
The differentiator is the connected experience: posts lead to shops/products; product pages open contextual seller chats; AI helps create posts and listings and find products; one account supports personal and business activity with proper permissions; marketplace trust and buyer protection are built into transaction journeys.

## Release philosophy
Release 1 must be coherent and safe, not overloaded. Checkout, escrow, regulated financial services and provider-dependent features are gated by legal, provider and security readiness. Calls, advanced video and advanced AI can be staged after dependency review.

## Explicit exclusions
- Money Planner is not in the initial FYNX 2.0 scope.
- Do not blindly copy old UI or incomplete old code.
- Do not introduce microservices prematurely.
- Do not claim scale, payment readiness or AI capability without evidence.

## Compliance and external-platform obligations
FYNX must comply by design with applicable laws, app-store review and billing rules, payment-provider contracts, privacy/security obligations, AI provider terms, marketplace restrictions, intellectual-property rights and third-party SDK/API policies. The governing register is `FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`. Compliance applies to product scope, architecture, user journeys, data flows, APIs, operational processes and release gates. No regulated or provider-dependent feature may be activated without documented legal/provider approval. Storefront and jurisdiction rules must be checked for each country and monetized SKU.

## Feature specification template
Every feature needs: ID, user problem, target persona, entry points/screen placement, full/alternate journeys, UI states/actions, data/API contract, permissions/security, notifications/analytics/moderation, dependencies/failure recovery, release priority, acceptance tests/runtime evidence, status and decision history.


## Connected screen and journey specification
The Phase 0 route/journey and screen reference baseline is consolidated in [FYNX 2.0 Connected Product, Screen and Interaction Specification](FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md). Phase 0 task ownership, evidence and exit criteria are tracked in the [Phase 0 Master Deliverable and Exit Register](research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md). The 20 selected visual references and 177-entry working route/surface catalogue are planning inputs, not proof that every route has its full Phase 1 implementation specification.

## Agreed navigation and Marketplace placement
The primary bottom navigation is Home | Discover | Create | Messages | Me. Marketplace is a prominent destination within Discover and is also reachable from Home product cards and shop/profile links; it is not a sixth tab. Seller Centre is a role-aware workspace inside Marketplace, not a bottom tab. Notifications opens from the Home header bell. The cart/bag action opens Cart, not Marketplace.

## Owner Admin — Project Owner's private control centre
Me/Profile and Seller Centre are not the platform administration area. FYNX must also provide a separate, private Owner Admin console for the Project Owner, with platform dashboard, user and seller management, Marketplace/listing oversight, order/dispute oversight, financial reporting, content/community moderation, platform announcements, AI/platform configuration, analytics, delegated staff roles and security/audit logs. Owner authority is highest privilege; staff access is least-privilege and explicitly delegated. Owner Admin is not a consumer bottom-navigation tab. Sensitive actions require strong authentication/step-up confirmation and server-side authorization/audit. Financial functions are visibility/reporting only until the relevant legal and provider approvals permit operational money movement.

## Buyer-protection and delivery product requirement
FYNX's intended Marketplace promise is that the seller does not receive sale proceeds before the buyer has received the goods and completed the required receipt/inspection conditions. Seller-arranged local delivery and pickup are the launch product model; FYNX does not require its own delivery fleet or a carrier API. The old FYNX 48-hour inspection behavior is a legacy proposal requiring confirmation of the exact duration. Live custody/protected-funds/escrow, delayed settlement, split settlement and seller payout remain gated by DEC-020 and written provider/legal approval. Do not replace the buyer-protection requirement with immediate seller payout.

## Localization and AI scope guardrails
Plan English, Nigerian Pidgin, Hausa, Igbo and Yorùbá as language options across relevant app and AI experiences, with locale-safe currency/date/number formatting. Preserve the old FYNX roadmap exclusion of AI image generation and AI video generation; do not reintroduce either as an assumed AI Studio feature. AI-assisted photo editing and standard media editing are separate capabilities whose exact scope still requires approval.


## Approved Release 1 scope and age baseline — DEC-046

The Release 1 disposition is governed by [P1-001 Release Scope Matrix](phase1/P1-001-RELEASE-SCOPE-MATRIX.md): 81/81 Feature Register IDs, 63 CORE, 14 GATED, 3 LATER and one split CORE/LATER feature (AI-005). CORE applies only to the explicitly described sub-scope; gated and later sub-capabilities must not be silently enabled or pulled into R1. The Project Owner approved an 18+ only initial public-release recommendation on 2026-12-11. This remains subject to applicable Nigerian law, current Apple App Store and Google Play rules, qualified legal review and verified age-assurance design before public release. Do not treat the recommendation as a legal conclusion or compliance certification.

## P2 completion batch status update — 2026-12-16

> Historical status snapshot as of 2026-12-16. Phase status was superseded by `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`: P2 is closed for phase progression with restricted carry-forward and P3 is active. The external provider, owner, trusted-proxy and live-recovery gates recorded below remain binding carry-forward restrictions.

P2 code/evidence updated in the 2026-12-16 backend batch (P2-004/005/007/008/003/006), including the composition-root `AlertNotifier` startup fix: see [P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md](phase2/P2_COMPLETION_BACKEND_REMEDIATION_2026-12-16.md). Feature scope and release dispositions in this document are unchanged; P2 remains PARTIAL/HOLD pending external provider, owner, trusted-proxy and live-recovery gates. Verification at code commit `8c875d7`: backend typecheck/build + 25 suites / 174 tests including PostgreSQL integration passed locally; GitHub Actions run 49829269125 passed the exact-code-commit backend, live round-trip and secret-scan jobs. Do not infer P2 acceptance or P3 authorization from this update.

## Owner priority and current-baseline reconciliation — 2026-12-16

**Current phase:** Phase 3 (P3) is ACTIVE. P2 was accepted for phase progression with restricted carry-forward on 2026-12-17 under `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`, implementing the conditional authorization in DEC-048. This is not unrestricted operational or release acceptance; all carry-forward restrictions remain binding.

**Owner's revised sequencing:** finish the visible mobile application foundation first. Preserve existing backend code and tests, but keep Railway/Neon source connections, hosted deployments, payment/custody, email sending, FCM/APNs, media-provider/scanner activation and other external-provider wiring dormant until their actual implementation phase. Do not recreate or modify the Owner's existing Cloudflare setup or email-receiving setup. Local and synthetic tests remain allowed. Dormant integrations are not deleted and must have an explicit future owner, dependency and release gate.

**DEC-050 Home/Discover split:** Home is the user's personal social space (For You/Following, Stories and ordinary posts). A Home post is shoppable only when its creator explicitly attaches a product or collection. Home must not contain generic Marketplace category shelves, generic business carousels or generic product-recommendation shelves. Discover owns broad exploration: Marketplace and categories, trends, creators, Reels/Live, nearby businesses/shops and curated collections. Marketplace remains prominent in Discover and reachable contextually from Home. Seller Centre remains inside Marketplace, not a bottom tab. The five destinations remain Home | Discover | Create | Messages | Me.

**Current P2 candidate:** draft PR #81, project-lead/p2-visible-shell-completion-2026-12-16, based on the live appjet baseline. It consolidates the current Home/Discover shell work, visible Create/Messages/Marketplace/Seller Centre surfaces, P2-004 session-management UI and server-side current-session protection, P2-006 W3C trace propagation, and the PR visual-preview publisher. Do not merge while draft or while any exact-head validation is pending or red.

| Work package | Current disposition | Evidence / remaining acceptance |
|---|---|---|
| P2-000 — environment and integration readiness | PARTIAL / OWNER-DEFERRED | Preserve Owner-created staging resources and existing Cloudflare/email receiving. No new Railway/Neon connection, deployment, secret or provider activation is authorized. Hosted migrations, provider credentials and service-source mapping remain future gates. |
| P2-001 — repository governance and CI | PARTIAL | Full-validation workflow and visual gallery are being added to the candidate. Repository ruleset/branch protection, permissions, license review and exact final-head CI acceptance still require verification. |
| P2-002 — mobile shell and visual foundation | CANDIDATE IMPLEMENTED / ACCEPTANCE PENDING | Home, Discover, Create Studio, Messages, Me, Marketplace and Seller Centre have structured surfaces and honest empty/gated states; no fabricated posts, shops, products, sales, orders or messages. Browser runtime captures and 59 specification wireframes are distinct. Android/iOS builds and physical OPPO A5 acceptance must be evidenced separately. Original Owner reference images are verified in Library by their recorded hashes but are not yet committed as repository binaries. |
| P2-003 — backend foundation and data integrity | PARTIAL | Current AppJet backend modules, local health round-trip and synthetic PostgreSQL backup/restore tests exist. No hosted database connection, live migration, restore drill or production deployment is performed. PR #75 is divergent/non-mergeable and must not be merged wholesale; current AppJet code is the base. |
| P2-004 — identity and sessions | PARTIAL | Signed-in Me screen now includes active-session management. Session records expose only ID, user-supplied device label, lifecycle timestamps and current marker; no bearer token, token hash, IP, user-agent or device fingerprint. Current-session revocation is rejected (409), foreign IDs return 404 and malformed IDs return 422. Email delivery/verification, recovery, MFA/passkey and physical-device/security review remain open. |
| P2-005 — media and object storage | PARTIAL / PROVIDER-DEFERRED | Keep media provider, object-byte transfer, scanner and processing activation disabled. Preserve fail-closed contracts and tests. Any media-dependent P3 feature remains disabled until provider, scanning, retention and deletion gates pass. |
| P2-006 — observability and operations | PARTIAL | Validated W3C Trace Context v00, request-ID propagation, transactional outbox trace headers and privacy-safe request telemetry are included in the candidate. Durable metrics/tracing backend, alert delivery/SLOs, live backup/restore and incident drill remain open. |
| P2-007 — notifications and push | PARTIAL / PROVIDER-DEFERRED | Preserve in-app notification APIs/preferences and outbox foundations. FCM/APNs, device-token lifecycle, OS permission, push delivery, quiet-hours enforcement and cold/warm push deep links remain disabled or unaccepted. |
| P2-008 — security, privacy and compliance | PARTIAL | Preserve server-side authorization, ownership checks, rate limits and secure defaults. Trusted-proxy edge configuration, full retention/export/deletion workflows, admin/step-up review, threat review and release compliance remain open. |

**P2 phase-progression decision: ACCEPTED WITH RESTRICTED CARRY-FORWARD** under `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`. This does not mean every P2 work package or external capability is operationally complete. Outstanding security/privacy review, branch rules, owner device acceptance, reference-asset custody, hosted recovery/alerting, provider integrations, legal/licence and compliance matters remain explicit gates.

**P3 decision: ACTIVE.** P3 implementation proceeds against the accepted P2 baseline while preserving every carry-forward restriction. Provider-dependent media, email, MFA/passkeys, push and financial capabilities remain disabled until their separate approvals and evidence pass. P3 completion does not grant production/release readiness.
