# FYNX 2.0 — Master Product Specification
Version 0.5 · Updated 2026-12-11 · P1-001 release matrix and 18+ initial age recommendation accepted by Project Owner (DEC-042) · Phase 1 blueprint expansion continues · Phase 2 implementation not authorized.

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

## Owner-approved cross-domain product requirements — 2026-12-11

The Project Owner approved the following product directions for Phase 1 blueprint expansion. They preserve existing Feature Register IDs and do not, by themselves, approve Release 1 disposition, technical architecture, legal/provider eligibility or implementation.

- **One connected identity:** one FYNX account may link a personal identity with one or more authorized business/shop identities. Personal and shop presentation remain distinct; business actions are server-authorized per shop and delegated role.
- **One Create Studio:** one shared camera/gallery/media pipeline routes to Post, Status or structured Marketplace Listing. Destination-specific fields and rules remain distinct; drafts and uploads must recover safely.
- **Distinct communication spaces:** direct Chats, bounded Groups and broader Communities are related but separate destinations and permission models. Orders / Shop Chats provides transaction context; it does not replace My Orders or Seller Orders.
- **Unified Activity Centre and universal search:** one permission-aware notifications/activity destination and one search experience across people, posts, videos, groups, products, shops and categories. Natural-language interpretation may refine filters but must return authorized, current records.
- **Contextual FYNX Assistant:** one assistant can help across relevant app contexts and, when enabled, research external sources with links and clear source distinction. Private prompts/messages remain user-scoped; admin insights use aggregated, de-identified trends by default. Consequential actions require user review and confirmation.
- **Wallet boundary:** design accurate, read-only wallet information only where authoritative records and legal/provider terms permit. Funding, withdrawal, transfers, custody, escrow/protected funds, bill payment and payouts remain disabled pending DEC-020 approvals and Project Owner authorization.
- **Central user controls:** provide coherent Privacy & Security and Support & Safety destinations. Reporting must retain the exact reported target under access controls; staff case handling and Owner Admin remain separate.
- **Seller operations:** Seller Centre stays inside Marketplace. Shop owners may delegate limited, revocable, shop-scoped staff roles; staff do not inherit owner, financial or platform-admin privileges.
- **Trust and transaction clarity:** specify evidence-backed seller trust/reviews, one canonical order lifecycle, buyer receipt distinct from seller/rider delivery evidence, user-controlled recommendations, account protection/recovery, Help & Learning, listing/media validation and consistent truthful retry/recovery states.
- **Nigeria-first usability:** Nigeria is the first launch market and NGN the initial currency (DEC-014), while the architecture remains multi-market ready. Plan English, Nigerian Pidgin, Hausa, Igbo and Yorùbá; include accessibility, Data Saver and weak-network behavior as shared requirements.
- **Optional contact and appearance features:** contact sync is opt-in, purpose-specific and consent-based. Chat backgrounds remain user-controlled and must not harm readability, accessibility or performance.
- **Media distinctions:** optional seller listing video is canonical product media that may appear in Discover and the product gallery. It is distinct from Status video, ordinary creator/Reels video and conventional voice/video calls.

Detailed requirements and handoffs are in [the Phase 1 Product Blueprint and Architecture Lock Plan](research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md), especially Sections 12–15. P1-002 through P1-007 must expand these requirements into feature, route, screen, architecture, security and test contracts without creating duplicate modules or IDs. The 81-ID release matrix was accepted by the Project Owner on 2026-12-11 under DEC-042 and is the current Phase 1 planning baseline.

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
