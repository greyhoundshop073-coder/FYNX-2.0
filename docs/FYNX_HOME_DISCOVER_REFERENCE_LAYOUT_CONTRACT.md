# FYNX 2.0 — Home and Discover Reference Layout Contract

**Status:** Owner-supplied visual references received 2026-12-13; Home/Discover responsibilities reconciled on 2026-12-16 under DEC-050, subject to the existing FYNX 2.0 visual-governance hierarchy.  
**Scope:** Home dashboard (VIS-01) and Discover (VIS-02). This document records the supplied references and the later Owner-approved responsibility split; where the original Home reference repeats broad discovery/commerce modules, the revised responsibilities below take precedence.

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
- Discover uses a separate full-width rounded search field directly below the header, with leading search and grouped microphone/filter affordances. Home uses a compact search icon in its header action row instead of a full-width search field.
- Bottom navigation is fixed to the screen bottom, with five evenly distributed destinations. Create is the centered raised circular action, not a sixth tab. Active tab is visually emphasized; inactive tabs remain legible.
- The app content scrolls beneath the fixed bottom navigation. Add bottom content inset so the last card/action can be fully reached; do not copy any apparent screenshot crop/occlusion as a functional clipping defect.
- Preserve the light neutral surfaces, fine silver outlines, restrained soft shadows, charcoal typography, rounded cards and compact icon controls. Do not replace this with dark navy/blue-purple, saturated gradients or a generic dashboard template.

**Sizing rule:** the source files are 864 × 1536 pixels and include a device frame. They are visual measurement references, not a device-density declaration. Implement with responsive constraints and measured design tokens in dp/points. Do not copy screenshot pixels as Android dp or iOS points. Use the component proportions, alignment, gaps and image aspect ratios below as the target. Validate the result at the reference OPPO A5 CPH2727 viewport and equivalent iOS viewport.

## 2.1 Home and Discover have distinct jobs

**Home is the user's social space:** it prioritizes updates from people and creators, ordinary text/photo/video posts, Stories and relationships. Its feed selector switches the social stream between For You and Following. Shoppable posts are allowed when the author explicitly attaches a product or collection. Home is not a second Marketplace or a general discovery catalogue.

**Discover is the exploration space:** it helps users find things beyond their existing social circle, including Marketplace categories, trends, new people/creators, trending Reels/Live, nearby businesses and curated product collections. Full category browsing, broad shop discovery and product collection browsing belong here.

**Avoid duplicated modules:** do not repeat Marketplace category chips, featured-business carousels or generic product recommendation shelves on Home. Compact contextual product recommendations may appear within or immediately below the social feed, consistent with DEC-050, but broad browsing remains in Discover/Marketplace.

**Shared services are not duplicated destinations:** universal search, notifications, cart and FYNX AI Assistant may be accessible from both screens, while retaining consistent canonical routes.

## 3. VIS-01 — Home dashboard (22937.webp)

### Required top-to-bottom order

1. **System status and safe-area region.**
2. **Brand/location/action header:** FYNX 2.0 identity and location at left; compact search icon, notifications and cart at right. Home does not show the separate full-width search field used on Discover.
3. **For You | Following selector:** a compact, clearly labelled two-option control directly below the header and above Stories. For You is selected by default; Following filters the social stream to accounts the user follows. This remains an in-place Home feed filter, not another tab or separate destination. It must have a clear selected state, accessible labels, keyboard/touch operation and distinct loading/empty/error/offline states.
4. **Stories:** horizontal row, My Story/add first, then authorized people/shops/brands; circular avatars with labels beneath, no wrapping into multiple rows.
5. **FYNX AI Assistant:** a shallow, accessible entry point that does not displace the feed.
6. **Primary social feed:** normal text/photo/video posts from people and creators, with author identity, timestamp/audience, caption/text, optional media and Like/Comment/Share actions. Ordinary posts remain first-class and are not forced into product-card layouts.
7. **Shoppable post variant and contextual commerce:** product tag/price/View and Shop Collection appear only for an explicitly attached canonical product/collection. Small contextual product recommendations may appear within or below the social feed; no generic Marketplace shelf or category list on Home.
8. **Fixed five-tab navigation:** Home active; Discover, centered Create, Messages, Me in their approved order.

