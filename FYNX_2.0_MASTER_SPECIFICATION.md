# FYNX 2.0 — Master Product Specification

**Version:** 0.1  
**Status:** Working foundation; approval required before implementation.

## 1. Product purpose

FYNX is intended to be a trusted, connected digital platform where people:
- connect socially and build relationships;
- communicate privately and in groups;
- discover useful content, people, products, shops and opportunities;
- create and publish content;
- buy and sell through a trustworthy marketplace;
- use a secure wallet and supported financial services;
- access useful AI assistance across the platform.

**Product identity:** Connect. Discover. Trade.  
**Long-term promise:** One connected platform for relationships, communication, discovery and commerce.

FYNX must not become an unfocused bundle of unrelated tools. Every feature must solve a clear user problem and strengthen at least one of the core product loops.

## 2. Product principles

1. **Connected journeys:** A user should move naturally from post → profile/shop → product → conversation → supported purchase without feeling they have entered unrelated apps.
2. **Trust by design:** Identity, privacy, moderation, seller integrity, payment protection and transparent status must be designed into the feature, not added later.
3. **Useful AI:** AI should help users accomplish real tasks in context, with clear permissions and honest capability boundaries.
4. **Visual precision:** Clean, measured, aligned, responsive interfaces; no duplicated headings, misplaced actions, unexplained whitespace, clipping or inconsistent components.
5. **Real functionality:** No decorative controls pretending to work, fake transactions, fabricated reviews or simulated success in production.
6. **Global readiness:** Locale, language, currency, region, time zone, connectivity and provider assumptions must be explicit and extensible.
7. **Accessible and resilient:** Support font scaling, screen readers, keyboard/back behavior, weak networks, retry and recoverable states.
8. **Evidence-based completion:** Code, automated tests, builds, runtime behavior and visual match are separate acceptance dimensions.

## 3. Core product systems

### A. Identity and accounts
Registration, sign-in, recovery, sessions, profiles, account types, privacy, verification, security settings, deletion and data controls.

### B. Social
Home feed, profiles, follows, posts, comments, reactions, sharing, saves, stories/status, video, groups/communities, discovery, moderation and feed controls.

### C. Marketplace
A full buyer and seller ecosystem, not a product gallery:
- marketplace landing page and global search;
- category browsing, filters, sorting and recommendations;
- product listings, variants, stock, condition, specifications and media;
- seller shops and seller identity/verification;
- wishlist/collections, recently viewed, compare and price alerts;
- buyer-seller enquiries with product context;
- cart, checkout, orders, payment status, fulfilment and tracking;
- delivery options, pickup where supported, returns, refunds and disputes;
- verified reviews, seller ratings and buyer protection;
- seller centre, inventory, orders, promotions, analytics and support;
- marketplace administration, listing moderation and fraud controls.

The release scope of checkout, fulfilment, payments and escrow is not locked until legal/provider readiness and full transaction design are reviewed.

### D. Communication
One-to-one and group messaging, message requests, attachments, voice notes, delivery/read states, search, reconnect/offline retry, notifications, block/report and eventually voice/video calling.

### E. AI ecosystem
FYNX AI assistant, contextual writing assistance, AI search, shopping assistance, seller assistance, AI voice interaction, AI Studio/creation assistance, conversation history, supported attachments, user controls, safety and provider orchestration. Exact AI Studio capabilities and media-generation scope remain open pending review of prior product decisions and old repository behavior.

### F. Wallet and financial services
Wallet overview, transaction history, receipts, internal transfers, supported funding/payout/payment methods, limits, risk checks, disputes, ledger integrity and provider reconciliation. Money Planner is excluded from FYNX 2.0 initial scope. Wallet is not excluded.

### G. Create and media
Camera/gallery, post composer, image/video handling, drafts, stories, post publishing, product media/listing creation and AI-assisted editing where approved.

### H. Shared platform services
Search, notifications, deep links, media delivery, privacy/permissions, analytics, support, moderation, administration, localization, feature flags and observability.

## 4. Product differentiation

The differentiator is not the count of features. It is the quality of the connections:
- Social posts can lead to products and shops.
- Product pages can open a context-aware seller conversation.
- AI can assist with post captions, product descriptions, shopping discovery and seller tasks.
- A single account supports social identity and business activity with clear role/permission boundaries.
- Marketplace trust, verified reviews, buyer protection and transparent order states are integral.
- Recommendations should help users find relevant people, products and opportunities—not merely maximise scrolling.

## 5. User groups
- Social users and creators.
- Buyers.
- Individual sellers and merchants.
- Group/community participants and moderators.
- Customer support and trust/safety agents.
- Platform administrators.
- Users who opt into AI assistance.

## 6. Release philosophy
Release 1 must be coherent and safe, not overloaded. A capability belongs in Release 1 only when its complete user journey, dependencies, security, support and tests are ready. Financial and regulated capabilities must be gated by verified providers and legal/compliance review. Stories, short video, advanced checkout, delivery integrations, calls and advanced AI may be staged based on dependency readiness, not arbitrary dates.

## 7. Non-goals / explicit exclusions
- Money Planner is not part of the FYNX 2.0 initial product.
- Do not copy the old app's layout or implementation blindly.
- Do not create microservices prematurely.
- Do not claim global scale, production payment readiness or AI capability without measured evidence.
- Do not add a feature solely because a competitor has it.

## 8. Feature specification template
Every feature record must contain:
- Feature ID and name.
- User problem and purpose.
- Target user/persona.
- Entry points and exact screen placement.
- Main and alternate user journeys.
- UI components, states and actions.
- Data model and API contract.
- Permissions, privacy and security rules.
- Notifications, analytics and moderation implications.
- Dependencies and failure/recovery behavior.
- Release priority.
- Acceptance tests and runtime evidence.
- Status and decision history.
