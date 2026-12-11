# FYNX 2.0 — Connected Product, Screen and Interaction Specification

**Origin phase:** FYNX Phase 0 — Product Discovery and Technical Validation; comprehensively refreshed for Phase 1 P1-004  
**Original task ownership:** FYNX-P0-001 (legacy requirements reconciliation), FYNX-P0-002 (product/UX route and journey reconciliation), FYNX-P0-008 (Project Lead integration)  
**Current use:** Canonical Phase 1 screen, visual and interaction specification. This document supersedes the former Phase 0 working status and is the current screen-level source of truth; update this document in place rather than creating competing screen catalogues.  
**Status:** ACTIVE — Phase 1 P1-004 working baseline; screen contracts are being completed against the 27-image visual reference compilation. It does not authorize production implementation. Phase 0 is CLOSED — BOUNDED GO; Phase 1 is ACTIVE; Phase 2 is not authorized.  
**Baseline:** FYNX-2.0 `main` at `81a37afc60635510ba8a71be67967b3f0fe5be5b`, inspected 2026-12-11 before this Phase 1 P1-004 branch update. The branch includes the Phase 1 screen-specification changes under review; the exact reviewed branch head is the authority for this PR.  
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
**Reference:** watermarked_img_14831533339280642023.jpg  
**Status:** Reference selected — correction/refinement required.

**Top-to-bottom composition**
1. System status bar.
2. Header row: FYNX 2.0 brand, user-selected/consented area or region pill where location is enabled, notification bell and shopping bag/cart icon. Do not hardcode Lagos or assume location permission.
3. Full-width search field with microphone and filter affordances.
4. Stories row.
5. FYNX AI Assistant card with Ask AI entry.
6. Horizontal shortcut chips, including Marketplace and relevant categories.
7. Featured Local Businesses section.
8. Shoppable social feed cards, including creator/seller content.
9. Handpicked Marketplace product cards.
10. Fixed five-tab navigation with Home active.

**Control contracts**
- Bell → Notifications.
- Bag/cart → Cart, not Marketplace.
- Search → universal search with recent/suggested queries.
- Marketplace shortcut → Marketplace Home.
- Category chips → filtered Discover/Marketplace results as appropriate.
- Story avatar → Story Viewer.
- AI card → AI Assistant.
- Product card → canonical Product Details.
- Shop/creator identity → Public Profile or Public Shopfront, depending on the tapped target.
- Like/comment/share/save controls update the canonical social post state and show failure/retry behavior.

**Corrections**
- Refine spacing and central Create alignment.
- Keep cart visually distinct from Marketplace entry.
- Prevent product cards, text and buttons from clipping.
- Do not duplicate search or Marketplace headings.
- Preserve product identity and current price/availability from the canonical listing.

### VIS-02 — Discover
**Reference:** watermarked_img_8993534357623637653.jpg  
**Status:** Reference selected — correction/refinement required.

**Top-to-bottom composition**
1. Header and universal search.
2. Prominent Marketplace entry/pill.
3. Trending topics and discoverable interests.
4. Short-video/Reels discovery. Live discovery is shown only if live broadcasting/viewing is separately approved, moderated and operational; otherwise it is omitted.
5. Creator/people discovery.
6. Nearby shops/businesses.
7. Curated products/collections.
8. Five-tab navigation with Discover active.

**Control contracts**
- Search → Search Results with type filters.
- Marketplace entry → Marketplace Home.
- Trend/topic → topic results.
- Video tile → full-screen video viewer with creator, caption, sound, hashtags, mentions and real engagement controls.
- Creator → public profile.
- Shop → Public Shopfront.
- Product → Product Details.

**Corrections**
- Add clear creator discovery and contextual AI entry.
- Fix clipped cards and ensure the full action area is reachable.
- Avoid duplicate Marketplace/search controls.
- Preserve the active Discover state and scroll position on return.

### VIS-03 — Marketplace Home
**Reference:** watermarked_img_17081901013392313581.jpg  
**Status:** Reference selected — add Seller Centre and fulfillment cues.

**Top-to-bottom composition**
1. Marketplace header and search.
2. Category chips.
3. Curated/seasonal banner.
4. Featured shops; show a verified status only when the shop has passed the actual documented verification process, with the verification scope made clear.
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
3. Product title, price in the selected market's configured currency, condition, availability and trustworthy rating summary. Do not hardcode NGN before the launch-market/currency decision (DEC-014).
4. Variant/option selector with stock-aware availability.
5. Seller/shop identity card and Message Seller action.
6. Description, structured specifications and category-specific attributes.
7. Delivery/pickup options, seller coverage and fee/estimate.
8. Returns, cancellation and buyer-protection information, limited to policies and protections actually approved and operational; do not imply custody/escrow or guaranteed outcomes.
9. Reviews and verified-purchase indicators.
10. Sticky bottom purchase actions: Add to Cart and Buy Now where checkout is enabled; Ask Seller remains a distinct secondary action.

**Control contracts**
- Back → exact source list/feed/shop with state retained.
- Gallery → zoom/full-screen media.
- Save → Wishlist.
- Message Seller → Open Chat with canonical product context.
- Variant selector → updates selected variant, price/stock and availability.
- Delivery/pickup selector → seller-configured delivery or pickup options, service area and applicable fee; this does not imply a carrier API or FYNX-operated delivery fleet.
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
- Product Listing must expose structured fields: product title, price in the selected market's configured currency, stock quantity, SKU where applicable, category, condition, variants/options, description, delivery/pickup and listing media. Do not hardcode Naira/NGN before the launch-market/currency decision (DEC-014).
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
- Reminder → the relevant reminder target only if a separate reminder capability is approved and included in the release; reminders are not assumed to be in scope.
- Security update → Security Settings.

**Corrections**
- The updated compact row design is still required.
- Include message notifications.
- Resolve unread-count meaning; do not use ambiguous labels such as All 8 unless the count definition is clear.
- Prevent the final row/actions from being hidden by the system navigation region.
- Deleted/private targets resolve to a safe unavailable screen.

### VIS-10 — Me / User Profile
**Reference:** watermarked_img_10289965805732005818.jpg  
**Status:** Reference named and described; confirm the source image asset before pixel-level approval.

**Top-to-bottom composition**
1. Profile header with identity, handle and edit/share actions.
2. Profile statistics and bio.
3. Personal/business shop card with Seller Centre entry when the account has seller access.
4. Content tabs: Posts, Videos and Saved. Do not add a Liked tab unless it is explicitly approved in P1-001; the UI rules prohibit adding Reposts/Likes tabs by imitation alone.
5. Personal shortcuts for Orders/Purchases, Saved items, history, Wallet and Settings/Privacy/Help as approved.
6. Five-tab navigation with Me active.

