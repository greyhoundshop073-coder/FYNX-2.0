# FYNX 2.0 — Home and Discover Reference Layout Contract

**Status:** Owner-supplied visual references received 2026-12-13; Home/Discover responsibilities reconciled on 2026-12-16 to prevent duplicated destinations and Home overcrowding, subject to the existing FYNX 2.0 visual-governance hierarchy.  
**Scope:** Home dashboard (VIS-01) and Discover (VIS-02). This document records the supplied visual references and the later owner-approved responsibility split; where the original reference layouts repeat discovery/commerce modules on Home, the reconciled responsibilities in §2.1 and updated Home order take precedence.

## 1. Source assets and custody

| Screen | Original upload | Repository target filename | Dimensions | SHA-256 |
|---|---|---|---:|---|
| Home / VIS-01 | `22937.webp` (uploaded 2026-12-13) | `docs/assets/visual-reference/home-dashboard-owner-reference-2026-12-13.webp` | 864 × 1536 | `6d6449f856b1e99d5d871c687da73cac95e01c01b956a6a275f1549d1633de2f` |
| Discover / VIS-02 | `22938.webp` (uploaded 2026-12-13) | `docs/assets/visual-reference/discover-owner-reference-2026-12-13.webp` | 864 × 1536 | `dea9b8d43aeef4c1d2cb48495057b476aaf0d61f7fe46b766e07bd42ccbbcfef` |

The two original Library binaries were re-inspected on 2026-12-14. Their stored names and actual file format are WebP; both dimensions and SHA-256 digests match this manifest exactly. Repository binary custody remains open until the unchanged WebP bytes are committed at the target paths and verified from GitHub. Keep these Library binaries as the authoritative source and do not redraw, crop, convert, recompress or substitute them. Once committed, verify the repository file hashes against this manifest.

## 2. Shared shell and geometry

Both references use the same pearl-white / pale-silver mirror-glass shell and the exact five destinations **Home | Discover | Create | Messages | Me**.

- Portrait composition, with a narrow centered phone canvas and rounded device frame in the supplied reference.
- Respect system status bar and bottom system gesture/navigation inset.
- Header: FYNX 2.0 wordmark at left; Lagos, NG location selector beside it; notification bell and shopping-bag/cart at right.
- Search is a separate full-width rounded field directly below the header. Search leading icon is at left; microphone and filter controls are grouped at right.
- Bottom navigation is fixed to the screen bottom, with five evenly distributed destinations. Create is the centered raised circular action, not a sixth tab. Active tab is visually emphasized; inactive tabs remain legible.
- The app content scrolls beneath the fixed bottom navigation. Add bottom content inset so the last card/action can be fully reached; do not copy any apparent screenshot crop/occlusion as a functional clipping defect.
- Preserve the light neutral surfaces, fine silver outlines, restrained soft shadows, charcoal typography, rounded cards and compact icon controls. Do not replace this with dark navy/blue-purple, saturated gradients or a generic dashboard template.

**Sizing rule:** the source files are 864 × 1536 pixels and include a device frame. They are visual measurement references, not a device-density declaration. Implement with responsive constraints and measured design tokens in dp/points. Do not copy screenshot pixels as Android dp or iOS points. Use the component proportions, alignment, gaps and image aspect ratios below as the target. Validate the result at the reference OPPO A5 CPH2727 viewport and equivalent iOS viewport.

## 2.1 Home and Discover have distinct jobs

**Home is the user's social space:** it prioritizes updates from people and creators, ordinary text/photo/video posts, Stories, relationships and conversation. Its feed selector changes the social stream between For You and Following. Shoppable posts are allowed when a creator explicitly attaches a product, but Home is not a second Marketplace or a general discovery catalogue.

**Discover is the exploration space:** it helps users find things beyond their existing social circle, including Marketplace categories, trends, new people/creators, trending Reels/Live, nearby businesses and curated product collections. Full category browsing, broad shop discovery and product collection browsing belong here.

**Avoid duplicated modules:** do not repeat Marketplace category chips, featured-business carousels or general product recommendation shelves on Home. Home may show products naturally attached to social posts and a small contextual commerce preview only if a separately approved requirement calls for it; the canonical browsing destination remains Discover/Marketplace. A post may be seen through Home because of its social relationship and through Discover only when it is independently eligible for a discovery surface, but the two screens must not present identical duplicated section stacks.

**Shared services are not duplicated destinations:** universal search, notifications, cart and the FYNX Assistant may be accessible from both screens, while retaining consistent routes and behavior.

