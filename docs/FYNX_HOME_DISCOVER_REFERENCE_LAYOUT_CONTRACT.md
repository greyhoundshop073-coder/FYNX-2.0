# FYNX 2.0 — Home and Discover Reference Layout Contract

**Status:** Owner-supplied visual references received 2026-12-13; layout authority for VIS-01 and VIS-02, subject to the existing FYNX 2.0 visual-governance hierarchy.  
**Scope:** Home dashboard (VIS-01) and Discover (VIS-02). This document records the two newly supplied full-screen references as first-class sources; it does not authorize a theme, navigation or product-scope change.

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

## 3. VIS-01 — Home dashboard (22937.webp)

### Required top-to-bottom order

1. **System status region.**
2. **Brand/location/action header:** FYNX 2.0 logo and Lagos, NG pill on the left; bell and bag/cart icons on the right.
3. **Universal search field:** placeholder is product/creator/store-oriented; microphone and filter affordances remain inside the right end of the field.
4. **Stories:** section label, horizontally scrolling circular story avatars, My Story add control first, then people/shops/brands. Names/captions sit immediately below each circle. The row is compact and horizontally clipped by scrolling, not wrapped into multiple rows.
5. **FYNX AI Assistant card:** one full-width shallow card, assistant orb/avatar at left, title and short prompt in the middle, Ask AI action at right.
6. **Horizontal discovery shortcut chips:** Marketplace first, then Fashion, Beauty, Tech & Gadgets, Food & Dining and additional categories. Chips are compact, equal-height rounded pills in a single horizontal row.
7. **Featured Local Businesses:** heading and See All action on one line; horizontal image-led business cards below. Each card uses a wide landscape image with business name and concise descriptor overlaid near the bottom; rating/metadata is a small overlay near the top/right. Show a partial next card at the viewport edge to communicate horizontal scrolling.
8. **Shoppable social post card:** one full-width rounded card. Header row contains creator avatar, name/handle, verification indicator, location/time and overflow menu. Large landscape media follows. Product tag/price/View affordance overlays the lower-left of the media. Caption and hashtags follow the image. Engagement row (like, comment, share) is at lower-left; a distinct Shop Collection action is at lower-right.
9. **Marketplace · Handpicked for You:** heading followed by a two-column horizontal/scrollable compact product-card row. Each card has a square-ish product thumbnail at left, title and NGN price/short fulfilment or rating cue at right, and a compact Quick Add action. Do not enlarge these into oversized product tiles.
10. **Fixed five-tab navigation:** Home active; Discover, centered Create, Messages, Me in the agreed order.

### Relative component proportions from the supplied screenshot

These are visual ratios to preserve, not hard-coded pixel dimensions:

- Header and search are shallow, full-width regions with matching left/right alignment.
- Story avatars are circular and substantially smaller than the featured business/post media; labels are directly beneath them.
- AI card and category-chip row are each shallow horizontal bands.
- Featured business cards are wide landscape tiles (approximately 1.8:1 image area) with compact overlaid labels.
- The social post occupies the dominant content width. Its media is a wide landscape crop (approximately 2.3:1 in this reference); the post header, caption and engagement actions remain inside the same card.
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

## 8. Owner-approved Home/Discover role and header revision — 2026-12-16

**Authority:** Project Owner's explicit direction in the 2026-12-16 project conversation. This addendum supersedes only the conflicting Home/Discover composition and Home search-placement details in sections 2–4; it does not replace the approved visual theme, five-tab navigation, content-authenticity rules, interaction/data-integrity requirements or P2/P3 phase gate.

### 8.1 Distinct screen responsibilities