**Control contracts**
- Edit → Edit Profile.
- Share → public profile share link.
- Shop card → Public Shopfront or Seller Centre depending on owner context.
- Posts/Videos/Saved → correct scoped collections. A Liked-content collection remains an open product decision and is not a default profile tab.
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
**Reference:** written specification; no separate generated image confirmed.  
**Status:** Written specification — layout correction required.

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
**Reference:** written specification; no separate generated image confirmed.  
**Status:** Written specification — proposed primary Create workflow.

**Top-to-bottom composition**
1. Full-screen camera workspace; close X left, compact Flash/Aspect/Timer/Settings control group centred, camera flip right.
2. Live viewfinder with focus/exposure reticle and accessible exposure control.
3. Right-side creative tool rail: Speed/Timer, Layout, Filters and Lighting/Tone, with no duplicated timer action. Beauty/advanced effects and Audio/Music remain hidden or disabled until their scope, licensing, moderation and platform-policy requirements are approved.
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
**Reference:** written specification; no separate generated image confirmed.  
**Status:** Written specification — proposed primary editing/publishing workflow.

**Top-to-bottom composition**
1. Back, Edit & Compose title, Undo/Redo and Save Draft. One clear forward/publish action only.
2. Media preview with duration, cover selector and expand control.
3. Horizontally scrollable editor tool strip: Trim, Crop, Filters, Text, Stickers, Voiceover, Speed and Captions. Advanced Effects and Music remain gated until their scope, rights/licensing, moderation and platform-policy requirements are approved.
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

**Rules:** Cart is not an order or payment. Show unavailable items and exact separate delivery charges. Use authoritative listing prices/stock and the selected market's configured currency; do not hardcode NGN before DEC-014 is resolved. Do not copy sample people, shops, products, prices or quantities from the image.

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
125. My Posts/Videos/Saved; a Liked-content route remains unapproved and must not be exposed unless P1-001 records that decision.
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
The old FYNX implementation used a 48-hour inspection period after buyer-confirmed receipt. For FYNX 2.0, the Project Lead's Phase 1 product direction is a 24-hour default, matching the latest Orders/Tracking visual reference and recorded in DEC-033. An active dispute blocks auto-completion.

**FYNX 2.0 product direction: 24 hours after buyer-confirmed receipt.** The previous 48-hour period is historical old-app behaviour, not the current FYNX 2.0 default. The 24-hour policy still requires category-aware consumer-policy/legal validation before live activation. The timer must not start merely because the seller marks an order shipped or a rider reports delivery. If the buyer has not confirmed receipt, the system must not infer that the goods arrived or start the buyer inspection timer.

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

The old repository used a configurable fee model and a historical 5% default in code. FYNX 2.0's product direction is that the seller bears the platform service fee, disclosed transparently and deducted from seller proceeds only under an approved settlement model. The rate, category rules, tax, provider fee bearer and refund treatment require a separate financial model and approval. Do not silently make the old code's 5% default the commercial policy.

### 7.7 Provider and legal boundary
The old repository used Paystack payment verification, webhook reconciliation and transfer/payout workflows. That is historical implementation evidence only.

The current FYNX 2.0 direction is Nigeria-first with NGN initial currency (DEC-014), and Paystack is the preferred first payment integration candidate (DEC-017). These product choices do not authorize live checkout, split settlement, custody, escrow, delayed settlement, refunds or seller payout. FYNX must obtain account eligibility confirmation and written provider/legal approval for the exact marketplace/custody/settlement/refund/split/payout arrangement. General approval to accept payments is not proof that delayed marketplace settlement or custody is approved.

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
| 24-hour inspection period | FYNX 2.0 product direction after buyer-confirmed receipt; policy/legal validation before activation |
| Paystack preferred candidate; custody/escrow/delayed settlement/split/payout | Account eligibility and written provider/legal confirmation required; no live activation assumed |
| Marketplace fee payer and rate | Seller-paid platform fee direction selected; rate, category rules, tax, provider fee bearer and refund treatment require financial modelling and approval |
| Create flow | One canonical Create Studio → capture/select → Edit & Compose → Feed, Status or structured Shop Listing; VIS-05 capabilities are integrated, not a duplicate composer |
| Amina and Amara demo personas | Treat as different roles unless owner decides otherwise: Amara is signed-in buyer; Amina/Amina's Atelier is seller/creator. Keep sample identities consistent across references. |
| Conventional voice/video calls | Later/gated under DEC-037; no active controls until operational, privacy, permission and abuse controls pass |
| LIVE mode | Disabled/Coming Soon until product and operations are approved |
| Advertising Centre and charging model | Separate product, store-billing, provider and commercial approval |
| Notifications | Reference supplied; refined compact-row layout and unread-state behavior still need visual acceptance |
| Settings, Camera and Editor | Visual references are included in the 27-image Library package; supporting sub-routes still require written interaction/state contracts |
| Cart, Checkout/Payment, Orders/Tracking, Shopfront, Groups/Communities, Search Results/Filters | Additional references supplied as VIS-15–VIS-20; behavior/state acceptance remains required |
| Product listing form, address management, returns/refunds/disputes, advertising and Owner Admin detail screens | Supporting route specifications are required; generate separate mockups only where a dedicated visual decision is useful |

## 11. Phase and delivery boundary

This is Phase 0 product/legacy/UX reconciliation. It does not authorize production app implementation or live payments.

Phase 0 closed under DEC-040 on 2026-12-09 with bounded limitations recorded in the [Phase 0 Master Deliverable and Exit Register](research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md). Phase 1 is now active: P1-001 resolves the release matrix and owner-gated product decisions; P1-002 expands feature contracts; P1-003 finalizes routes and navigation; P1-004 completes screen/design specifications; P1-005–P1-007 complete architecture, security/compliance and traceability. This historical screen/route consolidation is an input, not the final approved blueprint. Phase 2 production foundation work remains unauthorized until P1-008 and separate Project Owner authorization.

No item is GREEN because it appears in this document. GREEN requires the implementation, real journey, backend behavior, security, tests, CI and device evidence required by the governing engineering rules.

## 12. Source evidence to preserve

- Current FYNX 2.0 governance: Master Specification, Feature Register, Navigation and Screen Map, Decision Log, Design System, UI/Navigation/Interaction Rules, Marketplace Product Experience, Architecture Decisions, Security/Privacy/AI Rules, Compliance Register and Phase 0 Authorization.
- Old FYNX read-only evidence: old repository commit ccfb41b726f2ebc722ee94f92379065c465a8073; docs/FYNX_MARKETPLACE_MASTER_ARCHITECTURE.md; backend/marketplaceCheckoutOrder.js; backend/marketplaceShipping.js; backend/marketplaceCompletion.js; backend/marketplaceInspectionExpiry.js; backend/marketplaceSettlementWorker.js; backend/marketplacePaystackWebhook.js; and the related marketplace verifier scripts.
- Selected visual references: filenames recorded in VIS-01–VIS-20. Some source image bytes are not present in this repository; the filename and written description do not substitute for pixel-level image inspection.