## 3. VIS-01 — Home dashboard (22937.webp)

### Required top-to-bottom order

1. **System status region.**
2. **Brand/location/action header:** FYNX 2.0 logo and Lagos, NG pill on the left; bell and bag/cart icons on the right.
3. **Universal search field:** placeholder is product/creator/store-oriented; microphone and filter affordances remain inside the right end of the field.
4. **Feed selector — For You | Following:** a clearly visible, compact two-option segmented control directly below universal search and above Stories. `For You` is selected by default and represents the main personalised Home feed; `Following` switches the social post stream to posts from accounts the user follows. The selected option is visibly highlighted, keyboard/screen-reader accessible, and remains selected when opening a post and returning to Home. Switching updates the feed in place without adding a bottom-navigation tab or a separate screen. The shared Home shell and its non-feed modules remain available; the selector controls the social post stream, not Marketplace, AI, stories or business discovery modules. Show loading, empty and retry states for each feed mode. Do not imply a specific ranking formula for For You until separately approved.
5. **Stories:** section label, horizontally scrolling circular story avatars, My Story add control first, then people/shops/brands. Names/captions sit immediately below each circle. The row is compact and horizontally clipped by scrolling, not wrapped into multiple rows.
6. **Compact FYNX AI Assistant entry:** a shallow, optional Assistant entry point, not a large discovery/content module. The Assistant remains accessible elsewhere in the app; this Home entry must not displace the social feed.
7. **Social feed — ordinary user posts:** this is the primary Home content and should receive the strongest visual emphasis. Show normal non-commercial posts from people and creators, not only shop or product cards. Support text-only posts and photo/video posts. Each ordinary post card has the author avatar/name, verification where applicable, timestamp/audience and overflow menu; the post text/caption; optional attached media; and real Like, Comment and Share actions. Do not add product tags, prices, Quick Add or Shop Collection to an ordinary post unless the author has explicitly attached a product or collection.
8. **Shoppable social post variant:** use the same social-post foundation and scrolling feed, but show product tag/price/View and Shop Collection only when the author has explicitly attached a canonical product or collection. Ordinary and shoppable posts coexist in the same social stream; commerce must not turn every post into an advert.
9. **Compact FYNX AI Assistant entry:** retain a shallow, optional Assistant entry point, not a large discovery/content module. The Assistant remains accessible elsewhere in the app; this Home entry must not displace the social feed.
10. **Fixed five-tab navigation:** Home active; Discover, centered Create, Messages, Me in the agreed order.

### Relative component proportions from the supplied screenshot

These are visual ratios to preserve, not hard-coded pixel dimensions:

- Header and search are shallow, full-width regions with matching left/right alignment.
- Story avatars are circular and compact, with labels directly beneath them.
- The optional Assistant entry is a shallow horizontal band; do not add a Home category-chip row.
- Featured business cards are wide landscape tiles (approximately 1.8:1 image area) with compact overlaid labels.
- Ordinary and shoppable social posts occupy the dominant content area; use responsive media crops while keeping the author, text/caption and engagement actions together in each post card.
- Handpicked product cards are compact horizontal information cards, arranged two across in the visible width; thumbnail and text/action areas share the card rather than stacking into tall cards.
- Bottom navigation is a fixed, shallow five-item bar; Create is a centered raised circular control.

### Interaction/data integrity

- Stories load real authorized story data and open the Story Viewer; My Story opens the approved Create Studio workflow.
- AI card opens the FYNX Assistant; it must not display a non-functional decorative prompt.
- Marketplace shortcut opens Marketplace Home; category chips open their mapped filtered destination.
- Featured shop cards open the canonical public shopfront; See All opens the corresponding business discovery list.
- Post creator, media, product tag, caption, engagement controls and Shop Collection all bind to the same canonical post/product/shop records. Like/comment/share must persist through backend-authoritative mutations with loading, failure and retry behavior.
- Quick Add must mutate the real cart for the selected variant or request required options; never simulate a successful add.
- Search, notification and cart icons must route to their real destinations. No decorative or dead controls.

## 4. VIS-02 — Discover (22938.webp)

### Required top-to-bottom order

