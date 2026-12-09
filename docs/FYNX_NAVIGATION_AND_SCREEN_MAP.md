# FYNX 2.0 — Navigation and Screen Map
<<<<<<< HEAD
Status: proposed; main navigation is not locked.

## Navigation principles
One canonical route per screen; no duplicate destinations; stable main navigation; predictable back behavior; secure deep links; clear auth/role requirements; explicit loading, empty, error and offline states.

## Evidence from old FYNX navigation
The inspected old Android shell uses five bottom destinations: Home, Chat, Friends, Marketplace and More. Marketplace already has a dedicated tab. Calls, Stories, Groups, AI, Seller Center, Advertising and other destinations are secondary routes. This confirms that a five-tab shell can keep Marketplace prominent, but it does not prove the old route hierarchy is optimal. FYNX 2.0 must map the full user journey and test discoverability before deciding.

## Main navigation candidates
- **A (5 tabs):** Home, Discover, Create, Messages, Me. Marketplace is a first-class destination within Discover and linked from Home, product links and Me.
- **B (6 tabs):** Home, Discover, Create, Messages, Marketplace, Me. Marketplace has a dedicated tab.

Choose only after comparing user journeys, tab width, labels, accessibility and responsive behavior. Compare the old five-tab model (Marketplace dedicated) against the proposed five-tab model (Discover and Create dedicated), and test six tabs rather than assuming they fit.

## Screen tree
- Onboarding: welcome, sign-in, sign-up, recovery, verification.
- Home: feed, post detail, comments, story viewer, profile.
- Discover: universal search, people/posts/products/shops results, categories, trending/recommended.
- Create: create menu, post composer, camera/gallery, drafts, product listing flow (seller permission).
- Messages: inbox, requests, one-to-one, groups, conversation details, shared media.
- Marketplace: home, search, category listing, product detail, shop, wishlist, collections, compare, cart, checkout, confirmation, buyer orders, order detail/tracking, returns/refunds/disputes, seller onboarding, Seller Centre (overview, products, inventory, orders, promotions, analytics, reviews, shop settings).
- Me: profile, edit profile, followers/following, saved content, wallet, transactions/receipts, My Shop, AI history, settings, privacy/security, notification preferences, help.
- Global overlays: notification centre, search, AI assistant, share sheet, confirmations and bottom sheets.
- Separate admin web app: dashboard, users, sellers, listings, orders/disputes, safety cases, audit log, roles.

Every route must record route ID, title, parent, entry/exit, auth and role requirements, deep link, state handling, analytics policy and UI test ID.
=======

**Status:** Five-tab navigation agreed by the Project Owner; full route registry and deep-route details are being reconciled in Phase 0.  
**Detailed companion:** [FYNX 2.0 Connected Product, Screen and Interaction Specification](FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md).

## 1. Primary navigation — agreed

Fixed compact-width bottom navigation, in this exact order:

1. **Home** — social feed, stories/status, shoppable content, AI entry and Marketplace discovery.
2. **Discover** — people, creators, posts, short video, trends, universal search and prominent Marketplace entry.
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
Create tab → Create Studio → capture or gallery → Edit & Compose → Feed, Story or structured Shop Listing destination → upload/publish result. Drafts and retry/recovery routes preserve state. The original single-step Create screen remains a reference until its unique functions are reconciled.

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
>>>>>>> refs/remotes/origin/main
