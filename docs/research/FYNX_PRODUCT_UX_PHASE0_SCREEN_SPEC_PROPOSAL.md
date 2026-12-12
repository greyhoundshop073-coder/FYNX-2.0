# FYNX 2.0 — Product/UX Phase 0 Screen Specification Proposal

**Task:** PUX-P0-03  
**Workstream:** Product, UX and Design  
**Date:** 2026-12-06  
**Status:** Proposal for Project Lead review — not an approved implementation baseline  
**Related proposal:** `FYNX_PRODUCT_UX_PHASE0_ROUTE_JOURNEY_PROPOSAL.md`  
**Scope:** Screen contracts and connected capability families; no production code

> This proposal deliberately avoids choosing the five- or six-tab shell, approving Release 1 scope, selecting providers, or changing canonical product decisions. It specifies the behavior that must be resolved for the core screen families whichever approved navigation model is selected. The Project Lead owns reconciliation and approval.

## 1. Purpose and operating rules

The previous route proposal identified canonical destinations and connected journeys. This document adds the screen-level contract: what each screen is for, what users see first, what every visible action must do, which states must exist, what data and permissions are required, and how the user returns safely.

The project must not turn these specifications into isolated visual shells. Every control is an entry point to a complete capability. The required engineering chain remains:

**USER INTENT → ENTRY POINT → VISIBLE CONTROL → CLIENT STATE → AUTHENTICATED API/REALTIME → SERVER AUTHORIZATION → DATABASE/STORAGE/PROVIDER → RESPONSE → UPDATED UI → COMPLETION → BACK/RETURN STATE.**

Rules applied throughout:

- One canonical destination per screen; entry source must not create duplicate screen implementations.
- Existing FYNX 2.0 governing documents take precedence. This is a proposal, not a replacement.
- Old FYNX is read-only evidence. Its features are candidates to adopt, adapt, reject or investigate—not automatic requirements.
- No fake data, placeholder success, disconnected controls or client-only security.
- No irreversible or consequential action without the required confirmation and server-side authorization.
- Back, close, system back and gesture back restore the exact prior context, including drafts, scroll and filters where safe.
- A screen is not complete until its normal, empty, loading, partial, offline, error, permission and recovery states are specified and verified.
- Proposed feature placement and release grouping remain provisional until the Project Lead approves the feature register and roadmap.

## 2. Shared screen contract

Every screen specification and implementation ticket must record:

1. **Identity:** stable route ID, canonical title, owning domain and parent route.
2. **Purpose:** user outcome and what success means.
3. **Entry points:** tabs, contextual actions, notifications, deep links, external shares and role workspaces.
4. **Audience and access:** signed-in requirement, active account identity, role, object visibility, block/mute restrictions and server authorization.
5. **Information hierarchy:** primary content, secondary content, primary action, secondary actions and overflow actions.
6. **Data contract:** source of truth, owner, query scope, pagination, cache policy, freshness and realtime events.
7. **Action contract:** validation, pending state, confirmation, idempotency, authoritative result, retry/undo and error recovery.
8. **Navigation:** exact forward destination, back destination, overlay dismissal order, deep-link cold/warm behavior and state restoration.
9. **States:** initial loading, refreshing, empty, partial, stale, offline, error, retry, permission denied, auth expired, not found, submitting, success and disabled/gated as applicable.
10. **Privacy and safety:** visibility, consent, report/block, moderation, data retention and disclosure.
11. **Accessibility/adaptation:** semantics, screen-reader order, keyboard/focus, text scaling, touch target, contrast, reduced motion, compact/medium/expanded layouts and long translations.
12. **Verification:** unit/API/database/UI/E2E tests, screenshot reference, analytics events and release acceptance criteria.

No ticket should proceed to implementation while any critical field is unknown. Unknowns must be explicitly marked as blockers or accepted risks by the Project Lead, never silently guessed.

## 3. Global shell and navigation behavior

### 3.1 Persistent shell

- Render only the primary destinations approved in the canonical navigation decision.
- Each destination has one clear label and consistent icon; do not rely on icon-only meaning.
- The shell must adapt to compact, medium and expanded widths. Do not shrink six tabs until labels become unreadable.
- The active destination is clear to assistive technology and visually distinguishable without color alone.
- Main destination state should survive switching tabs where practical and safe.
- A destination must not show a badge/count unless backed by a defined authoritative count and update policy.
- A hidden or role-gated destination must not leave a dead tab or unexplained empty screen.

### 3.2 Back-stack contract