---

# PHASE 1 P1-004 — CANONICAL SCREEN, VISUAL AND INTERACTION COMPLETION

**Phase:** 1 — Product Blueprint and Architecture Lock  
**Task:** FYNX-P1-004 — Complete screen specifications and design system  
**Status:** ACTIVE — consolidated screen contract; remaining approvals and detailed acceptance evidence are tracked below  
**Authority:** Project Owner's selected references and directions; current Master Specification, Navigation and Screen Map, Decision Log, Feature Register, Design System, UI Interaction Rules and applicable security/compliance rules  
**Reference package:** `FYNX 2.0 Reference Images Compilation & Visual Specification(1).pdf` in the Project Owner's Library (38 pages; 27 supplied visual images documented). The companion reference compilation is source evidence, not a competing product specification.

## 13. What this document controls

This is the single canonical screen-level specification for FYNX 2.0. It joins the selected visual references, screen hierarchy, feature placement, user actions, connected journeys, screen states, accessibility, safety, and cross-domain navigation.

- The **Master Specification** controls overall product purpose and scope.
- The **Feature Register** controls stable feature IDs and feature inventory.
- The **Decision Log** controls decisions and their status.
- The **Navigation and Screen Map** controls the canonical route hierarchy and navigation contract.
- This document controls screen composition, screen-level behaviour, reference alignment, and screen acceptance.
- The **Design System** controls shared design tokens and reusable component rules.
- Security, privacy, compliance and engineering governance documents remain authoritative for their domains.

Do not create a second screen catalogue or copy this content into a new master document. If this screen specification is revised, update it in place, update its version/date and the references that point to it, then run the stale-reference check in section 21.

### 13.1 Evidence labels

Use these labels in all screen work:

- **Visible in reference:** directly observable in the supplied image.
- **Documented requirement:** explicitly recorded in current FYNX product documents or Project Owner direction.
- **Recommended completion:** a design/interaction needed to make the journey coherent; recorded here as the proposed FYNX behaviour.
- **Not visible / not measurable:** not inferable from the static image. Do not claim that the reference proves it.
- **Gated:** may be specified, but must remain unavailable until its release, legal, provider, security or operational gate is satisfied.
- **Not yet verified:** no implementation/runtime evidence exists.

A visual reference is not a functional prototype. A control visible in an image is not permission to make it operational before the underlying capability is ready.

## 14. Visual reference register and authority

The Library reference package contains 27 visual images across its two supplied batches, documented over 38 PDF pages. The selected screen catalogue in this document contains 20 screen families (VIS-01–VIS-20). Some PDF sections combine more than one screenshot or screen family. The PDF's page numbers below are the PDF page numbers, not app route IDs.

| Screen ID | Canonical screen family | Reference source | Primary navigation / entry |
|---|---|---|---|
| VIS-01 | Home Dashboard / personal feed | Batch 2, PDF pp. 22–23 | Home tab |
| VIS-02 | Discover | Batch 2, PDF pp. 24–25 | Discover tab |
| VIS-03 | Marketplace Home | Batch 1 pp. 3–4 and Batch 2 pp. 26–27 | Discover → Marketplace; Home product cards |
| VIS-04 | Product Details | Batch 2, PDF pp. 28–29 | Product card, search, shopfront |
| VIS-05 | Original Create composer | Batch 2, PDF pp. 30–31 | Historical capability reference; canonical Create Studio flow uses VIS-13/14 |
| VIS-06 | Messages Inbox | Batch 2, PDF pp. 32–33; latest user-supplied Messages image is an additional current visual reference | Messages tab |
| VIS-07 | FYNX AI Assistant | Batch 2, PDF pp. 34–35 | Home, Discover, Messages AI entry |
| VIS-08 | Seller Centre | Batch 1 entry pp. 3–4; Batch 2 composite on p. 36 | Marketplace → Seller Centre |
| VIS-09 | Notifications Centre | Batch 1 pp. 1–2; Batch 2 composite on p. 36 | Home header bell / push deep link |
| VIS-10 | Me / Profile | Batch 2 composite on p. 36 | Me tab |
| VIS-11 | Open Chat / Conversation | Existing VIS-11 reference in the connected screen catalogue; review with the latest Messages reference | Messages Inbox, product/shop/order context |
| VIS-12 | Settings and Account Preferences | Batch 1, PDF pp. 5–6 | Me → Settings |
| VIS-13 | Create Studio / Camera | Batch 1, PDF pp. 7–8 | Central Create tab |
| VIS-14 | Edit & Compose | Batch 1, PDF p. 9 | Create Studio → Next |
| VIS-15 | Cart | Batch 1, PDF pp. 10–11 | Bag/cart action, Product Details |
| VIS-16 | Checkout and Payment | Batch 1, PDF pp. 12–13 | Cart → Checkout |
| VIS-17 | Orders and Tracking | Batch 1, PDF pp. 14–15 | Me → Orders; Notifications; Messages order card |
| VIS-18 | Marketplace Shopfront | Batch 1, PDF pp. 16–17 | Shop card, seller profile, product seller link |
| VIS-19 | Groups and Communities | Batch 1, PDF pp. 18–19 | Messages → Groups/Communities; community discovery entry |
| VIS-20 | Search Results and Filters | Batch 1, PDF pp. 20–21 | Home/Discover/Marketplace/Messages search as scoped |

### 14.1 Canonical reference selection and conflict handling

1. Use the latest Project Owner-supplied image as the latest visual correction for that same screen family. The Messages image supplied on 2026-12-11 is the current reference for Messages Inbox hierarchy and placement.
2. Where Batch 1 and Batch 2 show the same screen family, preserve unique useful capabilities but use one canonical screen and one canonical route. Do not implement two competing versions.
3. VIS-05 is a capability inventory for captions, hashtags, mentions, location, audience, product tagging and destinations. It is not a second independent publishing system. Those capabilities belong in the canonical VIS-13 → VIS-14 workflow.
4. Where an image contains sample names, prices, counts, locations or performance figures, treat them as design fixtures only. Never ship sample values as live user/business data.
5. The reference PDF explicitly states that exact pixel sizes, hex values, radii and some off-screen content cannot be measured from the screenshots. Do not invent them. Define responsive tokens and validate them on target devices.
6. If an image is absent, inaccessible or ambiguous, mark the screen as written specification or unresolved; do not claim pixel-level visual approval.

## 15. Shared FYNX app shell and placement rules

### 15.1 Five-tab shell

The fixed compact-width order is Home | Discover | Create | Messages | Me. Create is the raised central action. It is not a sixth feature menu. Marketplace is not a sixth tab.

