# FYNX 2.0 — Connected Product, Screen and Interaction Specification

**Phase:** FYNX Phase 0 — Product Discovery and Technical Validation  
**Task ownership:** FYNX-P0-001 (legacy requirements reconciliation), FYNX-P0-002 (product/UX route and journey reconciliation), FYNX-P0-008 (Project Lead integration)  
**Status:** Working consolidation for review; not Phase 0 closure, not Phase 1 approval and not production implementation authorization.  
**Baseline:** FYNX-2.0 main at 06399cd16cdbcec25925ecf36e278702ca087925, inspected 2026-12-08.  
**Visual authority:** The selected FYNX 2.0 generated screenshot references and the user's later corrections. Older planning documents support scope and engineering but must not override the selected visual direction.  
**Legacy authority:** Old FYNX repository is read-only reference evidence. Every carried behavior is classified ADOPT, ADAPT, REJECT or INVESTIGATE.

## 1. Purpose and authority

This document joins the previously separate app-screen descriptions, navigation decisions, cross-domain user journeys, Marketplace requirements and engineering contracts into one connected product specification.

It does not replace the Master Specification, Feature Register, Navigation and Screen Map, Decision Log, Design System, Marketplace Product Experience, Security Rules, Compliance Register or Numbered Roadmap. It is their detailed screen-and-journey companion. Those canonical documents remain authoritative for product scope, feature IDs, decisions, design tokens, security, compliance and phase gates.

### 1.1 Source precedence

When sources disagree, apply this order:

1. The Project Owner's explicit decisions and corrections in the FYNX 2.0 planning conversations.
2. The selected generated FYNX 2.0 visual references and their latest written screen descriptions/corrections.
3. Current FYNX 2.0 governance documents and accepted decision records.
4. Old FYNX workflows and source code, only after classifying each behavior.
5. External product examples and assistant recommendations, which are research inputs only.

A screenshot is a visual reference, not proof that the feature is technically complete. A written screen description is not proof that a generated image exists. A source file in the old repository is not proof that the old behavior was safe or production-ready.

### 1.2 Status labels

- **Previously agreed:** explicit Project Owner direction already recorded.
- **Reference selected — correction required:** a generated visual reference was selected, but known omissions or layout corrections remain.
- **Written specification:** a screen is described, but no separate generated screenshot is confirmed.
- **Recommended:** a proposed design or engineering choice awaiting review.
- **Requires Project Owner approval:** a product, commercial, release or UX decision.
- **Requires provider/legal confirmation:** cannot be activated or represented as available until evidence is obtained.

## 2. Product foundation

FYNX is one connected social, communication, discovery, AI and commerce platform. Its product promise remains **Connect. Discover. Trade.**

The app must not feel like separate apps joined by a menu. The same authenticated identity, canonical content, canonical products, shops, messages, notifications and transaction records must connect across all surfaces.

### 2.1 Main navigation — agreed

The five bottom-navigation destinations, in this exact order, are:

1. **Home** — social feed, stories/status, shoppable content, AI entry and Marketplace discovery.
2. **Discover** — people, creators, posts, short video, trends, universal search and a prominent Marketplace entry.
3. **Create** — central creation entry, opening the Create Studio/camera workflow.
4. **Messages** — direct conversations, groups and relevant message requests.
5. **Me** — the signed-in user's own profile, personal content, orders, saved items, Wallet entry, settings and support.

**Marketplace is not a sixth tab. Seller Centre is not a bottom tab.** Marketplace must be easy to reach from Discover, Home product cards, seller/shop profiles and contextual product links. Seller Centre is nested inside Marketplace and seller-specific entry points.

### 2.2 Navigation visibility

- Show the five-tab bar on the five tab roots.
- Keep it on browse-level Marketplace surfaces such as Marketplace Home, category results and search results where it helps users return to the main app.
- Hide it on deep tasks and focused workspaces: Product Details, Open Chat, AI Assistant, Seller Centre, Notifications, Settings, Cart/Checkout, Order Details, dispute forms, Create Studio and Edit & Compose.
- A deep screen must have one clear back action returning to the exact originating screen and preserving its state.
- Do not place a second title/header inside the body when the app bar already owns the title.
- The cart/bag icon opens the cart. It is not a second Marketplace button. Marketplace entry labels open Marketplace; cart labels open Cart.
- The Home header bell opens Notifications. Notifications is not a bottom tab.

### 2.3 Route contract

Every route must have a stable route ID, owning module, parent route, entry points, back destination, authentication/role rule, deep-link policy, data contract, loading/empty/error/offline/success states, analytics/privacy policy and UI test ID.

A route reached from a notification or external deep link must resolve through the same route registry as an in-app tap. Unknown, deleted, private or unauthorized targets must show a safe unavailable state, never a blank screen or unauthorized content.

## 3. Shared screen composition and button placement

Use responsive regions, not hard-coded device pixel coordinates. The visual reference determines the composition; the implementation adapts it to the available viewport and safe areas.

### 3.1 Standard screen regions

- **System region:** status bar and safe-area inset; never draw critical text underneath system UI.
- **Top app bar:** back/close on the left, one screen title/subtitle owner, contextual actions on the right.
- **Scrollable content:** aligned to a consistent horizontal grid; cards and images use consistent inner padding and aspect ratios.
- **Sticky primary action:** only where the task requires it (for example Add to Cart, checkout continuation, Send, Save or Publish). It must not cover the final scroll content or keyboard.
- **Bottom navigation:** only on approved tab roots and browse-level surfaces described above.
- **System bottom region:** home indicator/navigation inset; content and sticky controls must clear it.

### 3.2 Interaction rules

- Primary action is visually strongest and appears in a predictable location, normally at the bottom of the content/task surface.
- Secondary actions are adjacent to the object they affect; destructive actions are separated and confirmed.
- Every icon-only control has an accessible label and a visible or discoverable action meaning.
- Every control has enabled, disabled, pressed, loading, success and failure behavior as applicable.
- Disable actions that cannot yet be completed. Do not show a working-looking Next, Pay, Send, Publish, Call or Payout control that has no valid destination.
- Forms validate inline, preserve entered values on recoverable errors and warn before discarding unsaved work.
- Lists define pull-to-refresh or explicit refresh, pagination, empty state, loading state, error/retry state and offline/stale state.
- Buttons must not be clipped, placed beyond the viewport, crowded against gesture areas or hidden under sticky navigation.
- The same action must not appear twice in the same visual region without a clear reason.

## 4. Selected visual reference catalogue — 20 documented screens

This catalogue is the 20-screen reference set discussed in the planning conversations through 2026-12-08. It is not the complete route count for the application. Additional transactional, onboarding, detail, safety, owner-administration and settings routes are listed later in this document.

### VIS-01 — Home Dashboard
**Primary reference:** Owner-supplied `22937.webp` (2026-12-13), repository target `docs/assets/visual-reference/home-dashboard-owner-reference-2026-12-13.webp` (binary custody pending).
**Earlier reference:** `watermarked_img_14831533339280642023.jpg` remains historical supporting evidence; it does not override the newer owner-supplied composition.
**Status:** Owner-confirmed visual reference, reconciled by DEC-050 (2026-12-16). The later Home/Discover responsibility split takes precedence over duplicated discovery/commerce modules visible in the original Home image.