- Push detail screens from the actual source route.
- Pop to the exact prior route and restore its meaningful state.
- Dismiss modal/sheet/dialog layers before popping the underlying screen.
- Preserve drafts and user-entered filters across temporary detours unless the user discards them.
- Cold-start deep links create a safe, minimal parent stack; warm-start deep links preserve the existing stack according to a documented rule.
- Auth expiry preserves the intended destination safely, rechecks access after sign-in, and explains if access has changed.
- Role/identity switching revalidates access and clears or refreshes unauthorized cached data.
- Never use a generic fallback-to-Home as a substitute for defining a route.

## 4. Home and social discovery screens

### 4.1 Home feed — HOME-001

**Purpose:** Help a signed-in person catch up with relevant permitted content and move naturally into meaningful social, discovery and commerce journeys.

**Information hierarchy:**
1. A single Home header with the approved account/avatar and global actions.
2. Status tray, if approved and if the viewer has eligible statuses.
3. Feed stream with clear author, timestamp/context, content and privacy/audience cues.
4. Post actions and contextual destinations.
5. Loading/refresh and pagination feedback that does not obscure content.

**Feed card contract:**
- Show author identity and only the metadata needed to understand the post.
- Respect audience, blocked relationships, removed content and moderation state.
- Distinguish ordinary posts from canonical Marketplace listings. A product attachment/card links to its canonical listing and must not create a shadow product record.
- Media supports correct aspect ratio, accessible description where available, loading/failure fallback and safe playback controls.
- Counts and reaction state come from server-authoritative data; rapid taps must not create duplicate actions.
- Comment/share/report actions must open the relevant canonical flow.
- Sponsored content, if approved, must be unmistakably labeled and governed by ad eligibility rules.

**Actions and connected capabilities:**
- Open author profile → PROFILE route, preserving feed position.
- React/unreact → authenticated, idempotent reaction mutation; update counts only from accepted response or safe reconciliation.
- Comment/reply → comments route with parent post context and visibility checks.
- Share → share sheet with platform/entity rules.
- Save/unsave → account-scoped saved-content record and visible feedback.
- More → report, hide/mute/block or other approved controls; destructive choices require clear consequences.
- Open attached product → canonical Marketplace product detail, not a copied listing.
- Refresh/load more → cursor-based data contract, duplicate suppression and recovery from partial failure.

**Required states:** first-load skeleton; returning cached feed with refresh; first-use empty; no more items; partial domain failure; offline cached/read-only; retry; removed/hidden post; private/inaccessible post; expired session; moderation unavailable; media loading/error.

**Return behavior:** opening a profile, comment thread or product and pressing Back returns to the same feed position and does not silently replay a refresh or lose scroll state.

**Acceptance:** every card action works end-to-end; audience rules are enforced server-side; no private post is exposed through profile/search/deep link; no duplicate feed items on pagination; exact return state is tested.

### 4.2 Post detail and comments — HOME-002 / HOME-003

- The post detail has one primary title owner and clearly identifies the post and author.
- Comments are scoped to the post and its audience. Replies maintain thread context and have clear depth/continuation behavior.
- Composer supports only approved content types and moderation rules; send state is pending until the server accepts it.
- Edit/delete controls appear only to the authorized owner and follow retention/moderation rules.
- Report, block and mute actions are available without exposing private moderation data.
- Deep links to deleted, expired or newly private content show a safe unavailable explanation, not stale cached content.
- Back returns to the exact originating route (feed, profile, notification, search or share landing).

### 4.3 Discover landing and universal search — DISC-001 / DISC-002 / DISC-003

**Purpose:** Provide one understandable place to find people, posts, shops, products and other approved FYNX entities without confusing social search with Marketplace-specific filters.

**Discover landing hierarchy:**
- Search field with clear scope/placeholder.
- Curated category or discovery entry points only where backed by current data.
- Relevant sections (people, posts, shops, products or trends) only when their data, ranking and privacy rules are defined.
- No empty decorative shelves or fabricated trend labels.

**Universal search behavior:**
- Query input, clear action, recent-search history controls and submit behavior.
- Search across approved domains in parallel while preserving independent domain loading/error states.
- Result categories/filters use consistent naming and counts only when reliable.
- Search results must apply each entity's privacy and authorization rules before returning results.
- Product results open canonical listing detail; shop results open canonical shop; people and posts open their canonical destinations.
- Sponsored results, if any, are labeled and cannot masquerade as organic relevance.
- Search history has retention, delete-one and clear-all behavior; do not retain sensitive queries without a defined purpose and notice.

**Marketplace boundary:** Universal search may surface product/shop results, but Marketplace-specific category attributes, price, condition, delivery and availability filters belong to Marketplace search. A user must be able to understand which search scope they are using.

**Required states:** no query; suggestions; recent queries; loading per domain; mixed success/partial failure; no results; offline; rate-limited; blocked/private results excluded; retry; query validation; search service unavailable.

**Return behavior:** opening a result and returning restores query, selected result type, scroll position and pagination cursor when still valid.