- Show the shell on tab roots.
- It may remain on browse-level Marketplace Home, categories and search results with Discover selected.
- Hide it on focused/deep tasks: Open Chat, AI Assistant, Notifications, Settings, Seller Centre, Product Details, Cart, Checkout, Order Details, disputes, Create Studio and Edit & Compose.
- Every deep route has one clear back/close control and returns to the exact source route with relevant state restored.
- Do not duplicate the tab bar inside a nested screen.
- On larger window classes, a validated rail/drawer may replace the compact bar without changing the five logical destinations or their order.

### 15.2 Global visual composition

- One screen title owner. Header contains back/close, title/subtitle and contextual actions only.
- Safe-area-aware system region; no text or controls under cutouts, status bar or home indicator.
- Scrollable content has consistent horizontal gutters and vertical rhythm.
- Sticky actions are used only where the task needs them; they never obscure scroll content or the keyboard.
- Search fields, filter chips, section headers and cards align to the same content grid.
- Product imagery and actual message/feed content take priority over decoration.
- Premium pearl-white/light-neutral surfaces, silver borders, restrained glass effects, charcoal text and restrained state colours. Avoid heavy navy/blue-purple, dense gradients, excessive shadows and decorative clutter.
- A screenshot's relative placement is the design reference; responsive constraints, not fixed screen percentages or absolute coordinates, govern implementation.
- Every interactive target has accessible naming, appropriate hit area, focus/pressed/disabled/loading feedback and TalkBack/VoiceOver semantics.

## 16. Detailed canonical screen contracts

The following contracts define what each screen is for, what belongs on it, where its controls go, what they do, and how it connects to the rest of FYNX. They supplement the original VIS-01–VIS-20 catalogue above; they do not create duplicate feature IDs.

### 16.1 VIS-01 — Home Dashboard

**Purpose:** a personal, connected home feed, not the full discovery catalogue and not the Marketplace home.

**Top-to-bottom composition**
1. App header: FYNX identity, user-selected/consented location control where enabled, Notifications bell with unread state, and cart/bag shortcut only if it is the approved cart entry.
2. Global search entry with a clear search destination and scope.
3. Stories/Status rail, including the user's Add Status entry and followed accounts' available stories.
4. Contextual FYNX AI entry with a short invitation, not a large obstructive banner.
5. Compact topic/category shortcuts when they have real destinations.
6. Featured local businesses only when relevant, available and supported by actual business data.
7. Personal social feed: creator identity, content, timestamp, privacy/audience context, caption, media, like/comment/share/save actions and real counts.
8. Shoppable content/product card linked to the canonical listing/product record.
9. Compact Marketplace shelf or curated product cards with clear product image, name, price, seller, availability and View/Quick Add action.
10. Five-tab shell with Home active.

**Actions and destinations**
- Tap story → full-screen Status viewer; Add Status → same canonical Create Studio with Status destination.
- Tap post body/media → Post Detail; tap author → profile; like/comment/share/save update real server-backed state.
- Tap product card → Product Details; quick add → cart confirmation and cart state, never fake success.
- Tap Marketplace shortcut/shelf → Marketplace Home.
- Tap bell → Notifications; tap AI entry → Assistant with relevant context and user control.
- Search → Universal Search, retaining the query and scope.

**Required states:** first-use/onboarding empty feed, loading skeleton, populated, pagination, no network/stale cached feed, failed refresh/retry, blocked/private/deleted post, muted content and permission denial for Status.

**Do not:** turn Home into a second Discover; repeat Marketplace headings; show fabricated engagement or stock; let a sponsored placement masquerade as an ordinary post.

### 16.2 VIS-02 — Discover

**Purpose:** exploration beyond the user's existing social graph. It is the primary discovery gateway for Marketplace.

**Top-to-bottom composition**
1. Discover header and user-controlled location context where enabled.
2. Universal search field with voice input only when supported and permissioned.
3. Scope/category chips: All, Marketplace, Fashion, Beauty, Tech, Home/Art and other data-backed categories.
4. Trending topics/hashtags.
5. Short-video/Reels discovery cards, with creator attribution and a product price/link only where a canonical product is genuinely tagged.
6. Nearby businesses/shops with location consent, evidence-backed ratings and Visit Shop.
7. Curated collections and product picks with canonical product identity.
8. Optional editorial/creator discovery shelves, with ranking explanation/control where applicable.
9. Five-tab shell with Discover active.

**Actions:** search opens VIS-20; topic opens scoped results; Reel opens full-screen viewer; product overlay opens VIS-04; shop card opens VIS-18; Marketplace chip opens VIS-03. Recommendation controls allow users to tune, hide or report content.

**Rules:** Live content is not assumed to be active; show it only after separate release and operational approval. Do not imply nearby location if permission is denied. Ads are always labelled and never alter organic ranking invisibly.

### 16.3 VIS-03 — Marketplace Home

**Purpose:** a first-class shopping destination within Discover, optimized for browsing real listings and shops.

**Top-to-bottom composition**
1. Marketplace title, location selector where consented, cart icon with accurate count.
2. Search products, shops, brands and categories; filter action opens filters.
3. Horizontal category chips with horizontal scroll and no clipped final category.
4. Curated Nigerian craftsmanship/collection shelf only where editorial data exists.
5. Featured shops/artisans with location, specialty and evidence-backed rating.
6. Trending collections.
7. Two-column product grid with consistent image ratio, name, seller, price, rating/review count where real, availability and wishlist/add action.
8. Five-tab shell with Discover active if this remains a browse-level route.

**Actions:** search → VIS-20; filter → filter sheet/results; shop → VIS-18; product → VIS-04; cart → VIS-15; Seller Centre entry → seller workspace if authorized, or onboarding if not.

**Rules:** seller products and availability come from canonical listing data. No duplicated product data in promotional cards. Seller Centre is not another consumer tab. Do not show an inactive/empty seller dashboard as though the current user owns a shop.

### 16.4 VIS-04 — Product Details

**Purpose:** give a buyer enough accurate information to decide, contact the seller or purchase.

**Top-to-bottom composition**
1. Back, title, share, wishlist and cart actions.
2. Product media gallery: photos plus optional listing-native short product video; show media count and playback state.
3. Product title, price, genuine availability/variant selection, seller/location, rating/reviews and sales facts where verified.
4. Seller/shop trust card with Visit Shop and Message Seller.
5. Description and specifications.
6. Variants, size/colour/options and stock availability.
7. Delivery/pickup choices and seller-configured coverage/fees, clearly labelled estimates.
8. Customer reviews with verified-purchase provenance and report action.
9. Sticky bottom actions: contextual Message Seller, quantity/variant, Add to Cart, Buy Now (only if checkout is enabled).

**Actions:** product media opens viewer; tagged product video resolves to the same product; seller link opens VIS-18; Message Seller opens a product-context conversation in VIS-11; Add to Cart updates VIS-15; Buy Now follows the same checkout contract as Cart.