**Required top-to-bottom composition — reconciled 2026-12-16**
1. System status and safe-area region.
2. FYNX 2.0 brand/location/action header: brand and location at left; compact search icon, notifications and cart affordances at right. Home does not use the separate full-width search field.
3. Compact **For You | Following** selector directly below the header and above Stories. For You is the default; Following displays posts from followed accounts. This is a filter within Home, not a new route tab or bottom-navigation destination.
4. One horizontally scrolling Stories row, with My Story/add first, then authorized people/shops/brands.
5. A shallow FYNX AI Assistant entry. It remains accessible without displacing the social feed.
6. Primary social feed of ordinary text/photo/video posts from people and creators. Cards show author identity, audience/time, text/caption, optional media and real Like, Comment and Share actions.
7. Shoppable posts are a variant in the same feed. Product tags, prices and Shop Collection are shown only when the author has explicitly attached a canonical product or collection. Compact contextual product recommendations may appear within or below the social feed; do not recreate a general Marketplace product shelf.
8. Fixed five-tab navigation, Home active; Create remains the centered raised circular action.

**Home and Discover responsibility boundary**
- Home is the personal social space: For You/Following, Stories, relationships and ordinary/shoppable social posts. It is not a second Marketplace or broad exploration catalogue.
- Discover owns new people/creator exploration, trends, Reels/Live, nearby businesses/shops, Marketplace categories and curated product collections.
- Do not duplicate Marketplace category-chip rows, general featured-business carousels or generic product recommendation shelves on Home.
- Marketplace remains prominent in Discover. Seller Centre remains nested within Marketplace.
- Universal search, notifications, cart and FYNX AI Assistant may remain shared entry points, but must resolve through canonical routes.

**Control/data contracts**
- Compact Home search must resolve to the canonical universal Search route when implemented. Until that screen is wired, show an accessible disabled affordance rather than a misleading active/decorative control.
- Feed switching changes the social stream in place, restores the selected state on return, and shows distinct loading/empty/error/offline states for each mode.
- Stories and My Story open the authorized Story Viewer/Create workflow.
- Post creator/media/product tags resolve to canonical records; Like/Comment/Share persist through backend-authoritative mutations with loading, failure and retry behavior.
- Product tags and Shop Collection are shown only for explicit canonical product/collection attachments. Never imply commerce success without a completed cart/order action.
- Search, notifications and cart controls must not claim unavailable functions are working.

**Visual sizing and layout corrections**
- Keep the header shallow; search stays compact within the Home action row; feed selector is directly below it and above Stories.
- Stories remain a compact horizontal scroller with circular avatars and labels.
- Assistant entry is shallow; ordinary and shoppable social posts receive the strongest visual emphasis.
- Preserve shared alignment, touch targets, responsive spacing, bottom navigation and scroll insets. Do not copy screenshot pixels as dp/points.
- No clipping, hidden controls, duplicate headings or oversized cards.

### VIS-02 — Discover
**Primary reference:** owner-supplied `22938.webp` (2026-12-13), repository target `docs/assets/visual-reference/discover-owner-reference-2026-12-13.webp` (binary custody pending).  
**Earlier reference:** `watermarked_img_8993534357623637653.jpg` remains historical supporting evidence; it does not override the newer owner-supplied composition.  
**Status:** Owner-confirmed visual reference — exact composition and layout contract recorded in `docs/FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md`.

**Required top-to-bottom composition**
1. Same brand/location/action header as Home: FYNX 2.0 + Lagos, NG at left; bell and bag/cart at right.
2. Full-width Discover search covering Marketplace, creators and trends, with microphone/filter controls at right.
3. Marketplace heading and a horizontal category row beginning All, Marketplace, Fashion, Beauty, Tech, Home & Art and more. Marketplace is prominent inside Discover, never a sixth tab.
4. Trending Topics heading and horizontal hashtag/topic pills.
5. Trending Reels & Live heading with See All; two large portrait media cards side-by-side, each with compact view/play badge, creator identity and shoppable product/price strip overlaid on media.
6. Nearby Businesses & Shops heading with See All; horizontal image-led shop cards with identity overlay and a distinct footer for rating/reviews and Visit Shop; partial next card visible.
7. Curated Collections & Picks heading and two-column product cards with large image, title, NGN price, seller identity, rating and save/cart actions.
8. Fixed five-tab navigation, Discover active; centered Create remains raised.

**Control/data contracts**
- Search/filter → typed Discover/Search Results; category/topic chips → authorized filtered/topic results.
- Reels/Live → full viewer with creator, caption, audio, hashtags, mentions and real engagement state.
- Shop card/Visit Shop → canonical public shopfront; Curated product → canonical Product Details.
- Save/cart, See All, notification and bag/cart controls must be functional and stateful.
- Ratings, review counts, view counts, products, prices and business identities must come from authorized canonical records; never invent them to fill the design.

**Visual sizing and layout corrections**
- Keep category/topic chips as compact single-line horizontal scrollers.
- Reels cards are tall portrait media tiles (approximately 0.77:1 width-to-height in the supplied screenshot).
- Nearby shop cards are shorter landscape/near-square tiles (approximately 1.4:1 image area) with a separate compact rating/action footer.
- Curated cards form a balanced two-column grid with large upper image and compact information/action region.
- Align all section headings, See All actions and card edges to the same content grid.
- Fixed bottom navigation must not permanently cover curated-card content; supply correct scroll insets.
- Use the normalized proportions and measurement rules in `docs/FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md`; screenshot pixels are not dp/points.
- Preserve Home/Discover shell consistency without flattening their distinct content hierarchies.

### VIS-03 — Marketplace Home
**Reference:** watermarked_img_17081901013392313581.jpg  
**Status:** Reference selected — add Seller Centre and fulfillment cues.

**Top-to-bottom composition**
1. Marketplace header and search.
2. Category chips.
3. Curated/seasonal banner.
4. Featured and verified shops.
5. Nearby shops.
6. Curated collections/deals/new arrivals/best sellers.
7. Product grid with consistent image ratio and compact product information.
8. Seller Centre shortcut, visible within the Marketplace workspace.
9. Five-tab navigation may remain visible on this browse-level surface, with Discover active.

**Control contracts**
- Search → Marketplace results.
- Category chip → category results.
- Shop card → Public Shopfront.
- Product card → Product Details.
- Collection/deal → curated results.
- Seller Centre shortcut → role-checked Seller Centre; non-sellers receive an onboarding/eligibility route, not a broken page.
- Cart access → Cart.

**Corrections**
- Add a clearly visible Seller Centre entry without turning it into a sixth tab.
- Add accurate delivery/pickup availability cues where supported.
- Remove duplicate filter/search controls and fix clipping.
- Sponsored items must be clearly labelled and not disguised as organic listings.

### VIS-04 — Product Details
**Reference:** watermarked_img_13730265192986940882.jpg  
**Status:** Reference selected — complete missing commerce information.