**Acceptance:** old FYNX's parallel-domain search behavior is considered a candidate pattern only; tests must prove per-domain failure isolation, permission filtering, pagination and return-state restoration.

## 5. Create, Post and Status

### 5.1 Create entry — CREATE-001

The governing UI rules currently define exactly three Home Create entries: **Post, Status and Marketplace**. This proposal preserves that boundary and does not add generic Camera/Media, Groups or Wallet.

Each entry must explain its outcome before entering a flow. The three paths must remain distinct:
- Post creates durable social content with an audience.
- Status creates temporary content with a defined expiry and audience.
- Marketplace hands off to the seller/listing journey and creates a canonical listing only after the seller is eligible and completes the required steps.

### 5.2 Post composer — CREATE-002

**Purpose:** Compose, preview and publish a durable social post.

**Layout hierarchy:**
1. Composer header with explicit close/back and a publish action whose enabled state reflects validation.
2. Active identity and audience selector.
3. Main text/media composition area.
4. Contextual media/additional options.
5. Preview and any content warnings before publication.

**Capabilities:**
- Text entry with length/format rules and draft persistence.
- Attach/select media using the shared media capability; request only necessary permissions.
- Preview attachments, reorder/remove where supported, retry failed uploads and show upload progress.
- Audience selection with plain-language visibility explanation.
- Draft save/resume and explicit discard confirmation.
- Optional AI caption/writing assistance only if approved; AI output is a draft, never auto-published.
- Publish requires user intent and server validation. Show success only after authoritative acceptance.
- After publication, open the canonical post detail or return according to the approved flow; preserve the new post's identity and status.

**Edge cases:** upload interrupted; app backgrounded/killed; session expires; audience changed while drafting; content rejected; duplicate publish tap; slow server response; media type/size rejected; user loses permission to post.

**Acceptance:** draft survives expected interruptions; duplicate requests do not create duplicate posts; no success UI before server acceptance; privacy setting is enforced on all entry points; media upload ownership and audience are verified server-side.

### 5.3 Status composer and viewer — CREATE-003 / HOME-004

**Purpose:** Share temporary content with a selected audience and let permitted viewers view/reply/react within its lifecycle.

**Status lifecycle:**
Status tray → My Status/Add Status → select Text/Photo/Video (Voice remains subject to release decision) → preview/edit → choose audience/privacy → publish → viewer → reply/reaction → expiry/archive policy.

**Composer contract:**
- Explicitly identify this as Status, not a normal post.
- Show audience and expiry before final share.
- Text/media preview, crop/trim/edit only where supported and tested.
- Upload and publish progress; failed uploads can retry without creating duplicate status objects.
- No Status is visible to an audience that the user did not select.
- Expiry is server-authoritative; client clock alone must not determine visibility.

**Viewer contract:**
- Sequence eligible statuses according to approved ordering.
- Show owner identity and progress with accessible controls; provide pause/resume and exit.
- Respect expiry, audience, block/mute and deleted content while viewer is open.
- Owner view list/count must be real, permission-scoped and privacy-reviewed.
- Reply opens the correct conversation/context and follows message-request policy.
- Reaction is a distinct defined action; do not imply a public post reaction if the behavior is private.
- Report/mute/block remains available.
- Expired or inaccessible deep links show a safe state.

**Old FYNX evidence:** old Status Hub source is a reference for a consolidated status lifecycle, but the actual FYNX 2.0 lifecycle, expiry, audience and reply behavior must be verified and approved.

**Acceptance:** test owner/viewer roles, audience boundaries, expiry across time zones/device clock changes, interrupted upload, viewer exit/back, reply routing and status removal during viewing.

### 5.4 Shared media picker/camera/preview — CREATE-004 / CREATE-005

This is a shared capability invoked by Post, Status, chat, AI attachments and listing creation; it is not a separate generic Create destination.

- Explain why a permission is needed before requesting it.
- Support limited photo/video selection where platform APIs allow.
- Handle denied, permanently denied, revoked and restricted permissions.
- Validate media type, dimensions, duration, size and ownership on client and server.
- Preview, remove and retry before upload/send/publish.
- Do not retain local media longer than the defined draft/cache policy.
- Upload progress must reflect actual transfer state; cancellation must clean up orphaned temporary objects.
- A successful upload does not itself mean the post/status/message/listing has been published or sent.

## 6. Profile, identity and relationships

### 6.1 My profile and other profile — PROFILE-001 / PROFILE-002

**Purpose:** Let a person understand an account's public identity, permitted content and available ways to connect.

**Hierarchy:**
- Identity header: name/handle/avatar and verified state only when substantiated.
- Bio and approved profile fields.
- Relationship action (follow/connect/message) based on the approved social relationship model.
- Content sections only for supported content types and visibility.
- Business/shop surface only when the account has a real authorized business identity and canonical shop data.

