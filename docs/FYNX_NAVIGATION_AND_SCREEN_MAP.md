# FYNX 2.0 — Navigation and Screen Map

**Status:** Five-tab navigation agreed by the Project Owner (DEC-010) and **locked** — Home | Discover | Create | Messages | Me. Phase 0 reconciliation is complete. The canonical route contract is `docs/phase1/P1-003-ROUTE-REGISTRY.md`: **143 routes** across 11 prefixes, with deep links, back behaviour and state restoration specified there. This document states navigation *intent*; the registry is authoritative for route IDs and transitions.  
**Detailed companion:** [FYNX 2.0 Connected Product, Screen and Interaction Specification](FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md).

## 1. Primary navigation — agreed

Fixed compact-width bottom navigation, in this exact order:

1. **Home** — personal social space: For You/Following, Stories and ordinary posts. A post is shoppable only when its creator explicitly attaches a product or collection; broad Marketplace discovery does not live here.
2. **Discover** — exploration: people, creators, posts, Reels/Live, trends, universal search, nearby businesses/shops, curated collections and prominent Marketplace/categories.
3. **Create** — central Create Studio/camera and creation workflow.
4. **Messages** — direct conversations, groups and message requests.
5. **Me** — signed-in user's own profile, content, orders, saved items, Wallet entry, settings and support.

Marketplace is not a sixth tab. Seller Centre is not a tab. The old FYNX shell's five tabs (Home, Chat, Friends, Marketplace, More) are legacy evidence only and do not override the new five-tab FYNX 2.0 decision.

## 2. Canonical entry points

| Destination | Primary entry | Additional contextual entries |
|---|---|---|
| Marketplace Home | Discover → Marketplace | Home Marketplace shortcut/product cards; seller/shop profiles |
| Cart | Home header bag/cart | Product Details → Add to Cart; checkout entry |
| Notifications | Home header bell | Push notification deep links |
| Seller Centre | Marketplace → Seller Centre | Me shop card; seller order/listing notifications |
| AI Assistant | Home AI card / Discover contextual AI | AI Shopping Assistant in Messages |
| Create Studio | Center Create tab | Approved contextual create shortcuts route into the same creation workflow |
| Open Chat | Messages Inbox | Profile, Product Details → Message Seller, Order context |
| Me/Profile | Me tab | Account-related deep links |
| Settings | Me → Settings | Specific preference deep links |
| Wallet | Me → Wallet | Transaction notification/receipt links; only enabled capabilities are shown |

## 3. Bottom navigation visibility

- Visible on Home, Discover, Create-tab root, Messages Inbox and Me/Profile.
- May remain visible on browse-level Marketplace Home, category and search results, with Discover active.
- Hidden on deep/focused routes: Product Details, Open Chat, AI Assistant, Seller Centre, Notifications, Settings, Cart, Checkout, Order Details, returns/disputes, Create Studio and Edit & Compose.
- Seller Centre has a clear Back to Marketplace action.
- Every deep route returns to the exact prior route and restores relevant scroll/filter/draft state.
- On wider window classes, the shell may adapt to a rail/drawer only after task-based UX validation; the five destinations and their order remain the logical navigation model.

## 4. Route hierarchy

### Auth
Welcome → Sign In/Create Account → Verify → Profile Setup → Main App. Recovery, session expiry, logout and account deletion are explicit routes.

### Home
Home Feed → Post Detail/Comments/Share → Public Profile; Stories/Status Viewer; video viewer; product cards → Product Details; AI card → AI Assistant; Marketplace shortcut → Marketplace Home.

### Discover
Discover → Universal Search/Trending/Creators/People/Posts/Short Video/Marketplace → results/category/shop/product routes.

### Create
Create tab → Create Studio → capture or gallery → Edit & Compose → Feed, Story or structured Shop Listing destination → upload/publish result. Drafts and retry/recovery routes preserve state. The original single-step Create screen remains reference material until its unique functions are reconciled — this is **DEC-034 (Open, Project Owner decision required)**, not a Phase 0 navigation question.

### Messages
Messages Inbox → Requests/New Conversation/Open Chat → attachments/shared media/voice note; Groups → Group Chat/Group Info. Order and product cards deep-link to canonical commerce routes. Conventional voice/video calls remain release-gated.