**Rules:** price, stock, seller, variants and fulfilment are server-authoritative. A stale/unlisted item cannot be purchased. Do not fabricate reviews or badges. Do not promise protected funds unless the exact provider/legal model is approved and operational.

### 16.5 VIS-05 — Original Create composer (capability reference, not a second composer)

Retain its unique capabilities: photo/video/story/text mode intent, multi-media selection, caption, hashtag, mention, emoji, location, audience, comments settings, product tagging, share-to-Marketplace Feed and advanced accessibility/alt-text controls. These are mapped into VIS-13 and VIS-14. The Product Listing destination opens the structured listing flow, not a social caption form pretending to create a listing.

### 16.6 VIS-06 — Messages Inbox (latest reference governs)

**Purpose:** one communication hub with clearly separate private chats, Groups, Communities and order-linked shop conversations.

**Top-to-bottom composition**
1. Header: “Messages 2.0” and “Chats & Communities” subtitle; compose/new-message action and optional search shortcut.
2. Shared search field: searches chats, groups, communities and order/shop conversations that the current user is authorized to access. Voice search is optional and permissioned; filter/settings control opens scoped search filters.
3. Horizontally scrollable destination chips, in this order: **Chats**, **Groups**, **Communities**, **Orders / Shop Chats**. The final chip must never be clipped or inaccessible. Each chip displays a real unread count only when applicable.
4. Contextual recent contacts/status strip with a “+ New” action. Online indicators are optional, privacy-controlled and must not reveal presence against user settings.
5. Active destination's conversation/list rows. Each row has avatar/group/shop identity, display name, verification/business label only when verified, last-message preview, timestamp, unread count, mute/pin/delivery status as appropriate and relevant media/product thumbnail.
6. Contextual FYNX AI Shopping Assistant card near the lower content region, not fixed over list content. It opens AI Assistant with no private chat contents sent unless the user explicitly selects/shares them.
7. Five-tab shell with Messages active.

**Destination behavior**
- **Chats:** one-to-one conversations and any supported direct business conversation not tied to a specific order. A conversation has one canonical thread ID; product context is optional.
- **Groups:** member-based group conversations, with member count, unread state and role-aware group management. Opens the Groups view/list, then Group Chat and Group Info.
- **Communities:** interest/local/business communities. Community discovery, membership, posts/events and moderation are distinct from a normal group chat. A community may link to one or more group discussions, but they are not the same entity.
- **Orders / Shop Chats:** order-linked buyer/seller conversations. Each item must show the real shop/order/product context and link to the canonical order detail. It is not an independent order database or replacement for My Orders.

**New/compose behavior:** “+ New” and compose open one action sheet with New Message, New Group and Discover/Join Community where authorized. Do not create a separate duplicate composer route for each inbox chip. Creating a community is a distinct permissioned flow.

**Inbox interaction rules**
- Selecting a chip changes the list and preserves search/query and scroll state where practical.
- Search results identify their entity type and open the correct canonical route.
- Unread counts update only after authoritative read-state events; do not clear unread merely because a row was rendered.
- Muted conversations remain visible with a muted indicator and do not send disallowed push notifications.
- Sent/read checks are shown only for the current user's own outgoing messages and only when receipt settings permit.
- Product thumbnails open the canonical product; order preview opens Order Details; a seller chat never becomes the source of truth for payment or delivery status.
- Empty states are specific: no chats yet, no groups joined, no communities joined/discovered, no order conversations. Provide a relevant next action.
- Search, loading, pagination, offline/stale, request/blocked, deleted account and sync-failure states must be designed.

**Latest reference corrections:** the latest user-supplied image is the governing inbox arrangement. Preserve the title/subtitle, search field, four destination chips, horizontal contact strip, conversation rows, AI shopping assistant and bottom five-tab bar. Improve the image's clipped “Orders / Shop Chats” chip by making the filter rail horizontally scrollable or responsively compact. Ensure the AI card does not cover the last conversation row.

### 16.7 VIS-11 — Open Chat / Conversation

**Purpose:** a focused conversation surface, not a mini social feed or order-management screen.

**Top-to-bottom composition**
1. Back, participant/group/shop identity and verified status only when evidenced; contextual call/info actions.
2. Optional shared product/order context banner above messages, linked to canonical product/order records.
3. Date separators and chronological message timeline; clear incoming/outgoing alignment.
4. Message actions: reply, react, copy, report, delete/edit where policy allows; attachment/media viewer; voice note playback with duration and progress.
5. Composer anchored above keyboard/navigation insets: text field, attachment affordance, voice-note control and send action.
6. Optional contextual product/order action shortcuts when the thread has that relationship.

**Rules:** message delivery, sent, delivered, read and failed states are distinct; retries do not duplicate messages; reconnect sync is idempotent; attachments respect access controls; voice notes are distinct from conventional calls. Call icons remain disabled/hidden until DEC-037's operational gate passes. Blocking/reporting and message requests must be accessible without exposing private information.

### 16.8 VIS-19 — Groups and Communities

**Purpose:** support both smaller member-based group conversations and broader interest-based community spaces without collapsing them into one feature.

**Communities discovery/list screen composition**
1. Header “Communities”, accurate unread/activity badge, Create Group action where permissioned, search and notifications.
2. Search groups/topics/communities field with filters.
3. Segmented scopes: Discover, My Groups, Trending, Local (location-based only with consent).
4. Pinned/active announcements and upcoming event cards with dates/time zone and View Event.
5. My Active Groups list: thumbnail, name, member count, public/private label, latest activity and unread badge.
6. Featured Communities for You cards: cover, name, category, member count, privacy/access label and Join/Request to Join.
7. Explore Categories chips (Fashion, Technology, Business & Trade, Art & Craft, Local, Entertainment etc.).
8. Messages tab remains the selected primary navigation context where this is a Messages child route.

**Group vs Community entity rules**
- A **Group** is a bounded membership space with member roles, join/invite rules, group chat and optional shared posts/files/events. It can be private, invite-only or public.
- A **Community** is a broader topic/interest/local space with a public discovery/profile surface, guidelines, moderation, posts/announcements/events and one or more linked discussion groups. A community may have no chat group until one is created.
- Do not create two duplicate data records for the same group/community just because both appear in discovery.
- Membership, moderator roles, owner transfer, invite expiry, bans, report/appeal, content removal and leave/delete rules must be explicit.
- Join and request-to-join are different states. Private communities do not expose members-only content before authorization.
- Trending is based on explainable aggregate activity, not private message contents. Local discovery requires location consent.
- Events require time zone, host, attendance privacy, cancellation and reminder decisions; do not imply reminders are already approved or operational.

**Group Chat and Group Info routes**
- Group chat uses VIS-11 conversation primitives with group identity, role-aware actions and member list.
- Group Info includes description, rules, visibility, invite link controls, member roles, pinned items, media/shared links, mute/notification preferences, report and leave.
- Member management supports invite, role change, removal, ban, appeal and audit trail according to role; prevent privilege escalation.
- Moderation actions are server-authorized and auditable.

