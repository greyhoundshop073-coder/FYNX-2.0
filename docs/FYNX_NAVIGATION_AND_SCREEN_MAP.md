# FYNX 2.0 — Navigation and Screen Map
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