**Top-to-bottom composition**
1. Back action, concise title/identity and share/save/report actions.
2. Product image/video gallery.
3. Product title, price in NGN, condition, availability and trustworthy rating summary.
4. Variant/option selector with stock-aware availability.
5. Seller/shop identity card and Message Seller action.
6. Description, structured specifications and category-specific attributes.
7. Delivery/pickup options, seller coverage and fee/estimate.
8. Returns, cancellation and buyer-protection summary.
9. Reviews and verified-purchase indicators.
10. Sticky bottom purchase actions: Add to Cart and Buy Now where checkout is enabled; Ask Seller remains a distinct secondary action.

**Control contracts**
- Back → exact source list/feed/shop with state retained.
- Gallery → zoom/full-screen media.
- Save → Wishlist.
- Message Seller → Open Chat with canonical product context.
- Variant selector → updates selected variant, price/stock and availability.
- Delivery/pickup selector → authoritative shipping options.
- Add to Cart → cart mutation only; it does not create a paid order.
- Buy Now → checkout flow, only when transactions are enabled.
- Reviews → review list and eligible review entry.
- Report → listing report flow.

**Corrections**
- Make variant/size availability explicit.
- Add delivery and return information before purchase.
- Fix inconsistent card sizes and clipped reviews.
- Do not imply a seller is verified merely because a badge appears; explain the verification tier.

### VIS-05 — Original Create Screen (single-step composer)
**Reference:** watermarked_img_3895307023146082319.jpg  
**Status:** Reference selected as historical creation design; consolidation required.

**Documented composition**
- Close X, Create Post title and Publish action.
- Photo, Video, Story, Text and Product Listing mode tabs.
- Media preview with crop/filter/adjustment tools, Add More and Tag Product.
- Caption field and hashtag/mention controls.
- Tagged product card, location, audience, Marketplace Feed toggle and Advanced Settings.

**Required preservation**
- Preserve useful creator functions: caption, hashtags, mentions, location, audience, product tagging and destination selection.
- Product Listing must expose structured fields: product title, Naira price, stock quantity, SKU where applicable, category, condition, variants/options, description, delivery/pickup and listing media.
- Draft save, upload progress, retry and unsaved-change protection are mandatory.

**Consolidation recommendation**
- Do not maintain two competing composer systems. Use VIS-13 Create Studio → VIS-14 Edit & Compose as the proposed primary media workflow. Reconcile every unique capability from VIS-05 into that flow. Final supersession decision remains in the Decision Log until approved.

### VIS-06 — Messages Inbox
**Reference:** watermarked_img_6420037435690658861.jpg  
**Status:** Reference selected — correction/refinement required.

**Top-to-bottom composition**
1. Messages title/subtitle and compose action.
2. Search field and one consistent filter row.
3. Chats, Groups, Communities and Orders filters where supported.
4. Active contacts strip where privacy settings permit.
5. Conversation list with avatar, name, last message/media preview, timestamp, unread state and mute/read indicators.
6. AI Shopping Assistant entry card.
7. Five-tab navigation with Messages active.

**Control contracts**
- Conversation row → Open Chat.
- Compose → contact search/new conversation with message-request rules.
- Groups/Communities → relevant lists.
- Orders filter → order-linked conversations or order messages; it does not replace the canonical order screen.
- AI card → AI Assistant.
- Search → scoped message/conversation search.

**Corrections**
- Avoid duplicate search controls.
- Prevent filters becoming crowded or clipped.
- Preserve unread/read/muted states accurately.
- Calls and attachments belong in Open Chat, not as decorative inbox controls.

### VIS-07 — AI Assistant
**Reference:** watermarked_img_6068895832108498012.jpg  
**Status:** Reference selected — correction/refinement required.

**Top-to-bottom composition**
1. Back, title/subtitle, settings and overflow actions.
2. Greeting/context area.
3. Five quick actions and suggested prompts.
4. Grounded product/shop recommendations with View Product and Message Seller actions.
5. Composer at bottom with attachment/plus, text, microphone and send controls.
6. No main bottom-navigation bar on this focused assistant route.

**Control contracts**
- Quick action/prompt → starts a scoped assistant task.
- Recommendation → canonical Product Details or Shopfront.
- Message Seller → Open Chat with product context.
- Composer → authenticated FYNX AI backend; clear retry and usage/error states.
- Settings/history → AI controls, conversation history, deletion and data-use disclosure.

**Corrections**
- Add New Chat/history access.
- Make quick-action grid spacing consistent.
- Explain when information is live/current versus general AI guidance.
- AI must never invent price, stock, delivery, seller verification, order status or financial outcomes.

### VIS-08 — Seller Centre Dashboard
**Reference:** watermarked_img_5457600138827395146.jpg  
**Status:** Reference selected — correction/refinement required.

**Top-to-bottom composition**
1. Back-to-Marketplace, shop identity/status, notifications and settings.
2. Merchant summary card.
3. Action tiles: Add Product, Manage Products, Manage Orders, Store Settings.
4. Sales Overview with clearly defined metrics.
5. Order Summary with status filters and pending-action count.
6. Product Inventory/low-stock section.
7. Customer Activity/messages/reviews section.
8. No main bottom-navigation bar on this deep seller workspace.

**Control contracts**
- Add Product → structured listing form.
- Manage Products → seller product list.
- Manage Orders → seller order queue.
- Ship/fulfil action → order detail and delivery/pickup workflow.
- Store Settings → shop identity, policies, coverage and delivery fees.
- Reports/metrics → definitions and date range.
- Reply → relevant Open Chat.

**Corrections**
- Add explicit return/back-to-Marketplace action.
- Fix clipped Customer Activity.
- Do not show seller payout as complete unless provider and ledger confirmation exist.
- No fabricated sales or analytics.

### VIS-09 — Notifications Centre
**Reference:** watermarked_img_3714052133791064628.jpg  
**Status:** Reference named and described; refined compact-row image not rendered. Treat the updated written specification as provisional visual direction.

**Required composition**
1. Back/title and settings/preferences action.
2. Filter chips: All, Social, Orders, Messages, Updates.
3. Mark All as Read action.
4. Grouped Today and Earlier notification rows.
5. Each row has source avatar/icon, concise event text, timestamp and a contextual action where relevant.
6. No bottom-navigation bar on this focused notification route.

**Notification examples and actions**
- Order update → Order Details/Tracking.
- Social mention/comment/like → exact post/comment.
- Message → exact conversation.
- Collection/product update → relevant collection/product.
- Follow → profile and Follow Back.
- Reminder → the relevant reminder target.
- Security update → Security Settings.

**Corrections**
- The updated compact row design is still required.
- Include message notifications.
- Resolve unread-count meaning; do not use ambiguous labels such as All 8 unless the count definition is clear.
- Prevent the final row/actions from being hidden by the system navigation region.
- Deleted/private targets resolve to a safe unavailable screen.

### VIS-10 — Me / User Profile
**Reference:** watermarked_img_10289965805732005818.jpg; a My Profile screen is also visible in the Reference Images Compilation, page 36.  
**Status:** Reference image evidence exists; match the exact source asset to the canonical asset manifest before pixel-level approval.