### 16.9 Orders / Shop Chats and My Orders — linked but distinct

**Orders / Shop Chats** is a Messages inbox filter containing communication threads associated with an order or seller/shop context. **My Orders** is the buyer's order-management route; **Seller Orders** is the seller's operational queue. All three read the same canonical order record and display role-appropriate information.

- Order chat header/context shows order reference, shop, relevant product/variant and current server-confirmed order status.
- Buyer actions in chat are contextual shortcuts to My Orders/Order Details: Track, confirm receipt (only when eligible), report a problem/open dispute, contact support and view product.
- Seller actions in chat are limited to seller-authorized order actions and open Seller Orders/Order Details; no seller action can confirm receipt for the buyer.
- A conversation message saying “shipped”, “delivered” or “refunded” does not change order state. Only authorized order workflow events do.
- Chat cannot override the order/payment/fulfillment/dispute state machines.
- Deleted/closed orders remain in history under retention policy; their conversation context remains appropriately accessible.

### 16.10 VIS-15 — Cart

- Header, item count and Continue Shopping action.
- Group line items by seller, not one undifferentiated basket.
- Each line shows canonical product thumbnail/title, selected variant, seller, current price, stock/availability, quantity stepper, save for later and remove.
- Show seller-specific delivery or pickup availability, fee and estimate only from current seller configuration.
- Promo code area validates server-side and clearly states expiry/eligibility.
- Order summary itemizes products, per-seller delivery, discounts, marketplace fee (if approved), payment fee treatment and total.
- Sticky Proceed to Checkout action shows authoritative current total and is disabled for unavailable/invalid items.
- Multi-seller cart produces a parent checkout group with separate seller child orders. Seller-specific fulfillment, disputes and payout eligibility remain separate.

### 16.11 VIS-16 — Checkout and Payment

- Delivery address card with Change/Add; do not expose unnecessary personal data to other sellers.
- Order items grouped by seller; delivery/pickup option and instructions are selected per seller.
- Payment methods are only those actually supported, approved and enabled for FYNX's account and the launch market.
- Show exact server-calculated total and transparent breakdown before authorization.
- Terms checkbox opens the current terms/policies; consent is recorded with policy version.
- Payment confirmation screen must distinguish initiated, pending, successful, failed, cancelled and reversed. Client redirect is never proof of payment.
- If no approved protected-funds arrangement exists, checkout must not promise escrow, custody or delayed settlement. The gated transaction experience remains disabled or limited to a legally/provider-approved alternative.
- Do not show a FYNX Wallet payment method as live until WAL/PAY gates pass. Do not display fake saved cards, account numbers or successful payment states.

### 16.12 VIS-17 — Orders and Tracking

- Header with My Orders, search and help/support.
- Status filters: All, Awaiting Payment, Processing, Dispatched, Delivered, Cancelled, Disputed; chips must scroll and never clip.
- Order card shows reference, date, seller, product/variant/quantity, amount and current authoritative status.
- Timeline separates payment confirmation, seller preparation, dispatch, seller/rider delivery evidence, buyer-confirmed receipt, inspection, dispute/return/refund and completion.
- Actions are state-dependent: Pay/Retry only when valid; Track Delivery where data exists; Contact Seller; Confirm Receipt only for the buyer and only when evidence/eligibility rules pass; Report a Problem/Open Dispute; Review after eligible completion.
- Seller/rider delivery evidence never equals buyer confirmation.
- Proposed FYNX default inspection policy: 24 hours after buyer-confirmed receipt, with the countdown and timezone visible. Active dispute pauses automatic completion and blocks conflicting payout/refund. See DEC-033; no timer starts from dispatch or a seller/rider delivery report.
- Pickup uses a separate handover confirmation; it must not be represented as carrier delivery.
- Return/refund/dispute eligibility and outcome are policy-backed and visible to both parties.

### 16.13 VIS-18 — Marketplace Shopfront

- Cover/brand area, back/share/more; shop identity and evidence-backed verification.
- Shop description, location (only if owner published/consented), response indicators and genuine rating/order facts.
- Trust summary, shop tabs (Products, Collections, Reviews, About).
- In-shop search and category/sort filters.
- Product grid links to canonical listings.
- Message Seller and Follow Shop are distinct actions.
- Delivery/returns summary links to current policy and seller-configured options; do not promise a blanket 7-day return if the actual product/policy/legal exception differs.
- Shop owner editing and staff permissions are managed in Seller Centre, not by public shop visitors.

### 16.14 VIS-08 — Seller Centre

- Role-aware seller workspace nested in Marketplace; not a bottom tab.
- Header with Seller Centre, notifications and settings.
- Merchant identity card and store status using verified/current records only.
- Core action tiles: Add Product, Manage Products, Manage Orders and Store Settings.
- Order summary uses real counts for Pending, Ready to Ship, In Transit and Completed.
- Inventory preview shows current stock/low-stock where data exists.
- Sales overview and conversion analytics are hidden until enough reliable event data exists; no fabricated totals or percentages.
- Customer activity preview respects staff permissions and privacy.
- Seller-team role management is explicit; staff cannot access owner-only or financial actions without permission.
- Advertising Centre is a separate later/gated area, not a prerequisite for listing or order operations.

### 16.15 VIS-09 — Notifications Centre

- Header, unread count, Mark All as Read and notification settings.
- Filters for All, Social, Orders, Messages and Updates; seller/mentions categories may appear for relevant accounts if supported.
- Group by Today/Yesterday/date; each row shows actor/source, concise event, timestamp, unread state and one clear contextual action.
- Each notification deep-links to the exact authorized post, profile, chat, order, shop or security destination.
- Mark read, mark all read, mute category and preference controls update durable state.
- Deduplicate repeated provider/system events; never expose private data in notification previews against user settings.
- Seller/order notifications are distinct from social activity; security alerts are prominent and cannot be silently suppressed by unrelated filters.

### 16.16 VIS-10 — Me / Profile

- Header with profile identity, share and Settings.
- Profile identity card: avatar, display name, handle, bio, location only if published/consented, follow/follower/post counts from real data, Edit Profile and Share Profile.
- Personal posts/videos/media grid with privacy respected.
- Business/shop card appears only when a linked business identity/shop exists; Seller Centre shortcut is role-aware.
- Orders & Tracking, Saved Products/Wishlist, Purchases/History, Wallet (enabled capabilities only), Settings & Privacy and Help & Support are clear routes.
- Do not make a Liked tab the default unless separately approved. Saved and Liked are not interchangeable.
- Personal profile, business profile and seller permissions are linked but distinct identities/roles.

### 16.17 VIS-12 — Settings and Account Preferences

