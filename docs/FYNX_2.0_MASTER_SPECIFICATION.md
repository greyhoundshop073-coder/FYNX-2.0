# FYNX 2.0 — Master Product Specification
Version 0.1 · Working foundation · Approval required before implementation.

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