**Capabilities:**
- Follow/unfollow or friend/connect actions must follow one approved relationship model; don't implement overlapping models without a product decision.
- Message action opens the correct conversation or message request flow and respects privacy settings.
- Profile content respects each post's own audience; opening a profile must not make friends-only content public.
- Followers/following lists follow account privacy settings.
- Report/block/mute/restrict controls have clear consequences and backend enforcement.
- Edit profile is owner-only and validates fields/media.
- Profile counts are authoritative and must not imply hidden relationships.
- Deleted, suspended, blocked and private profiles have distinct safe states without leaking sensitive details.

**Return behavior:** Back returns to the originating post, search, message, notification or feed position.

### 6.2 Personal/business identity switcher — PROFILE-005 / PROFILE-006

The system must distinguish:
- Account (authentication and ownership boundary).
- Personal profile.
- Business/shop identity.
- Currently active acting identity for the next action.

Do not assume that business identity requires a second login. Before publishing, messaging as a business, managing a listing or taking an order action, make the acting identity clear. Switching identity rechecks server permissions and refreshes all role-scoped data. Prevent accidental personal/business cross-posting and cross-shop data access.

**Open decision:** exact relationship model, number of business identities, team roles, identity-switching placement and whether identity is selected per action or session-wide. Project Lead approval required.

## 7. Messages and conversations

### 7.1 Inbox and requests — MSG-001 / MSG-002

**Purpose:** Give users one dependable place to resume conversations and handle messages from people outside their accepted relationship boundary.

**Inbox hierarchy:**
- Single inbox title/header.
- Search/filter only if backed by defined query behavior.
- Conversation rows with participant identity, last-message preview, time and authoritative unread state.
- Requests/filtered inbox separated clearly if the approved message-request policy requires it.
- Empty, loading, partial, offline and retry states.

**Capabilities:**
- Open one-to-one or group conversation.
- Mark read/unread according to server policy.
- Mute/archive/delete conversation with explicit meaning and retention behavior.
- Search conversations/messages with permission-scoped results.
- Request accept/decline/block/report actions, with clear consequences.
- Pagination and realtime updates without duplicating or reordering messages unexpectedly.

### 7.2 Conversation screen — MSG-003 / MSG-004

**Hierarchy:**
1. Conversation header with participant/group identity and details entry.
2. Scrollable message timeline.
3. Composer anchored above keyboard/safe area.
4. Attachment and secondary actions integrated with composer.
5. Sending/upload/retry status close to the relevant message.

**Message capability contract:**
- Text send, attachments and voice notes only if approved for the release and fully supported.
- Reply, edit, delete, forward and reactions only when their rules, retention, audit and recipient behavior are specified.
- Typing, presence, delivered/read receipts only with privacy controls and clear state semantics.
- Message order and timestamps are server-authoritative; optimistic pending messages are visibly pending and reconcile safely.
- Retry must reuse idempotency keys or otherwise avoid duplicate messages.
- Attachment access is authorized for participants; forwarded/shared media cannot bypass original content permissions.
- Product-linked chat carries canonical product ID and a safe display snapshot, but listing price, stock and order state are re-fetched from authoritative Marketplace services.
- Blocked users, removed group members and expired sessions cannot continue sending through stale sockets.
- Reconnect recovers missed events without duplicate messages and does not falsely mark messages delivered/read.

**Composer behavior:**
- Keyboard must not cover the latest message or send control.
- Draft text persists through navigation interruptions according to policy.
- Attachment preview/removal and upload cancellation are supported.
- Send action is disabled only for clearly explained reasons; pending state prevents accidental duplicate sends.
- AI may draft a message only if approved; user must review and explicitly send it.

### 7.3 Conversation details and group management — MSG-005 / MSG-007

- Participant list and group metadata are scoped to current membership.
- Admin actions are role-bound and audited.
- Invite/remove/leave/rename/photo changes require defined permissions and confirmation where disruptive.
- Shared media and message search must respect deleted/expired/private content policy.
- Group membership changes update realtime authorization, not just client display.
- A user who loses membership must lose access to subsequent protected content; cached data handling must be defined.

**Old FYNX evidence:** source contains attachments, voice notes, message search, reply/edit/forward/reactions, typing/presence, delivery/read and reconnect behavior. Treat each as an investigation candidate; source presence does not prove reliable runtime behavior or justify putting every capability in the first release.

## 8. Marketplace buyer experience

### 8.1 Marketplace landing — MKT-001

**Purpose:** Help a buyer find relevant, available listings and trustworthy shops.

**Hierarchy:**
- Marketplace title/search entry.
- Categories and relevant discovery shortcuts.
- Curated shelves only when data and ranking rules exist.
- Product cards with essential scan information.
- Visible sponsored labels where applicable.