- **Home is the personalised social home/feed.** Its primary job is to show content users want to follow regularly, with a clear feed switch between **For You** and **Following**. It must not duplicate Discover's broad exploration surface.
- **For You** presents personalised, permission-safe recommendations. Ranking signals and ranking policy remain subject to the approved privacy, safety and relevance requirements; no private messages or private activity may be used as public/admin-visible recommendation material.
- **Following** presents posts from accounts the signed-in user follows. It is a feed filter/view, not a new route tab or bottom-navigation destination. Switching between For You and Following must preserve a clear selected state and useful scroll behavior.
- **Discover is the exploration destination.** It owns deliberate discovery of new creators/people, trending topics, Reels and Live, nearby/featured businesses, Marketplace categories, products and curated collections. It should not simply repeat the Home feed under another title.
- Commerce remains connected to Home through genuine shoppable social posts, product tags and compact handpicked product recommendations. Marketplace remains a first-class destination in Discover and reachable from Home commerce content. Seller Centre remains nested inside Marketplace.

### 8.2 Revised Home top-of-screen composition

The Home screen order at the top is revised as follows:

1. System status and safe-area region.
2. Existing FYNX brand/location/action header, retaining the agreed identity, location, notifications and cart affordance.
3. **Compact search icon in the header**, aligned with the other header actions. Remove the separate full-width search field from Home. Tapping the icon must open the real search experience when its route is implemented; it must not become a decorative/dead control.
4. **For You / Following selector directly below the header**, occupying the vertical space previously used by the large Home search field. The two controls should be compact, clearly labelled, visually balanced and easy to switch. They must appear before Stories and the feed content so users can choose their feed immediately.
5. Stories / Status, retained as a compact horizontal row.
6. FYNX AI Assistant, retained as a shallow, accessible entry.
7. The Home social feed, with authentic posts and videos, creator identity, captions, hashtags/mentions, and real like/comment/share/follow/save state. Shoppable posts may expose product tags and Shop Collection actions.
8. Compact commerce recommendations may appear within or below the social feed, without displacing the primary social purpose of Home or recreating Discover's broad catalogue.

The user's 2026-12-16 uploaded Home screenshot is a working visual reference for the existing visible content and correction discussion. It is cropped at the top; do not infer missing header/status-bar dimensions from the crop. Preserve the complete safe-area/header behavior specified elsewhere in this contract.

### 8.3 Discover composition and non-duplication

Discover retains the exploration-oriented content contract: Marketplace and category filters, trending topics, trending Reels/Live, nearby businesses/shops and curated collections/picks. Its header may retain its own search field because it serves a different exploration task; the compact-icon replacement specified above is Home-specific.

Do not place the same large business-discovery and category-exploration modules on Home and Discover merely to fill space. Home may link to Marketplace and show contextual shoppable recommendations; Discover remains the main browsing surface for broad marketplace/business exploration.

### 8.4 Unchanged decisions and boundaries

- The five bottom destinations remain exactly **Home | Discover | Create | Messages | Me**. This revision does not resize, remove or reposition the Create action.
- Stories and FYNX AI are retained; neither is removed to make room.
- The pearl-white / pale-silver premium mirror-glass design direction, responsive spacing, accessibility, safe areas and bottom navigation insets remain mandatory.
- Never fabricate users, creators, businesses, products, prices, ratings, counts, live activity or order statuses. Use truthful empty/loading/error/offline states until authorized records exist.
- Search, notifications, cart, feed controls and content actions must be functional and accessible; no inert visual controls.
- This addendum records product/layout direction only. It does not activate P3 or authorize production Home/Discover code before the P2 exit gate in section 7 is satisfied and P3 is formally declared active.

### 8.5 Acceptance checks for the revised composition

- On Home, the full-width search field is absent; a compact search icon appears in the header.
- For You and Following are visible immediately below the header, in the space reclaimed from the former Home search field and above Stories.
- The selected feed state is accessible and switches correctly between the two feed views.
- Stories and FYNX AI remain present.
- Home's primary content is a social feed; Discover's primary content is broad exploration.
- The same large exploration modules are not duplicated across both screens.
- Five-tab navigation and system insets remain correct; the content is scrollable without bottom-bar occlusion.
- Runtime screenshots, interaction tests and exact-build evidence are required when implementation is authorized.