**Top-to-bottom composition**
1. Profile header with identity, handle and edit/share actions.
2. Profile statistics and bio.
3. Personal/business shop card with Seller Centre entry when the account has seller access.
4. Content tabs: Posts, Videos, Saved and Liked.
5. Personal shortcuts for Orders/Purchases, Saved items, history, Wallet and Settings/Privacy/Help as approved.
6. Five-tab navigation with Me active.

**Control contracts**
- Edit → Edit Profile.
- Share → public profile share link.
- Shop card → Public Shopfront or Seller Centre depending on owner context.
- Posts/Videos/Saved/Liked → correct scoped collections.
- Orders/Purchases → buyer order history.
- Wallet → Wallet home, subject to release gating.
- Settings → Settings.
- Language must be available in account/app preferences.

**Corrections**
- Add a clear Language entry.
- Remove duplicate verification marks.
- Fix bottom clipping and crowded Help/Support placement.
- Me always means the signed-in user's own profile; other users use Public Profile.

### VIS-11 — Open Chat / Conversation
**Reference:** watermarked_img_15159394528082254560.jpg  
**Status:** Reference named and described; interaction ambiguities require correction.

**Top-to-bottom composition**
1. Back, seller avatar/online state, name and truthful verification/location subtitle; voice/video/more actions only if the corresponding feature is enabled.
2. Chronological message stream with date separators.
3. Product-share cards, voice-note bubbles, image/video attachments, text bubbles and system/order event cards.
4. Composer dock with attachment, gallery, text field, voice recording and send.
5. No main bottom-navigation bar.

**Control contracts**
- Back → exact Messages Inbox/source route.
- Product card → canonical Product Details.
- Order card → canonical Order Details, with sender/event type explicitly distinguished.
- Voice note → accessible playback and duration.
- Attachments → permission-aware picker, upload progress, cancel/retry.
- Send → persistent authenticated message send; double-tap/retry cannot duplicate.
- Call/video actions → enabled only when conventional calling is included and operational.

**Corrections**
- The order card must identify whether it is a buyer-shared reference or a system-generated order event. Order status comes from the order service, never from chat text.
- Improve View Product button contrast.
- Support video attachment only when upload, playback, moderation and storage lifecycle are complete.
- Quick replies are optional; do not crowd the composer.

### VIS-12 — Settings and Account Preferences
**Reference:** FYNX 2.0 Reference Images Compilation & Visual Specification.pdf, page 5 (Batch 1 Settings image).  
**Status:** Reference image exists in the compilation; current written screen contract and corrections govern behavior and layout refinement.

**Top-to-bottom composition**
1. Back, Settings title/subtitle, optional search and one Help entry.
2. Account summary card with avatar, name, handle and Edit Account.
3. ACCOUNT group: Personal Information, Profile and Account, Language, Region and Location.
4. PRIVACY & SECURITY: Privacy Settings, Password and Security, Two-Step Verification, Blocked Accounts, Login & Active Devices.
5. NOTIFICATIONS: Push Notifications, Messages and Calls, Social Activity, Marketplace & Order Updates.
6. APP PREFERENCES: Appearance/Theme, Data Usage, Media Autoplay, Accessibility, Storage and Downloads.
7. COMMERCE & ORDERS: saved delivery addresses, buyer order preferences and purchase-related settings. Seller operations remain in Seller Centre.
8. SUPPORT: Help Centre, Contact Support, Report a Problem, About FYNX.
9. Log Out card and build/version metadata.
10. No bottom-navigation bar on this deep settings route.

**Corrections**
- Add COMMERCE & ORDERS.
- Remove duplicate Help entry between header and Support group; choose one canonical route.
- Do not repeat version information unnecessarily.
- Log Out requires confirmation and safe session invalidation.
- Use clear icons that do not confuse account, Marketplace and network settings.

### VIS-13 — Create Studio / Camera and Media Capture
**Reference:** FYNX 2.0 Reference Images Compilation & Visual Specification.pdf, page 7 (Create Studio / Camera and Media Capture image).  
**Status:** Reference image exists in the compilation; the current screen contract and corrections govern the canonical primary Create workflow.

**Top-to-bottom composition**
1. Full-screen camera workspace; close X left, compact Flash/Aspect/Timer/Settings control group centred, camera flip right.
2. Live viewfinder with focus/exposure reticle and accessible exposure control.
3. Right-side creative tool rail: Speed/Timer, Layout, Filters/Beauty, Audio/Music and Lighting/Tone, with no duplicated timer action.
4. Bottom frosted capture dock: PHOTO, VIDEO, STORY and disabled/Coming Soon LIVE modes; Gallery left, shutter centre, Next right.
5. Safe-area/home-indicator clearance; no main bottom navigation.

**Control contracts**
- Close → exact previous tab/route; preserve or confirm discard of queued media.
- Flash/aspect/timer/settings → camera capabilities with permission/error states.
- Flip → front/rear camera.
- Tap viewfinder → focus/exposure.
- Gallery → system media picker and selected-media preview.
- Shutter → photo capture or video start/stop.
- Video mode → recording timer and distinct active recording shutter state.
- Next → disabled until media is captured/selected and valid.
- LIVE → visibly unavailable/Coming Soon until live capability and operations are approved.

**Corrections**
- Remove duplicate timer placement.
- Do not show active Next before media exists.
- Define camera/gallery permission denial and fallback.
- Keep the camera fast and reliable on the target OPPO A5 CPH2727 as well as other supported devices.

### VIS-14 — Media Editing and Post Composer
**Reference:** FYNX 2.0 Reference Images Compilation & Visual Specification.pdf, page 8 (Media Editing and Post Composer image; supporting description on page 9).  
**Status:** Reference image exists in the compilation; the current screen contract and corrections govern the canonical editing/publishing workflow.

**Top-to-bottom composition**
1. Back, Edit & Compose title, Undo/Redo and Save Draft. One clear forward/publish action only.
2. Media preview with duration, cover selector and expand control.
3. Horizontally scrollable editor tool strip: Trim, Crop, Filters, Effects, Text, Stickers, Music, Voiceover, Speed and Captions.
4. Audio mixer with playback, waveform/trim and separate original/music volume controls when licensed audio is available.
5. Caption composer, hashtag/mention/location chips and Tag Product.
6. Audience and comments controls.
7. Destination controls: FYNX Feed, Story and Add to Shop Listing.
8. One high-contrast primary Publish/Continue action, positioned above the system bottom inset.

**Control contracts**
- Back → Create Studio with draft/unsaved-change prompt.
- Undo/Redo → reversible edit history.
- Save Draft → persistent draft state and visible confirmation.
- Tool icon → relevant editor drawer with cancel/apply.
- Tag Product → canonical product picker.
- Audience/comments → actual privacy and comment policy.
- Destination → Feed, Story or structured shop-listing flow.
- Publish → authenticated media processing and publishing; never show success before backend completion.

**Corrections**
- Remove ambiguity between top Next and bottom Publish. If there is no separate preview stage, remove Next. If a preview stage is approved, Next opens that stage and Publish appears there.
- Add licensed-audio search/change trigger and Edit Cover selector for video.
- Ensure the tool strip scrolls horizontally and the final tool is not clipped.
- Product Listing destination must open the structured listing fields; a social caption alone is not a product listing.

