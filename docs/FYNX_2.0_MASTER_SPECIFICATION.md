# FYNX 2.0 — Master Product Specification
Version 0.3 · Updated 2026-12-11 · Canonical product scope baseline carried into Phase 1 blueprint expansion · Phase 1 detailed specification/release decisions in progress · Phase 2 implementation not authorized.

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
- **Wallet:** overview, authoritative transaction history, receipts, internal transfers, provider-backed payments/payouts, limits, risk checks and reconciliation. Money Planner is excluded from initial scope; Wallet is not.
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
The canonical Phase 1 screen, visual and interaction specification is [FYNX 2.0 Connected Product, Screen and Interaction Specification](FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md). It consolidates VIS-01–VIS-20, the 27-image Library reference package, screen composition, feature placement, connected journeys, Messages/Groups/Communities/Orders behaviour, responsive acceptance and the documentation lifecycle rule. Update this canonical document in place; do not create a competing screen catalogue. The Phase 0 exit register is historical evidence only.

## Agreed navigation and Marketplace placement
The primary bottom navigation is Home | Discover | Create | Messages | Me. Marketplace is a prominent destination within Discover and is also reachable from Home product cards and shop/profile links; it is not a sixth tab. Seller Centre is a role-aware workspace inside Marketplace, not a bottom tab. Notifications opens from the Home header bell. The cart/bag action opens Cart, not Marketplace.

## Owner Admin — Project Owner's private control centre
Me/Profile and Seller Centre are not the platform administration area. FYNX must also provide a separate, private Owner Admin console for the Project Owner, with platform dashboard, user and seller management, Marketplace/listing oversight, order/dispute oversight, financial reporting, content/community moderation, platform announcements, AI/platform configuration, analytics, delegated staff roles and security/audit logs. Owner authority is highest privilege; staff access is least-privilege and explicitly delegated. Owner Admin is not a consumer bottom-navigation tab. Sensitive actions require strong authentication/step-up confirmation and server-side authorization/audit. Financial functions are visibility/reporting only until the relevant legal and provider approvals permit operational money movement.

## Buyer-protection and delivery product requirement
FYNX's intended Marketplace promise is that the seller does not receive sale proceeds before the buyer has received the goods and completed the required receipt/inspection conditions. Seller-arranged local delivery and pickup are the launch product model; FYNX does not require its own delivery fleet or a carrier API. The current FYNX 2.0 product direction is a proposed 24-hour inspection window beginning only after the buyer confirms receipt (DEC-033). Seller/rider delivery evidence does not start the inspection window; an active dispute pauses automatic completion. The initial fulfilment model is seller-arranged local delivery or seller/customer pickup (DEC-032). The intended seller-paid platform service fee is recorded in DEC-036, but no percentage, tax treatment, provider-fee bearer or final settlement calculation is approved. Paystack is the preferred first Nigeria payment-integration candidate only (DEC-017); split settlement is not escrow or protected custody. Live custody/protected-funds/escrow, delayed settlement, refunds, transfers and seller payout remain gated by DEC-020 and written legal/provider approval. Do not promise or implement a protected-funds flow until the exact lawful provider-supported model is approved.

## Localization and AI scope guardrails
Plan English, Nigerian Pidgin, Hausa, Igbo and Yorùbá as language options across relevant app and AI experiences, with locale-safe currency/date/number formatting. Preserve the old FYNX roadmap exclusion of AI image generation and AI video generation; do not reintroduce either as an assumed AI Studio feature. AI-assisted photo editing and standard media editing are separate capabilities whose exact scope still requires approval.