### Marketplace
Marketplace Home → Category/Search Results → Product Details/Public Shopfront → Wishlist/Compare/Cart → Address/Fulfillment/Checkout/Payment → Order Confirmation → Buyer Order/Order Details/Tracking → Receipt/Inspection → Dispute/Return/Refund/Review.

Seller route: Marketplace → Seller Centre → Onboarding/Verification → Shop Settings → Products/Add/Edit Listing/Inventory → Seller Orders → Prepare/Dispatch/Local Delivery or Pickup → Evidence/Customer Support. Advertising Centre remains a separate gated capability.

### Me
Me/Profile → Edit Profile/Public Profile/Posts/Videos/Saved/Liked → Orders/Purchases/Saved Addresses/Wallet → Settings/Privacy/Security/Language/Notifications/Help.

### Notifications
Home bell → Notifications Centre → exact authorized destination. Notification preferences live under Settings; notifications are not a bottom tab.

### Trust, Staff Admin and Owner Admin
Report/Block/Mute/Appeal routes are contextual from relevant content. Staff Admin and moderation work is a separate role-protected administrative surface, not part of consumer bottom navigation.

The **Owner Admin** console is a separate private platform-owner workspace with the highest authority. It is distinct from:
- **Me:** the signed-in user's personal profile and account area.
- **Seller Centre:** the seller's own shop operations workspace.
- **Staff Admin:** delegated moderation/support/operations access limited by assigned permissions.

Owner Admin routes cover dashboard, users, sellers, Marketplace/listings, orders/disputes, payment/fee reporting, moderation, announcements, AI/platform configuration, analytics, staff permissions and security/audit logs. It must require owner authorization, strong authentication, step-up confirmation for sensitive operations, server-side permission checks and immutable audit events. Staff must never inherit owner privileges. Owner Admin is not a sixth bottom-navigation destination.

## 5. Global navigation rules
- One canonical route per destination; contextual entry points reuse it.
- Back, system back, predictive back, gesture back and close return to the exact source and preserve relevant state.
- Notification and deep-link routing uses the same route registry as in-app navigation.
- Unauthorized, deleted, private or unavailable targets show a safe unavailable state.
- Every route declares auth, ownership/role, data contract, UI test ID, loading/empty/error/offline states and analytics/privacy behavior.
- A route cannot be marked complete from a screenshot or source file alone; it needs the full end-to-end behavior and evidence.


**Phase 2 implementation note — 2026-12-12:** GLO-001 is implemented as a transient native overlay opened by the Home header bell and Me → Notifications in draft PR #55. It is not a bottom tab and not a navigable route, matching P1-003. The initial UI is backed by authenticated notification list/read/read-all APIs and server-owned unread counts. Exact-head CI, physical-device rendering, offline cache, complete target routing and push delivery remain open; see `docs/phase2/P2-007_SHARED_PLATFORM_SERVICES_EVIDENCE.md`.


**ME-021 implementation note — 2026-12-12:** Draft PR adds the native `/me/settings/notifications` subroute and an in-context preferences panel from GLO-001. It does not add a sixth tab. Server-owned category locks are respected; in-app preferences and quiet-hours schedule are persisted. Push remains disabled while FCM is unconfigured. Offline pre-disable, quiet-hours enforcement, device-token/OS permission lifecycle and physical/accessibility acceptance remain open.

## DEC-050 — Home and Discover responsibility split (2026-12-16)

- Home is social-first: For You/Following, Stories and ordinary posts. A creator may explicitly attach a product or collection to an individual post.
- Do not add generic Marketplace category chips, generic business carousels or generic product recommendation shelves to Home.
- Discover owns broad exploration: Marketplace and categories, trends, creators, Reels/Live, nearby businesses/shops and curated collections. Marketplace must remain prominent and easy to reach.
- The five bottom destinations remain Home | Discover | Create | Messages | Me. Seller Centre is a child destination of Marketplace, never a bottom tab.
- Create Studio exposes Post, Video, Story (later release) and Drafts. Marketplace listing creation belongs in Seller Centre.
- Messages uses Chats/Groups/Communities/Orders type filters and All/Unread/Archived scope filters; AI Shopping Assistant remains visibly gated until enabled.
- Empty and unavailable states must be honest. Do not seed fake posts, contacts, messages, shops, products, sales, orders, prices or ratings.

The current implementation/evidence candidate is tracked in draft PR #81. Browser previews, native build artifacts and physical OPPO A5 acceptance are separate evidence classes; none substitutes for another.