1. **System status region.**
2. **Same brand/location/action header** as Home: logo/location at left; bell and bag/cart at right.
3. **Universal Discover search:** placeholder explicitly covers Marketplace, creators and trends; microphone and filter remain grouped at right.
4. **Marketplace section and category filters:** Marketplace heading, then a single horizontal chip row beginning All, Marketplace, Fashion, Beauty, Tech, Home & Art and further categories. Marketplace is prominent but is not a sixth navigation tab.
5. **Trending Topics:** heading followed by a horizontal row of hashtag/topic pills, e.g. Lagos fashion, Aso-Eke, Afro Beauty and Lekki food topics. Content must be dynamic and localized, not hard-coded to the pictured trends.
6. **People & Creators to Discover:** discovery suggestions for accounts the user does not already follow, with clear Follow actions and appropriate relevance/context. This is account discovery, not a duplicate Following feed.
7. **Trending Reels & Live:** heading and See All action; two prominent portrait media cards side-by-side in the visible viewport. Each card carries a compact play/view-count badge near the top, creator identity near the lower area, and a shoppable product/price strip overlaid near the bottom only where a product is attached. Preserve the tall portrait aspect ratio and image-led presentation.
8. **Nearby Businesses & Shops:** heading and See All action; horizontally scrolling image-led shop cards. Business/shop identity overlays the image near the bottom; rating/review metadata and Visit Shop action sit in a compact footer below the image. A partial next card is visible at the right edge.
9. **Curated Collections & Picks:** heading followed by a two-column product/collection card grid. Image is prominent at the top; title, NGN price, seller handle, rating and save/cart actions are compactly grouped below. Keep the cards visually balanced and consistent.
10. **Fixed five-tab navigation:** Discover active; Home, centered Create, Messages and Me remain in the agreed positions.

### Relative component proportions from the supplied screenshot

- Marketplace category and Trending Topics chips are compact single-line horizontal scrollers.
- Reels cards are the largest image surfaces on the screen and are portrait (approximately 0.77:1 width-to-height in the visible card).
- Nearby shop cards are shorter landscape/near-square cards (approximately 1.4:1 image area) with a distinct footer row for rating and Visit Shop.
- Curated product cards are two-column cards with a large upper image and compact lower information/action area (approximately 1.3:1 overall card width-to-height in the visible reference).
- Section headings, See All actions and card edges align to the same horizontal content grid.
- Do not let the fixed bottom bar permanently cover the lower portion of the curated cards; scrolling must expose each card's complete content and actions.

### Interaction/data integrity

- All and category chips filter the Discover surface using real category taxonomy and preserve selection on return.
- Trending topics open topic results and must not expose private content.
- Reels/Live cards open the appropriate viewer with creator, caption, audio, hashtags, mentions and real engagement state. View counts and shoppable overlays must come from authorized canonical records.
- Nearby shop cards and Visit Shop open canonical public shopfronts; rating/review counts must be sourced, not invented.
- Curated products open canonical Product Details. Save and cart actions persist against the authenticated user and real product/variant state.
- Search, filter, notification, cart, See All and all card actions require functional routes and loading/empty/error/offline states.

## 5. Content authenticity — no fake completion

- Production screens must use backend/API-backed records and correct permission checks. Do not ship the people, brands, products, prices, ratings, counts, reviews or business identities pictured as if they are real FYNX users or merchants unless they are independently verified, authorized seed/demo data.
- For local development and screenshot tests, use clearly identified synthetic fixtures, stable test IDs and repeatable seeded records. Never present fixture content as live marketplace activity.
- If a section has no real records, implement its designed empty state or omit it according to the screen contract; do not fabricate popularity, ratings, businesses, products or engagement to fill space.
- Image loading, missing media, offline, stale data and permission-denied states must preserve the layout hierarchy without pretending content exists.

## 6. Visual acceptance and evidence

For each screen, compare the exact-build runtime screenshot with its corresponding source image at equivalent content width and viewport scale. Capture:
- full-screen screenshot with system insets visible;
- annotated region/spacing comparison;
- component dimensions and image aspect ratios;
- horizontal scroll and vertical scroll end states;
- bottom navigation overlap/inset behavior;
- text scaling and accessibility checks;
- interaction evidence for every visible control;
- loading, empty, failure/retry and offline states.

Record the tested commit, build ID, device/emulator, OS, viewport/density, test run and artifact paths. At minimum include the OPPO A5 CPH2727 Android reference device. A static mockup, screenshot assembled outside the running app, or populated fixture-only screen cannot pass production acceptance.

## 7. Implementation sequencing and dependency

The two screen references are design inputs, not permission to bypass phase gates. P2 must close under its existing acceptance rules before P3 production work begins. When VIS-01 and VIS-02 are implemented in their authorized phase, their shared header, search, chips, business cards, creator/post cards, product cards and bottom navigation should use shared components/tokens so both screens remain visually consistent. Do not duplicate screen-specific variants when a shared component can satisfy both compositions.