### VIS-15 — Cart
**Reference:** additional Cart screen supplied by the Project Owner on 2026-12-08.  
**Status:** Reference supplied; behavior and visual acceptance are being consolidated.

**Composition:** Back/title and item count; seller-grouped product rows with image, variant, current price, stock, quantity, remove and save-for-later; seller-specific delivery/pickup choices and fees; valid coupon entry; item subtotal, separate seller delivery fees, discounts/approved fees and total; sticky Continue to Checkout.

**Actions:** Quantity/variant changes revalidate stock and totals server-side; remove has undo/recovery; save-for-later does not reserve stock; seller/product links open canonical Shopfront/Product Details; Continue opens Checkout preserving seller child-order grouping.

**Rules:** Cart is not an order or payment. Show unavailable items and exact separate delivery charges. Use authoritative NGN prices/stock. Do not copy sample people, shops, products, prices or quantities from the image.

### VIS-16 — Checkout and Payment
**Reference:** additional Checkout and Payment screen supplied by the Project Owner on 2026-12-08.  
**Status:** Reference supplied; live payment capability remains provider/legal gated.

**Composition:** Back/title and secure-checkout context; buyer contact and address/pickup; seller-separated order summaries and fulfillment instructions; only actually enabled payment methods; subtotal, per-seller delivery fees, approved discounts/fees and final total; accurate buyer-protection explanation; primary Pay/Continue with pending/error recovery.

**Actions:** Address/fulfillment edits recalculate server-side; payment initiation creates a pending provider transaction only; only verified provider events mark payment successful; pending/failed/cancelled/success states are distinct; retry is idempotent; multi-seller checkout creates seller-specific child orders.

**Rules:** Do not show Wallet, escrow, split settlement or delayed payout as enabled without exact legal/provider approval. Separate digital-goods store billing from physical Marketplace payment. Sample names, addresses, card details and totals are placeholders.

### VIS-17 — Orders and Tracking
**Reference:** additional Orders and Tracking screen supplied by the Project Owner on 2026-12-08.  
**Status:** Reference supplied; order state and fulfillment evidence must be authoritative.

**Composition:** Back/title and optional order search; status filters; order cards with seller, product, order reference, amount, status and next action; order detail with items/variants, payment state and seller-specific delivery/pickup timeline; dispatch evidence; contact seller, receipt, report problem, eligible return/refund and buyer receipt confirmation; review only after eligible completion.

**Actions:** Read canonical order/payment/fulfillment records; only the buyer can confirm receipt in an eligible state; seller/rider evidence never substitutes for buyer confirmation; disputes pause automatic completion and conflicting financial movement; reviews require eligible completed purchases; multi-seller child orders remain distinct.

**Rules:** Never infer payment, shipment, delivery, receipt, completion or payout from chat or client-only state. Keep order, payment, refund and payout statuses distinct. Sample order references/customer data are placeholders.

### VIS-18 — Marketplace Shopfront
**Reference:** additional Marketplace Shopfront screen supplied by the Project Owner on 2026-12-08.  
**Status:** Reference supplied; seller identity and verification must be data-backed.

**Composition:** Back/share/report; cover and shop identity; canonical name/location/verification tier/operating state; Follow and Message; supported rating/review summary; description, policies, delivery coverage and pickup; category/collection navigation; canonical product grid with price and availability.

**Actions:** Follow persists to social graph; Message opens shop-context Open Chat; product opens canonical Product Details; seller-owned policies/coverage display from authoritative records; Report opens shop report; Seller Centre entry is visible only to authorized shop owner/staff.

**Rules:** A decorative badge cannot claim verification. Do not expose private seller/internal admin information. Names, ratings, locations and products shown in the image are placeholders.

### VIS-19 — Groups and Communities
**Reference:** additional Groups and Communities screen supplied by the Project Owner on 2026-12-08.  
**Status:** Reference supplied; membership and moderation permissions require explicit rules.

**Composition:** Groups/Communities title, search and create; Discover and My Groups sections; category/topic chips; suggested public groups; cards with image, name, purpose, privacy, member count and Join/View; joined-group list with unread/activity; group detail with description, rules, members/admins, posts and group-chat entry; role-appropriate management actions.

**Actions:** Search returns permission-aware results; public join/private request follows membership policy; Create opens setup for visibility/rules/initial admin; group card opens detail; chat opens Group Chat; admin/moderator actions are server-role-checked; leave/mute/report/block/invite have confirmation and recovery as appropriate.

**Rules:** Discovery, membership and group chat are connected but distinct. Never expose private groups/posts/members to unauthorized users. Sample group names/counts/people are placeholders.

### VIS-20 — Search Results and Filters
**Reference:** additional Search Results and Filters screen supplied by the Project Owner on 2026-12-08.  
**Status:** Reference supplied; one universal search contract must serve all entry points.

**Composition:** Back/search field with edit/clear and voice affordance only if supported; result tabs All/People/Posts/Videos/Shops/Products (Groups where relevant); type-specific sort/filter/category controls; recent/trending suggestions or empty state; canonical result cards; loading/no-results/error/offline/pagination states.

**Actions:** Search respects privacy, blocks and deleted content; type switching preserves query and compatible filters; product/shop/person/post/video/group open canonical details; filters update result set and route state; clear resets filters.

**Rules:** No duplicate search bars/headings; no irrelevant filters; sample queries, identities, shops, product names and counts are placeholders.

## 5. Supporting route catalogue — required beyond the 20 visual references

The following are functional routes, sheets or focused workspaces required to complete the connected product. They are not additional bottom-navigation tabs. Their visual reference links are VIS-01–VIS-20 where supplied; a route can still need detailed interaction/state design even when a reference image exists.

### 5.1 Authentication and first use
1. Welcome / entry.
2. Sign In.
3. Create Account.
4. Email/phone verification.
5. Forgot Password.
6. Reset Password.
7. Profile Setup.
8. Permission Primer (notifications, camera, microphone, gallery only when needed).
9. Session Expired / Re-authentication.
10. Account Recovery / Support.
11. Account Deactivation and Deletion.