**Capabilities:** open category/search, filter/sort, product detail, shop detail, wishlist, compare and cart where those features are approved and enabled.

**States:** first-use, populated, no inventory, partial recommendation failure, offline/stale, region unsupported, moderation/eligibility restriction and retry.

### 8.2 Marketplace search/results/filter — MKT-002 / MKT-003 / MKT-004

- Search scope is explicitly Marketplace products/shops.
- Category-specific attributes; price range; condition; location/delivery availability; seller reputation/verification; stock/availability.
- Sort only by meaningful fields (relevance, newest, price, rating/popularity where data is trustworthy).
- Active filters shown as removable chips; clear-all available.
- Compact screens use a filter sheet with explicit Apply/Show results; do not refresh unpredictably while the user is still selecting.
- Preserve query, filter, sort, result count and scroll state when returning from a product.
- Pagination avoids duplicates and handles listing changes between pages.
- Empty results explain how to broaden search without silently removing filters.
- Never show unavailable/unlisted/moderated products as purchasable.

### 8.3 Product detail — MKT-005

**Purpose:** Give the buyer enough accurate information to decide whether to contact the seller or proceed to an enabled purchase path.

**Hierarchy:**
1. Media gallery.
2. Product title, price/currency and availability.
3. Variant/specification and condition.
4. Seller/shop identity and trust details.
5. Delivery/pickup choices and cost only when authoritative.
6. Primary purchase action only when checkout is approved/enabled; separate Ask seller action.
7. Policies, report and share actions.

**Capabilities:**
- Variant selection validates live availability before purchase.
- Wishlist/save state is account-scoped.
- Share uses canonical listing deep link and privacy/moderation rules.
- Ask seller opens product-linked conversation.
- Report listing opens safety flow.
- Cart/Buy action checks current listing, inventory, region and purchase eligibility server-side.
- Price/stock changes are surfaced before final commitment; no stale chat snapshot is authoritative.
- Product detail return preserves previous Marketplace query/filter/scroll state.

### 8.4 Shop/storefront — MKT-006

- Show canonical shop identity, current eligibility/verification state, active listings and defined policies.
- Do not expose private seller data or payout information.
- Follow/save shop only if the social/commerce relationship model supports it.
- Message seller opens correct product/shop context.
- Suspended, closed or unavailable shop states explain what the buyer can still view or do.

### 8.5 Wishlist, collections and comparison — MKT-007 / MKT-008 / MKT-009

- Saved items are account-owned and sync according to defined offline behavior.
- Collections have explicit create/rename/delete/share privacy rules; sharing cannot expose private listing or collection data.
- Comparison requires normalized category attributes and must explain when products are not directly comparable.
- Removed/unavailable listings remain clearly marked in saved collections; they must not remain purchasable.
- Alerts require consent, notification preferences and a working unsubscribe path.

### 8.6 Cart, checkout and order lifecycle — MKT-010 through MKT-017

These are high-risk, separately gated capabilities, not a promise that live payments are ready.

**Cart:**
- Account-scoped canonical listing references and quantities.
- Revalidate price, variants, availability, seller eligibility and delivery/pickup before checkout.
- Expired/removed items are identified and cannot be silently checked out.
- Cart persistence must be tested across sign-out/account switch and multiple devices.

**Checkout:**
- Server calculates all totals, taxes/fees/discounts and currency.
- Show product subtotal, delivery/pickup, fee treatment, discount and final amount.
- Explicit review and confirmation before provider handoff.
- Never trust client-calculated totals or callbacks.
- Payment/provider state, order state, inventory reservation, protected funds, fulfillment, refund/dispute and seller payout remain separate state machines.
- Legal, regulatory and licensed-provider approval for launch jurisdiction is a hard prerequisite for real-money movement or protected custody.

**Orders:**
- Buyer timeline shows only server-confirmed events.
- Seller and buyer actions are role- and state-bound.
- Delivery and pickup are separate flows.
- Inspection/confirmation and dispute windows are explicit and jurisdictionally reviewed.
- Refund/dispute stops conflicting payout; every financial transition is idempotent and audited.
- No fabricated payment success, seller payout or delivery completion.

**Release gate:** If the required legal/provider/ledger controls are not ready, the UI must accurately show the capability as unavailable or limit it to non-financial discovery/contact. Do not ship a fake checkout.

## 9. Seller Centre and listing lifecycle

### 9.1 Seller onboarding — SELL-001 / SELL-002

- Explain what selling unlocks, what information is required and why.
- Collect only data required for seller eligibility, shop setup and applicable verification.
- Show steps, progress, pending review, rejected/needs-action and approved states.
- Verification decisions are server-authoritative and provide safe next steps.
- Payout setup is not implied to be available until provider and legal requirements are satisfied.
- Preserve progress across interruption without exposing sensitive business data to other account identities.