Group settings by purpose: Account/Profile; Privacy & Security; Notifications; Language/Region; Appearance/Data/Accessibility; Storage/Downloads; Help/Support; About/Legal; Logout and account deletion. Each row opens a real sub-route with back restoration. Security settings include sessions/devices, password, two-step verification and recovery. Language supports approved FYNX language plan. Location and contact sync are opt-in. Destructive account actions require clear consequences, re-authentication where appropriate and a recoverable support path.

### 16.18 VIS-13 — Create Studio / Camera

- Full-screen capture surface with close, flash/aspect/timer/settings, front/back camera and accessible controls.
- Modes: Photo, Video, Status/Story; LIVE remains disabled/hidden until separately approved.
- Gallery entry, shutter/record control and Next.
- Contextual capture tools must not overlap the viewfinder or camera permission prompt.
- Next is disabled until valid media exists; capture interruption and permission denial have clear recovery.
- Product Listing is a structured listing destination, not merely a video/photo mode.
- No music/effects are enabled unless licensing, moderation and device performance gates are approved.

### 16.19 VIS-14 — Edit & Compose

- Preview selected media with correct aspect/crop and media count/duration.
- Editing tools are horizontally scrollable; no clipped final tool. Tool families: trim, crop, basic adjustments, text, stickers, voiceover, speed and captions, subject to approved rights/scope.
- Caption field, hashtag, mention, location consent, audience/privacy and comments settings.
- Product tagging links canonical products; “Share to Marketplace Feed” uses the same product/content identity and never creates duplicate listings.
- Destinations: FYNX Feed, Status and structured Shop Listing as allowed by selected creation intent. A listing uses required product attributes, price, variants, stock, delivery/pickup and policy fields.
- Save Draft and Publish have explicit states; failed upload resumes safely without duplicate posts/listings.
- AI-generated text is a draft and requires user review/confirmation before publishing.

### 16.20 VIS-07 — FYNX AI Assistant

- Header, AI identity, privacy/settings controls and conversation menu.
- Contextual task cards: Discover Products, Write Content, Business Assistance, Translate Languages and Get Help.
- Suggested prompts are optional shortcuts, not fixed fake content.
- Chat timeline distinguishes user and assistant messages, timestamps, citations/source links for external research and clearly labelled uncertainty.
- Product suggestions use real current listings and link to Product Details; AI cannot invent price, stock, seller verification or delivery.
- AI can research public external sources where permitted, but must cite sources and separate findings from app-only/private data.
- Sending messages, publishing content, changing listings, spending money or changing orders requires explicit user confirmation and authorized server action.
- AI usage/privacy controls explain what data is sent to providers; private conversations are not exposed to admins as default individual-level content. Admin insights use aggregated/de-identified trends unless a lawful, disclosed safety process requires otherwise.

## 17. Cross-screen user journeys and state ownership

### 17.1 Buyer journey
Home/Discover/Search → Marketplace → Product Details → Save/Message/Cart → Checkout (only when enabled) → Payment result → My Orders → Seller delivery/pickup evidence → buyer receipt confirmation → inspection → dispute/return or completion → eligible review.

### 17.2 Seller journey
Me/business identity → Seller onboarding/verification → Seller Centre → Add Product → listing review/publish → canonical listing appears in Marketplace/Discover/Home where eligible → buyer product chat/order → Seller Orders → prepare → seller-arranged delivery/pickup → buyer confirmation and support.

### 17.3 Community journey
Messages → Communities → Discover/Trending/Local → community detail/rules → Join/Request → community feed/announcements/events → linked discussion group where one exists → report/mute/leave.

### 17.4 Message/order journey
Product Details → Message Seller creates or opens a product-context thread. Checkout/order creation links the thread to the canonical order. Orders / Shop Chats lists the relevant thread. My Orders/Seller Orders remain authoritative for order actions and state.

### 17.5 Create journey
Create tab → Create Studio → capture/select → Edit & Compose → choose one canonical destination (Feed, Status or Shop Listing) → validate → explicit publish → durable result and deep link. Contextual shortcuts must route into the same workflow.

### 17.6 Required state model
Every applicable list/form/detail screen defines: initial/loading, populated, empty, partial, validation, submitting, success, failure/retry, offline/stale, permission denied, unauthorized/private/deleted target, disabled/gated, session expired and recoverable draft state. State must be driven by authoritative data, not screenshot fixture values.

## 18. Project Owner-delegated product direction for blueprint completion

On 2026-12-11 the Project Owner directed the Project Lead to research and decide product/UX details for the Nigerian-first FYNX product and to make the reference-image arrangement the basis of screen planning. The following directions are recorded for the blueprint. Legal/provider/operational activation gates remain separate and cannot be waived by a product design decision.

| Decision | Blueprint direction | Boundary |
|---|---|---|
| Launch market / currency (DEC-014) | Nigeria first; NGN as the initial market currency; keep country/currency/locale architecture multi-market ready. | Expansion markets require their own tax, consumer, privacy, payments and localization review. |
| Payment provider (DEC-017) | Paystack is the preferred first payment integration candidate for Nigeria, reflecting existing FYNX business engagement. | This is not a claim of approval for delayed settlement, custody, escrow, split settlement or payout. Verify FYNX account eligibility, provider terms, permitted flows and written approval before enabling any live transaction. |
| Buyer protection (DEC-020/031) | Preserve buyer receipt and inspection before seller proceeds become eligible. | No custody/escrow or delayed-settlement implementation until legal and written provider approval. If unsupported, disable the protected transaction flow rather than silently pay sellers immediately. |
| Inspection duration (DEC-033) | Use a proposed 24-hour inspection window after buyer-confirmed receipt, matching the latest Orders reference; active dispute pauses auto-completion. | Product policy must be checked against applicable consumer rights, product categories and refund/return law before activation. Delivery evidence alone never starts the timer. |
| Create flow (DEC-034) | One canonical Create Studio → capture/select → Edit & Compose → Feed, Status or structured Shop Listing. VIS-05 capabilities are folded into this flow. | No duplicate composer or second camera system. LIVE and rights-dependent tools remain gated. |
| Marketplace fee (DEC-036) | Seller-paid platform service fee, shown transparently and deducted from seller proceeds when an approved settlement model exists. | No fee rate is fixed here. Rate, categories, taxes, provider fee bearer, refunds and seller terms require a financial model and owner sign-off before charging. |
| Conventional calls (DEC-037) | Later/gated capability; voice notes and media messaging are separate core messaging capabilities. | No active call controls until service, consent, permissions, abuse handling, reliability, privacy and operating cost are approved. |
| Advertising (DEC-038) | Later/gated; begin with clearly labelled sponsored product/shop placements in Discover and Marketplace. No ads in private chats, Groups/Communities discussions, Orders/Shop Chats, checkout or payment confirmation. | Home placements, targeting, advertiser verification, budget charging, billing classification, user controls and campaign analytics require separate approval and policy review. |