### 5.2 Home and social
12. Post Detail.
13. Comments and Replies.
14. Reactions/Likes List.
15. Share Sheet.
16. Story Viewer.
17. Story Composer (uses shared Create Studio).
18. Video/Reels Viewer.
19. Creator profile entry (opens the canonical Public Profile route #123).
20. Followers and Following.
21. Follow/Connection Requests.
22. Saved Content Collections.
23. Group Discovery.
24. Group Detail/Feed.
25. Group Creation/Invite/Join.
26. Group Moderation and Membership.
27. Post Audience and Comment Settings.

### 5.3 Discover and search
28. Universal Search.
29. Search Suggestions and Recent Searches.
30. Search Results with People/Posts/Groups/Products/Shops filters.
31. Trending Topics.
32. Creator Discovery.
33. Nearby Businesses/Shops.
34. Short-Video Discovery.
35. Category/Topic Results.
36. Search Empty, Error and Offline States.

### 5.4 Marketplace buyer and commerce
37. Marketplace Category Landing.
38. Product Search Results.
39. Filter and Sort Sheet.
40. Public Shopfront.
41. Shop Catalogue.
42. Wishlist.
43. Saved Collections.
44. Recently Viewed.
45. Product Compare (where normalized category data supports a meaningful comparison).
46. Shopping Cart.
47. Delivery Address Book.
48. Add/Edit Delivery Address.
49. Delivery or Pickup Selection.
50. Seller Coverage and Delivery Fee Detail.
51. Checkout Summary.
52. Payment Handoff.
53. Payment Pending/Failed/Cancelled/Verified Result.
54. Order Confirmation/Receipt.
55. Buyer Order List.
56. Order Details and Timeline.
57. Delivery Evidence View.
58. Buyer Receipt Confirmation.
59. Inspection/Review Window.
60. Report a Problem / Open Dispute.
61. Return/Refund Case Detail.
62. Review and Rating Submission.
63. Order Cancellation Confirmation.
64. Multi-seller checkout grouping and per-seller child-order model (part of the canonical Checkout route, not a duplicate checkout page).

### 5.5 Seller and business operations
65. Seller Onboarding.
66. Seller Identity/Business Verification.
67. Seller Terms and Shop Setup.
68. Seller Centre Dashboard (VIS-08).
69. Add Product Listing.
70. Edit Product Listing.
71. Product Photo/Video Manager.
72. Category Attribute and Variant Editor.
73. Price, Stock and SKU Editor.
74. Delivery Zone/Fee and Pickup Settings.
75. Seller Product List.
76. Inventory Detail and Stock Adjustment.
77. Seller Order Queue.
78. Seller Order Detail.
79. Prepare/Pack Order.
80. Assign Seller's Local Rider / Delivery Contact.
81. Record Dispatch.
82. Record Delivery Evidence.
83. Confirm Pickup Handover.
84. Seller Returns/Disputes Queue.
85. Seller Reviews and Customer Messages.
86. Shop Policies and Settings.
87. Seller Payout Status/History (only if provider/legal approval permits).
88. Advertising Centre, Campaign Setup and Analytics (separate approval/release gate).

### 5.6 Create and media
89. Create Studio Camera (VIS-13).
90. Gallery Picker.
91. Capture Preview/Retake.
92. Edit & Compose (VIS-14).
93. Drafts.
94. Text-Only Post Composer.
95. Product Listing Composer.
96. Product Tag Picker.
97. Audience/Comments Settings.
98. Publish Progress/Result.
99. Upload Failed/Retry/Resume.
100. Media Processing/Unavailable State.

### 5.7 Messages and groups
101. Messages Inbox (VIS-06).
102. Message Requests.
103. New Conversation/Contact Search.
104. Open Chat (VIS-11).
105. Attachment Picker.
106. Voice Note Record/Preview.
107. Shared Media Gallery.
108. Conversation Search.
109. Group Chat.
110. Group Info/Members/Roles.
111. Group Invite/Join/Leave.
112. Voice/Video Call Surface — release-gated; visible call icons must not imply an active service before approval and implementation.

### 5.8 AI
113. AI Assistant (VIS-07).
114. AI Conversation History.
115. New AI Conversation.
116. AI Search and Product Comparison.
117. AI Translation/Language Selection.
118. Seller Listing Assistant.
119. AI Usage/Privacy/History Controls.
120. AI Error, Quota and Provider-Unavailable States.

### 5.9 Me, Wallet and settings
121. Me/Profile (VIS-10).
122. Edit Profile.
123. Public Profile.
124. Personal/Business Profile Mode and Role View.
125. My Posts/Videos/Saved/Liked.
126. My Orders/Purchases.
127. Saved Addresses and Buyer Preferences.
128. Wallet Home.
129. Wallet Transaction History.
130. Wallet Transaction Detail/Receipt.
131. Wallet Funding/Withdrawal/Transfer routes — gated by legal/provider approval.
132. Settings (VIS-12).
133. Personal Information.
134. Privacy Settings.
135. Password and Security.
136. Two-Step Verification.
137. Login and Active Devices.
138. Notification Preferences.
139. Language and Region.
140. Appearance and Theme.
141. Data Usage and Media Autoplay.
142. Accessibility.
143. Storage and Downloads.
144. Help Centre/Contact Support/Report a Problem.
145. Logout Confirmation.
146. Account Deletion Request/Status.

### 5.10 Notifications, trust, administration and system
147. Notifications Centre (VIS-09).
148. Notification-preference entry alias (reuses the canonical Settings route #138; it is not a second preferences screen).
149. Notification Deep-Link Fallback.
150. Report Content/Profile/Message/Listing.
151. Block/Mute/Restrict Management.
152. Appeal Submission and Case Status.
153. Safety/Moderation Case Detail.
154. Seller/Listing Moderation.
155. Admin Dashboard (separate web surface).
156. Admin User/Seller Review.
157. Admin Listing/UGC Moderation.
158. Admin Order/Dispute Resolution.
159. Admin Role and Permission Management.
160. Admin Audit Log.
161. Global Loading/Empty/Error/Offline/Retry Components.
162. Permission Rationale and Denied State.
163. Maintenance/Force Update.
164. Unavailable/Deleted/Private Target.
165. Deep-Link and Session-Resume Fallback.

### 5.11 Owner Admin — private platform-owner console
166. Owner Admin Dashboard — platform health, growth, user/seller/order activity and urgent alerts.
167. Owner Admin User and Account Management — search, review, restrict, suspend/restore and account-support actions.
168. Owner Admin Seller and Business Management — seller applications, verification status, shop health and seller restrictions.
169. Owner Admin Marketplace and Listing Oversight — categories, listings, promotions, prohibited items and marketplace quality.
170. Owner Admin Orders and Buyer-Protection Cases — order oversight, delivery complaints, disputes, escalation and case outcomes.
171. Owner Admin Payments, Fees and Financial Reporting — transaction visibility, reconciliation, platform-fee reports, refunds and payout status; no unapproved custody or money movement.
172. Owner Admin Content, Community and Safety Moderation — reports involving posts, videos, comments, messages, groups and accounts.
173. Owner Admin Platform Notifications and Announcements — platform-wide notices, operational alerts and audience targeting with approval controls.
174. Owner Admin AI Governance and Platform Configuration — approved AI capabilities, language/locale settings, platform-wide feature controls and configuration history.
175. Owner Admin Analytics and Business Reports — platform growth, engagement, marketplace performance and operational reporting.
176. Owner Admin Staff Roles and Permissions — create/revoke staff access with least privilege and separation of duties.
177. Owner Admin Security, Access History and Audit Logs — owner/staff sessions, sensitive actions, approval records and security alerts.

**Owner Admin authority boundary:** this is the Project Owner's private, highest-authority administration workspace, distinct from Me/Profile and Seller Centre and distinct from delegated staff Admin roles. It is a separately protected administrative surface, not a consumer bottom-navigation tab. Owner access requires strong authentication and step-up confirmation for sensitive actions. Staff administrators receive only explicitly assigned permissions. Every privileged action is server-authorized and audit-logged; financial controls remain subject to legal/provider approval.

The 177 entries are a working route/surface catalogue, not 177 independent full-page designs. Some are sheets, drawers, modal states, tabs, or reusable system states. Phase 1 must normalize them into a route registry and identify which are separate screens versus components. Do not report the catalogue as 165 approved screenshots.

## 6. Core connected user journeys

### 6.1 New user to first value
Welcome → Sign In/Create Account → Verification → Profile Setup → Home → Discover people/content → follow/connect → view content → create first post/status.

Permissions are requested just in time. Denial must not trap the user; explain the feature and offer a system-settings path.

### 6.2 Social discovery and creation
Home/Discover → post/video/story → creator profile → follow/message/share/save → Create Studio → capture or gallery → Edit & Compose → choose Feed/Story destination → publish → notification and engagement.

Likes, comments, saves, follows and shares must persist through the backend and remain consistent across feed, detail, profile and notifications.

### 6.3 Buyer discovery to purchase
Home/Discover/Marketplace/AI → search/filter → Product Details → choose variant/quantity → choose delivery or pickup → Add to Cart/Buy Now → Cart → address/fulfillment → Checkout Summary → approved payment handoff → server-verified payment → protected order → seller fulfilment → delivery/pickup handover → buyer confirms receipt → inspection → completion or dispute → eligible financial resolution.

Cart addition, order creation, payment success, delivery, buyer receipt and seller payout are distinct events. Never collapse them into one status.

### 6.4 Seller onboarding and listing
Marketplace/Seller Centre → seller onboarding → identity/business checks → shop setup → Add Product → media → category/attributes/variants → price/stock → delivery zones/fees and pickup → preview → moderation → publish → canonical listing appears in Marketplace and may be shared to Home/Discover.

### 6.5 Seller fulfilment
Seller Centre → new paid child order → prepare/pack → seller arranges local rider or pickup → record dispatch/handover and evidence → buyer sees timeline → buyer independently confirms receipt → inspection/dispute path → completion and provider-authorized payout eligibility.

### 6.6 Messages and product context
Product Details/Shopfront/Profile → Message Seller → Open Chat with canonical product context → text/media/voice notes → share product/order cards → order card opens Order Details. Chat content is not authoritative for price, stock, payment, delivery or payout state.

### 6.7 AI-assisted tasks
AI Assistant or contextual AI entry → user selects a task → AI reads only authorized data → provides grounded answer/draft → user reviews → explicit confirmation for consequential action → server validates and executes. AI cannot silently publish, message, list products, change price/stock, move funds, refund or change account permissions.

### 6.8 Settings and account control
Me → Settings → account/privacy/security/notifications/language/accessibility/data/commerce preferences → save → backend confirmation → return to exact previous screen. Logout and account deletion are separate, confirmed, auditable workflows.

## 7. Marketplace buyer protection and local delivery — legacy behavior to preserve/adapt

This section is intentionally detailed because the old FYNX repository contains a real protected-transaction design and implementation. It is the required reference for product behavior, not a mandate to copy its code or assume provider approval.

### 7.1 Buyer-protection promise
The intended FYNX experience is:

**Buyer pays → payment is verified and protected under an approved provider structure → seller prepares and dispatches → buyer receives → buyer confirms receipt → inspection period → no dispute means completion and payout eligibility; a dispute freezes financial movement.**

The seller must not receive the sale proceeds before the goods have reached the buyer and the required buyer-confirmation/inspection conditions are satisfied.

### 7.2 Separate state machines
Model independently:
- Checkout group.
- Seller child order.
- Payment/provider transaction.
- Protected-funds/custody state.
- Inventory reservation.
- Fulfilment and delivery evidence.
- Buyer receipt and inspection.
- Protection case/dispute.
- Refund operation.
- Seller payout operation.
- Financial ledger/reconciliation.

Core invariants:
- No seller payout before valid completion/release eligibility.
- No payout while an active dispute or conflicting refund exists.
- No successful refund and successful seller payout for the same order.
- No duplicate payment, refund or payout.
- Buyer receipt cannot be recorded by the seller or rider on the buyer's behalf.
- Provider callbacks are never the only source of truth; verify signed events, reference, amount, currency, ownership and idempotency.
- Every financial transition is auditable and recoverable.

### 7.3 Inspection period
The old FYNX implementation starts a 48-hour inspection period after the buyer confirms receipt. If the period expires without an active dispute, the order may auto-complete and become eligible for release. An active dispute blocks auto-completion.

**The 48-hour period is legacy behavior to preserve as the initial proposal, but its exact duration and policy require Project Owner confirmation in Phase 1.** The timer must not start merely because the seller marks an order shipped or a rider reports delivery. If the buyer has not confirmed receipt, the system must not infer that the goods arrived or start the buyer inspection timer.

### 7.4 Seller-managed local delivery
FYNX does not own a delivery company for the initial model and does not require a carrier API.

Adopt/adapt these old behaviors:
- Seller sets delivery availability and supported coverage by country/state/city or more precise launch-market zones.
- Seller configures base delivery fee, optional additional-item fee and optional cap; buyer sees the exact charge before payment.
- Pickup is a separate fulfillment method, with its own handover confirmation and normally no delivery charge.
- Seller arranges a local rider/courier independently.
- Seller may record the local driver's name and phone and, where proportionate, vehicle type/colour/plate or delivery note.
- Dispatch and delivery evidence may include recipient name, delivery note and photo reference, subject to privacy/retention controls.
- Rider/seller delivery report updates the timeline but does not equal buyer receipt confirmation.
- Buyer independently confirms receipt or opens a problem/dispute.
- Future carrier integrations are optional adapters and are not a launch dependency.

The old code also contained a FYNX-account driver option. Do not infer that FYNX operates a fleet. The launch requirement is seller-arranged/local delivery; any FYNX-employed/contracted fleet model is out of scope unless separately approved.

### 7.5 Multi-seller cart and checkout
A multi-seller cart is grouped for buyer convenience but creates a distinct child order for each seller. Each child order has its own:
- seller and listing/variant references;
- quantity, price snapshot and inventory reservation;
- delivery/pickup selection and address;
- seller-specific delivery charge and fulfillment timeline;
- dispute/return outcome;
- payout eligibility and seller net amount.

The checkout group links those child orders. Whether one buyer payment can safely fund multiple seller child orders and how funds are allocated/split must be confirmed with the selected provider before live activation. Never assume a provider split-payment capability.

### 7.6 Fees and accounting
Display a transparent checkout breakdown: product subtotal, delivery/pickup fee, marketplace fee if approved, provider fee treatment, discounts/credits and buyer total. Store immutable fee-policy snapshots.

The old repository used a configurable fee model and a historical 5% default in code. The previously discussed FYNX 5% fee is a candidate only; who pays it (seller, buyer or split), the rate, categories and refunds treatment require explicit Project Owner approval. Do not silently make the old code default the commercial policy.

### 7.7 Provider and legal boundary
The old repository used Paystack payment verification, webhook reconciliation and transfer/payout workflows. That is historical implementation evidence only.

The current FYNX 2.0 rules remain controlling: no live escrow/custody, protected-funds holding, seller payout or Wallet money movement until the exact Nigerian legal model and Paystack's written approval for FYNX's marketplace/custody/settlement/refund/split/payout arrangement are confirmed. General pre-approval to accept payments is not proof that delayed marketplace settlement or custody is approved.

Until approval:
- Marketplace browsing, seller listings and non-financial seller operations can be designed and validated.
- Checkout/payment screens may be specified as gated flows, but must not imply live protected funds.
- Use synthetic/mock payment events only in isolated POC environments.
- Keep the business requirement visible as a release gate; do not replace it with immediate seller payout.

## 8. Cross-domain data and engineering contracts

### 8.1 Canonical data ownership
- Identity owns users, sessions and roles.
- Profiles/social own profile visibility, relationships, posts, reactions, comments, stories and groups.
- Media owns upload, processing, access, transformation and deletion.
- Messaging owns conversations, members, messages, attachments and receipts.
- Marketplace owns shops, listings, variants, inventory, cart, checkout groups, child orders, fulfillment and reviews.
- Payments/ledger own provider transactions, protected-funds states, financial operations, fee snapshots and reconciliation.
- Notifications own durable notifications, preferences, device routing and deduplication.
- AI owns conversation history, capability/tool permissions, usage and provider-processing controls.
- Trust/Safety owns reports, blocks, cases, moderation and appeals.
- Admin owns staff roles, sensitive approvals and audit access.

No module may read or mutate another module's private tables to bypass its contract.

### 8.2 Canonical product identity
A listing is one authoritative record referenced by Marketplace, Home/Discover product cards, Public Shopfront, paid promotion, chat context, cart/order snapshots, reviews, inventory and analytics. A post/ad may have its own content lifecycle but cannot duplicate authoritative price, stock, seller or payment state.

### 8.3 Required backend behaviors
- Authentication and object-level authorization on every resource/action.
- Server-calculated prices, fees, stock and delivery options.
- Database constraints and transactions for inventory/order/financial invariants.
- Idempotency for payment, checkout, message, upload, refund, payout and worker operations.
- Signed webhook verification and provider reconciliation.
- Outbox/inbox or equivalent reliable event handling for critical notifications and jobs.
- Bounded pagination, uploads, retries and request sizes.
- Audit records for security, seller, moderation and financial actions.
- Safe offline/stale behavior; no offline financial success or stale-stock checkout.
- Observability and recovery procedures for payment, media, message and notification paths.

### 8.4 Shared states every applicable screen must define
Initial/loading; populated; empty; partial; error/retry; offline/stale; permission denied; submitting; success; disabled/unavailable; deleted/private/blocked target; session expired. Not every screen needs every state, but every relevant state must be specified and tested.

## 9. Visual acceptance and device rules

- Preserve pearl-white, silver and restrained premium mirror-glass visual language.
- Product and user imagery must remain the focus; translucent glass must never reduce text readability.
- Use one header/title owner per screen.
- Keep button sizes, alignment, spacing, card padding, image ratios and active states consistent.
- No heavy navy/blue-purple redesign, unnecessary gradients, duplicate text headers or cramped controls.
- Use adaptive layout and safe-area constraints, not fixed pixel positions.
- The OPPO A5 CPH2727 is a primary physical Android validation target. Record actual OS/API, density, dp size, font scale and navigation mode from the device; do not infer these values.
- Test compact/standard/large Android and supported iOS sizes, keyboard, gesture/three-button navigation, 200% text scaling, TalkBack/VoiceOver, long Nigerian language strings, low bandwidth and interrupted uploads.
- Every implemented reference screen requires a fresh exact-commit runtime screenshot and comparison against its selected source image.

## 10. Explicit decisions and unresolved items

| Item | Current treatment |
|---|---|
| Five tabs Home/Discover/Create/Messages/Me | Previously agreed |
| Marketplace placement | Home and Discover entry points; not a sixth tab |
| Seller Centre placement | Inside Marketplace/seller routes; not a tab |
| Pearl-white/silver mirror-glass direction | Previously agreed visual direction |
| Product/price/stock identity across surfaces | Required canonical data rule |
| Seller-managed local delivery; no launch carrier API | Legacy behavior to adopt/adapt |
| Buyer receipt confirmation before inspection and payout eligibility | Agreed business requirement |
| 48-hour inspection period | Legacy default; Project Owner confirmation required |
| Paystack custody/escrow/delayed settlement/split/payout | Provider/legal confirmation required |
| FYNX 5% marketplace fee and who pays | Project Owner approval required |
| Create single-step screen vs Camera → Edit & Compose | Reconcile; proposed primary flow is Camera → Edit & Compose |
| Amina and Amara demo personas | Treat as different roles unless owner decides otherwise: Amara is signed-in buyer; Amina/Amina's Atelier is seller/creator. Keep sample identities consistent across references. |
| Conventional voice/video calls | Release/operational decision required; do not show active controls unless implemented |
| LIVE mode | Disabled/Coming Soon until product and operations are approved |
| Advertising Centre and charging model | Separate product, store-billing, provider and commercial approval |
| Notifications | Reference supplied; refined compact-row layout and unread-state behavior still need visual acceptance |
| Settings, Camera and Editor | Written specifications are present; confirm whether separate final images are required before visual lock |
| Cart, Checkout/Payment, Orders/Tracking, Shopfront, Groups/Communities, Search Results/Filters | Additional references supplied as VIS-15–VIS-20; behavior/state acceptance remains required |
| Product listing form, address management, returns/refunds/disputes, advertising and Owner Admin detail screens | Supporting route specifications are required; generate separate mockups only where a dedicated visual decision is useful |

## 11. Phase and delivery boundary

This is Phase 0 product/legacy/UX reconciliation. It does not authorize production app implementation or live payments.

Phase 0 must finish evidence-based route and journey reconciliation, legacy behavior classification, technical POC review and external dependency identification. Track all nine Phase 0 tasks and their evidence in the [Phase 0 Master Deliverable and Exit Register](research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md). Phase 1 then expands every feature and route into the final approved blueprint, closes product decisions, assigns owners and acceptance criteria, and obtains Project Owner approval before production foundation work.

No item is GREEN because it appears in this document. GREEN requires the implementation, real journey, backend behavior, security, tests, CI and device evidence required by the governing engineering rules.

## 12. Source evidence to preserve

- Current FYNX 2.0 governance: Master Specification, Feature Register, Navigation and Screen Map, Decision Log, Design System, UI/Navigation/Interaction Rules, Marketplace Product Experience, Architecture Decisions, Security/Privacy/AI Rules, Compliance Register and Phase 0 Authorization.
- Old FYNX read-only evidence: old repository commit ccfb41b726f2ebc722ee94f92379065c465a8073; docs/FYNX_MARKETPLACE_MASTER_ARCHITECTURE.md; backend/marketplaceCheckoutOrder.js; backend/marketplaceShipping.js; backend/marketplaceCompletion.js; backend/marketplaceInspectionExpiry.js; backend/marketplaceSettlementWorker.js; backend/marketplacePaystackWebhook.js; and the related marketplace verifier scripts.
- Selected visual references: filenames recorded in VIS-01–VIS-20. Some source image bytes are not present in this repository; the filename and written description do not substitute for pixel-level image inspection.