### 9.2 Seller Centre overview — SELL-003

**Purpose:** Give authorized sellers a role-aware operational workspace, not another consumer social tab by default.

**Hierarchy:**
- Active shop identity and role.
- Action-required order/fulfillment queue.
- Stock warnings and listing moderation issues.
- Performance summary only where metrics are defined and authorized.
- Clear shortcuts to products, orders, inventory and shop settings.

Only show sections for capabilities the current role can access. Distinguish owner, manager, fulfilment and analyst permissions if those roles are approved.

### 9.3 Products/listing editor/inventory — SELL-004 / SELL-005 / SELL-006

- Create/edit/unlist canonical listing.
- Structured category attributes, variants, condition, pricing, stock and media.
- Preview buyer-facing listing before publish.
- Save draft; submit for moderation; show approved/rejected/needs-edit state.
- Inventory updates use server validation, concurrency handling and audit history.
- Reserved quantity is distinct from available stock.
- Unlisting prevents new purchases while preserving valid historical order/review records according to policy.
- AI-generated descriptions/attributes are drafts; seller verifies factual accuracy before submission.
- Do not duplicate a product record for a post, ad, shop card or chat.

### 9.4 Seller orders, fulfillment and analytics — SELL-007 through SELL-010

- Seller sees only orders for authorized shop(s).
- Order actions are enabled only for the server-confirmed state and role.
- Fulfillment supports delivery evidence/tracking or explicit pickup handover as approved.
- Seller cannot self-confirm buyer receipt or bypass dispute state.
- Analytics labels define metric, time window, currency, source and freshness; no fabricated or ambiguous totals.
- Customer messages link to canonical order/listing context but do not authorize changing financial state.
- Promotions/campaigns remain separately gated for billing, ad policy, moderation and measurement.

## 10. FYNX Assistant and AI surfaces

### 10.1 Assistant home/conversation — AI-001 / AI-002

**Purpose:** Provide helpful, context-aware assistance while preserving user control, privacy and factual accuracy.

**Hierarchy:**
- Clear Assistant identity and capability availability.
- Conversation history/new conversation.
- Composer with attachment/voice controls only when enabled.
- Streaming response with cancel/stop and retry.
- Clear indication when an answer uses connected FYNX data or an external provider where disclosure is required.

**Behavior:**
- User-scoped history and attachments; no cross-account or cross-user retrieval.
- Streaming supports cancellation and interruption recovery.
- History deletion/retention and attachment deletion follow documented policy.
- Provider outage, quota, safety refusal and unavailable capability have understandable states.
- AI output is not represented as authoritative account, product, seller, payment or order data unless grounded in authorized live source data.

### 10.2 Contextual AI — AI-003 / AI-004 / AI-005 / AI-006

- Context is explicit and minimal: the user can see which post, draft, listing, conversation or search context is being used.
- Never send private message contents, private media or sensitive profile data to AI unless a specific user-authorized feature requires it and clearly discloses the use.
- AI Shopping reads actual catalogue data and applies the user's permissions/region; it cannot invent products or stock.
- AI Seller Assistant reads only shop data the active seller role is authorized to access.
- Generated post/listing/message content remains a draft until the user reviews and explicitly publishes/sends.
- Tool calls use the central allowlisted registry with strict schema validation, user scope, rate limits and audit.
- READ/DISCOVER are permissioned; PREPARE does not execute; consequential EXECUTE requires separately reviewed server-authoritative confirmation.
- AI cannot silently send messages, publish, list, change settings, purchase, pay, refund, withdraw or transfer funds.

### 10.3 AI Studio — AI-007

**Status: unresolved product definition.** The old planning material conflicts on whether image/video generation and photo editing are included. Do not design a full Studio feature set or select providers until the Project Lead records:
- user problem and supported creative outputs;
- create/edit/generate boundaries;
- media ownership, rights, consent and safety;
- model/provider, cost, quotas and fallback;
- output moderation and user review;
- storage, retention and deletion;
- release placement and acceptance criteria.

A limited writing/creative assistance surface may be considered separately if it does not imply unsupported media generation.

### 10.4 AI settings/usage/privacy — AI-008

- Show capability availability and usage/limits only from authoritative service data.
- Explain data processing, provider handling, retention and consent.
- Give controls for history, attachments, connected tools and deletion.
- Unavailable providers and exhausted quotas must fail safely and must not lose the user's draft.

## 11. Notifications, settings, trust and safety

### 11.1 Notifications — NTF-001 / NTF-002