### 18.1 Payment-provider research notes

Paystack's current developer documentation describes subaccounts and split payments as settlement allocation: after a payment settles, Paystack pays each party's share to their bank account. It also documents fee-bearer configuration. This is useful marketplace infrastructure, but **a split payment is not the same as holding customer funds pending inspection**. FYNX must not equate the feature with escrow or protected custody.

Research sources:
- [Paystack — Split payments](https://paystack.com/docs/v2/payments/split-payments)
- [Paystack — Multi-split payments](https://paystack.com/docs/v2/payments/split-payments/multi-split)
- [Paystack — Create a subaccount](https://paystack.com/docs/v2/payments/split-payments/subaccounts)
- [FCCPC — Online marketing and e-commerce consumer confidence principles](https://fccpc.gov.ng/fccpc-online-marketing-coys-streamline-operational-principles-for-enhanced-consumer-confidence/)
- [FCCPC — Consumer rights and responsibilities](https://fccpc.gov.ng/consumers/consumer-rights-responsibilities/rights-responsibilities/)

The FCCPC material highlights clear product/term disclosures, customer service and complaint resolution, truthful advertising, timely delivery, fair returns/refunds and privacy. These are product-design inputs, not a substitute for Nigeria-specific legal advice or current counsel review.

## 19. Screen-level gaps to close before P1-004 is complete

The visual references do not show every route or state. The following supporting screens still require written specifications and/or separate focused visual references where layout materially affects usability:

- Authentication: Welcome, Sign In, Create Account, verification, recovery, profile setup and permissions primer.
- Post Detail, comments/replies, likes list, share sheet, Status viewer, Status audience/viewers and creator profile.
- Public business profile and business identity switching.
- Category results, product filters/sort sheet, shop collections/reviews/about tabs and product compare/wishlist.
- Add/Edit Listing structured form, listing preview, moderation/review result, stock/variant management and listing lifecycle.
- Seller onboarding/verification, Seller Orders queue, order preparation/dispatch, pickup handover, delivery evidence and Seller Support.
- Address book, checkout validation, payment pending/failure/retry, order confirmation, order detail, inspection, return request, refund status, dispute evidence and resolution.
- Group detail, create group, Group Info, member management, invite link, community detail, community creation, community rules, moderation queue, event detail and event attendance.
- New Chat, message requests, attachment picker, shared media, voice-note recording/playback, message info and block/report flows.
- AI history, attachments, source/citation view, feedback, usage/privacy controls and AI error/retry.
- Wallet overview, transaction history/details/receipts and all gated funding/withdrawal/transfer screens.
- Owner Admin and delegated Staff Admin screens; separate from Me and Seller Centre.
- Support Centre, Help/Learning Centre, report case, appeal, account recovery and privacy/data request flows.
- Ad disclosure/preferences and gated Seller Advertising Centre, only when P1-001 disposition permits them.

For every supporting screen, specify whether it is a full route, modal, bottom sheet, inline state or external provider surface. Do not create a standalone route when a contextual sheet or inline state is safer and clearer.

## 20. Visual and functional acceptance checklist

A screen is not ready for design approval unless all applicable checks pass:

1. Correct canonical screen ID, route ID, owner and entry points.
2. Reference image and selected version recorded; conflicting references reconciled.
3. Correct top-to-bottom hierarchy and relative placement preserved.
4. One title/header owner; no duplicate titles or redundant search bars.
5. Every visible control has a defined action, destination and state.
6. No clipped filters, hidden buttons, horizontal overflow or content under fixed elements.
7. Scroll, sticky, keyboard, safe-area, system back and close behaviour defined.
8. Data shown is canonical, permission-checked and never fabricated.
9. Loading, empty, populated, partial, offline, error/retry, permission-denied and disabled/gated states defined.
10. Privacy, moderation, report/block and role permissions defined where relevant.
11. Accessibility labels, focus order, contrast, text scaling and TalkBack/VoiceOver behaviour defined.
12. Compact Android, standard Android, large Android/iPhone and relevant adaptive widths checked.
13. OPPO A5 CPH2727 is included as a primary physical Android validation device; record actual OS/API, density, dp dimensions, font scale and navigation mode when measured.
14. Visual runtime screenshots come from the exact tested commit and are compared with the selected reference.
15. Tests cover the screen's controls and complete user journey, not just rendering.

**P1-004 completion rule:** every VIS-01–VIS-20 screen and every required supporting route must have a completed screen contract or an explicitly accepted written-only treatment, route link, states, controls, dependencies, accessibility, test cases and visual evidence requirement. Open decisions and gated features remain explicit. No screen is considered implemented or runtime-verified by this planning document.

## 21. Document lifecycle and supersession — stale-instruction prevention

The Project Owner's documentation rule is adopted for all FYNX documentation:

1. One current authoritative document per subject. Update it in place when the subject is the same.
2. A replaced document must not remain in the active reading path as if it were current.
3. If an obsolete duplicate is no longer needed for audit/provenance, delete it in the same controlled PR that updates its inbound links and transfers any unique information.
4. If historical evidence is legally, technically or operationally important, retain it only under an explicit `HISTORICAL / SUPERSEDED — NOT CURRENT INSTRUCTION` label and link to the current replacement.
5. Update every inbound reference in READ_FIRST, AGENTS, Master Specification, Navigation Map, Roadmap, Feature Register, task registers and specialist handoffs.
6. Before merge, search the whole repository for the old title, old status phrases, old IDs, old route names and broken links.
7. Do not delete source evidence, test reports or decision rationale merely to make the repository look clean. Preserve provenance while removing conflicting instructions.
8. Add a CI governance check where feasible to detect stale Phase 0 active wording, multiple active screen specifications, broken canonical pointers and reused IDs.
9. PRs must state: current authoritative path, replaced/superseded paths, deleted paths, inbound links updated, repository-wide search performed and validation result.
10. Future chats must read the current canonical path from main; old chat summaries and historical docs are not instructions.

This policy is not permission to erase records required for audit. It is a rule against competing active instructions.

## 22. P1-004 handoff and remaining dependencies

- P1-001 owns the release matrix and formal dispositions for all Feature Register IDs.
- P1-002 owns complete feature contracts and data/API/permission/failure details.
- P1-003 owns the canonical route registry, deep links, back/return state and route transition matrix.
- P1-004 owns screen-level hierarchy, visual reference reconciliation, responsive design system and visual/interaction acceptance criteria.
- P1-005 owns architecture/data/API/event decisions.
- P1-006 owns security, privacy, safety and compliance controls.
- P1-007 owns requirement-to-test traceability and verification blueprint.
- P1-008 is the Project Owner review/Phase 1 exit and separate Phase 2 authorization gate.

No production code, UI implementation, live payment integration, real-money operation or Phase 2 work is authorized by this document.