### Relative component proportions
- Header and feed selector are shallow, with consistent horizontal alignment and clear spacing.
- Stories are compact and horizontally scrollable.
- Assistant entry is a shallow band.
- Social posts occupy the dominant content area. Keep author, content and engagement actions together.
- Bottom navigation is fixed and shallow; Create remains centered and raised.

### Interaction/data integrity
- The compact search affordance resolves to canonical universal Search when that route is implemented. Until then, show an accessible disabled state; do not ship a dead active icon.
- For You/Following switch only the social feed and preserve the selected mode when returning from post detail.
- My Story opens the approved Create Studio workflow; story data must be authorized.
- Post identity, media, tags and engagement all bind to canonical records. Like/comment/share persist through backend-authoritative mutations with loading, failure and retry behavior.
- No fake activity, counts, ratings, names, prices, listings or reviews. Use honest empty/loading/error/offline states until authorized records exist.
- Do not add broad discovery content back to Home to fill space.

## 4. VIS-02 — Discover (22938.webp)

### Required top-to-bottom order

1. **System status region.**
2. **Same brand/location/action header** as Home: logo/location at left; bell and bag/cart at right.
3. **Universal Discover search:** placeholder explicitly covers Marketplace, creators and trends; microphone and filter remain grouped at right.
4. **Marketplace section and category filters:** Marketplace heading, then a single horizontal chip row beginning All, Marketplace, Fashion, Beauty, Tech, Home & Art and further categories. Marketplace is prominent but is not a sixth navigation tab.
5. **Trending Topics:** heading followed by a horizontal row of hashtag/topic pills, e.g. Lagos fashion, Aso-Eke, Afro Beauty and Lekki food topics. Content must be dynamic and localized, not hard-coded to the pictured trends.
6. **Trending Reels & Live:** heading and See All action; two prominent portrait media cards side-by-side in the visible viewport. Each card carries a compact play/view-count badge near the top, creator identity near the lower area, and a shoppable product/price strip overlaid near the bottom. Preserve the tall portrait aspect ratio and image-led presentation.
7. **Nearby Businesses & Shops:** heading and See All action; horizontally scrolling image-led shop cards. Business/shop identity overlays the image near the bottom; rating/review metadata and Visit Shop action sit in a compact footer below the image. A partial next card is visible at the right edge.
8. **Curated Collections & Picks:** heading followed by a two-column product/collection card grid. Image is prominent at the top; title, NGN price, seller handle, rating and save/cart actions are compactly grouped below. Keep the cards visually balanced and consistent.
9. **Fixed five-tab navigation:** Discover active; Home, centered Create, Messages and Me remain in the agreed positions.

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


## 8. Owner-approved Home/Discover role and header revision — DEC-050 (2026-12-16)

**Authority:** Project Owner direction recorded in DEC-050. This section clarifies the two screen responsibilities and supersedes conflicting Home composition/search placement above. It does not change the visual theme, five-tab navigation, authenticity rules or P2/P3 phase gate.

### 8.1 Distinct screen responsibilities
- Home is the personalised social space/feed with For You and Following views, Stories and creator/user posts.
- Discover is the broader exploration surface: new creators/people, trending topics, Reels/Live, businesses, Marketplace categories and curated products.
- Marketplace remains first-class in Discover. Seller Centre remains inside Marketplace. Home may connect commerce through explicitly shoppable posts and compact contextual recommendations, not duplicated broad catalogues.

### 8.2 Home header and feed selector
- Keep the FYNX brand/location/action header and safe areas.
- Replace Home's full-width search field with a compact search icon in the header. Discover retains its full-width search field.
- Place For You/Following directly below the Home header and above Stories, using the vertical space reclaimed from the former Home search field.
- Retain Stories and FYNX AI. Do not change the Create action.
- Preserve ordinary text/photo/video posts; shoppable content is a variant when a canonical product/collection is explicitly attached.

### 8.3 Acceptance checks
- Home has no full-width search bar; an accessible compact search affordance occupies the header.
- For You and Following are visible, selected state is clear, switching is in-place and the five-tab navigation remains exactly unchanged.
- Stories and FYNX AI remain present.
- Home is social-first; Discover is exploration-first; generic Marketplace/business shelves are not duplicated on Home.
- Screen safe areas, scrolling, touch targets, text scaling and bottom-nav insets remain correct.
- Runtime screenshots, interaction tests and exact-build evidence are required. Physical OPPO A5 CPH2727 acceptance remains a separate Owner check.