- Every notification type maps to one canonical route and validated object reference.
- Notification previews respect privacy; sensitive message or transaction text must not leak on lock screen where settings prohibit it.
- Read/unread state, grouping, dismissal and preferences have server-backed semantics.
- Expired/deleted/unauthorized targets show a safe explanation.
- Cold and warm deep-link tests verify exact destination and back stack.

### 11.2 Settings — SET-001 through SET-007

Organize settings by user goal: account/profile, privacy, security/devices, notifications, appearance/accessibility, language/region, AI/data controls, help and account data/deletion.

Every setting must state:
- current authoritative value;
- what changes when toggled;
- whether it affects current device or account-wide behavior;
- when re-authentication is required;
- save/pending/error state;
- how the user can reverse it.

Do not expose a setting that has no backend/device behavior. Language selection must handle fallback and long translations; Hausa, Igbo and Yorùbá are localization candidates from prior planning, not a claim that translations are ready or release-approved.

### 11.3 Report/block/appeal — SAF-001 through SAF-003

- Report is available contextually for relevant content, accounts, messages and listings.
- Ask for the minimum evidence needed; explain what happens after submission.
- Block/mute/restrict actions explain their effects across feed, profile, search, messaging and Marketplace.
- Server authorization and visibility update across all surfaces; cached content and realtime connections are handled.
- Appeals expose only the user's own case status and permitted evidence.
- Moderation/admin interfaces remain separate, least-privilege and audited.

## 12. Responsive, visual and accessibility requirements

Apply the governing FYNX design system and UI/navigation rules. The mirror-glass direction is restrained material styling; opaque surfaces are preferred where legibility, content clarity, motion sensitivity or performance require them.

For each screen:
- One primary title/header owner.
- Stable spacing/typography/control tokens; no feature-specific duplicate theme.
- Content-first hierarchy; product imagery and messages remain dominant.
- No clipped text, overlapping actions, accidental horizontal drift or unexplained blank gaps.
- Fixed/sticky/scrollable areas and keyboard behavior are explicitly tested.
- Adaptive compact, medium and expanded layouts; re-evaluate navigation at each size class.
- Touch targets meet platform guidance; focus order and screen-reader labels are meaningful.
- Contrast, text scaling, reduced motion and non-color status indicators are verified.
- Test long translated labels and right-to-left behavior if those locales are enabled.
- Capture screenshots from the exact tested build and compare to the approved screen reference.

Proposed accessibility target: WCAG 2.2 AA where applicable, plus platform-specific accessibility checks. This is a target for verification, not a claim of compliance.

## 13. Cross-screen acceptance matrix

| Area | Minimum end-to-end verification |
|---|---|
| Navigation | Every entry point resolves to one canonical route; exact back stack; cold/warm deep links |
| Identity | Personal/business acting identity, role switch, revoked permission and cache invalidation |
| Home/feed | Audience enforcement, pagination, reactions, save, comments, report, product handoff |
| Discover/search | Parallel domain results, partial failure, privacy filtering, filters, history controls |
| Post | Draft, media upload, preview, audience, duplicate publish prevention, authoritative completion |
| Status | Audience, expiry, viewer, reply/reaction, owner views, expired/deleted link |
| Profile | Public/private/friends-only content, relationships, message entry, block/report |
| Messaging | Request policy, send/retry/idempotency, attachments, reconnect, membership changes |
| Marketplace | Canonical listing, search filters, stale price/stock, wishlist, product-linked chat |
| Transactions | Legal/provider gate, server totals, webhook validation, ledger idempotency, dispute/payout exclusion |
| Seller | Onboarding, role-scoped centre, listing moderation, inventory reservations, order states |
| AI | Scope/consent, authorized retrieval, draft-only actions, confirmation, provider outage, quotas |
| Notifications | Correct destination, privacy-safe preview, stale target, read state |
| Settings | Real persisted behavior, re-auth, error/reversal, localization |
| Safety | Report/block/mute across surfaces, appeals, least privilege |
| Accessibility | Screen reader, keyboard/focus, large text, contrast, reduced motion, touch targets |
| Resilience | Offline, partial failure, retry, stale cache, process death and session expiry |
| Visual | Exact-build screenshots at representative compact/medium/expanded sizes |

No area is GREEN based only on a screen existing or a unit test passing. The complete journey and appropriate security/regression tests must pass on the exact commit.

## 14. Proposed grouped delivery sequence — not a release commitment

To avoid months of isolated screen-by-screen rework, organize implementation after approval into coherent vertical slices with shared foundations. This is a proposed sequence; the Project Lead must reconcile dependencies and release scope.

### Group 0 — Baseline and shared foundations
- Close product decisions and canonical route contracts.
- Confirm app architecture, API boundaries, identity/session model, design tokens, telemetry/privacy and test strategy.
- Establish navigation/back/deep-link framework, shared loading/error/empty states, media upload contract and accessibility primitives.
- Confirm backend/network architecture, environments, secrets, observability, migrations and rollback plan before provisioning or connecting production services.

### Group 1 — Account, shell and identity
- Auth/onboarding/session recovery.
- Adaptive shell and route stack.
- Personal profile and active identity contract.
- Settings/security/privacy basics.
- CI, automated navigation tests and screenshot baseline.

### Group 2 — Social core
- Home feed, post detail/comments.
- Post composer, media pipeline and drafts.
- Status lifecycle only when its audience/expiry contract is approved.
- Profile relationships, report/block and notifications needed by those journeys.

### Group 3 — Discovery and communication
- Discover/universal search with domain isolation.
- Inbox/message requests and reliable one-to-one conversation.
- Attachments/reconnect and group messaging only to the approved depth.
- Deep links and exact return-state tests.

### Group 4 — Marketplace and seller vertical slice
- Canonical listing/shop, buyer discovery/detail and product-linked chat.
- Seller onboarding, listing editor, moderation and inventory.
- Cart/checkout/orders only after legal/provider/ledger readiness; otherwise keep real-money operations gated.
- Seller Centre operational views and end-to-end buyer/seller regression.

### Group 5 — AI integrated capability
- AI gateway, scoped history, privacy/consent and capability registry.
- Assistant and grounded shopping/seller assistance.
- Contextual drafts and explicit confirmation.
- AI Studio only after the product definition and provider/cost/safety decision.

### Group 6 — Hardening and launch readiness
- Full device/adaptive/accessibility matrix.
- Security, abuse, privacy, load, resilience and recovery testing.
- Store/compliance/legal review, support operations and rollback drills.
- Exact-build evidence and Project Lead launch approval.

**Parallelism rule:** Product, UX, backend, mobile, QA and security can work in parallel only after interfaces and ownership are agreed. Shared contracts are defined once; teams integrate continuously against those contracts. Parallel work must not create competing route maps, data models or duplicated providers.

## 15. Network/backend start gate and milestone reporting

The user asked to be told when the network is started. For clarity, planning or writing API contracts does not mean the network/backend has started.

Before provisioning or connecting the first real backend/network service, the Project Lead and relevant engineering owners must approve:
- chosen backend architecture and service ownership;
- development/staging/production environment boundaries;
- authentication and authorization model;
- database schema ownership and migration/rollback process;
- API contracts and client/server trust boundaries;
- secrets handling and rotation;
- storage/media access rules;
- logging, monitoring, alerting and incident response;
- data residency/retention/privacy requirements;
- cost limits, provider dependencies and failure fallback;
- CI/CD and safe deployment/rollback.

**Network start is reportable only when an actual service has been provisioned/configured and a verified deployment or health check confirms it is running.** The report must name the service/environment, what was started, the verified health evidence, and what remains disconnected. Do not say “network started” because a branch, API interface, mock or local client was created.

No network service is started by this document. No credentials, production data or provider integrations are configured here.

## 16. Open decisions for Project Lead

1. Five-tab versus six-tab navigation and the usability evidence required to close it.
2. Release 1 scope and the minimum coherent end-to-end launch slice.
3. Relationship model: follow, friends/connections, or a clearly bounded combination.
4. Status formats, expiry/archive and reply/reaction behavior.
5. Messaging request policy and which advanced message capabilities are in first release.
6. Universal search versus Marketplace search boundaries and ranking ownership.
7. Personal/business identity and shop/team roles.
8. Marketplace launch depth; real-money capability remains gated pending legal/provider architecture.
9. AI Studio exact definition, model/provider, cost, quota and regional processing.
10. Nigerian language rollout scope, translation ownership, fallback and testing for Hausa, Igbo and Yorùbá.
11. Offline behavior and data retention per domain.
12. Analytics, ads and notification policy.

## 17. Handoff and requested review

**Recommended Project Lead actions:**
1. Compare this proposal with the existing master specification, feature register, navigation map, roadmap, decision log and engineering/security/compliance rules.
2. Accept, revise or reject each proposed screen contract and delivery group.
3. Record decisions only in the canonical documents.
4. Resolve release scope and architecture dependencies before production implementation.
5. Keep the Phase 0 gate open until all required contracts and risks have an explicit disposition.

**What this workstream has done:** inspected the governing UX, design, Marketplace, AI, engineering and security rules; translated them into screen-level contracts; grouped dependencies into coherent delivery slices; defined a precise network-start reporting threshold.

**What this workstream has not done:** no production app code, backend/network provisioning, provider selection, canonical document edit, release approval, user testing or runtime verification. No CI/build claim is made for this documentation proposal.

**Status: YELLOW — ready for Project Lead reconciliation, not ready for implementation approval.**
