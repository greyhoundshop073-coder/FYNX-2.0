# FYNX 2.0 — Product/UX Phase 0 Route, Journey and Acceptance Proposal

**Task:** PUX-P0-02  
**Workstream:** Product, UX and Design  
**Date:** 2026-12-06  
**Status:** Proposal for Project Lead review — not approved baseline  
**Base:** `main` at `ee98d7437d3abe5ca588a640bc7d31ccfcb3b9c3`  
**Branch:** `workstream/product-ux-phase0-route-journeys`

> This document is a workstream proposal. It does not replace or amend the Master Product Specification, Feature Register, Navigation and Screen Map, Decision Log, Roadmap, or any governing security/compliance document. No production code is included. Route identifiers below are provisional labels for discussion and test planning; the Project Lead must approve the route contract before implementation.

## 1. Executive outcome

The existing FYNX 2.0 planning baseline already defines the product domains, broad screen tree, Marketplace lifecycle, AI boundaries, visual direction and collaboration rules. The main UX risk is no longer a lack of feature names. It is the absence of a sufficiently precise contract connecting:

- every entry point to one canonical destination;
- the destination to the correct user identity, role and permissions;
- the screen's visible actions to real data and backend behavior;
- the forward journey to its exact back/return behavior;
- notifications and external links to the same destination;
- loading, empty, stale, failure, offline and recovery states;
- the user's privacy, accessibility and safety expectations.

This proposal converts the existing domain inventory into a route family and journey contract. It does not lock the five- or six-tab navigation choice.

## 2. Source review and evidence quality

### FYNX 2.0 governing evidence inspected

The following current-main documents were read: Master Product Specification, Feature Register, Navigation and Screen Map, UI Navigation Interaction Rules, Design System, Marketplace Product Experience, AI Specification, Old Repository Audit, Old Rules Adoption Register, Research Notes, Engineering and Delivery Rules, Security/Privacy/AI Rules, Compliance and Platform Rules, Decision Log, Roadmap and Multi-Chat Collaboration Rules.

Key constraints carried into this proposal:

1. One canonical product specification, feature register, navigation map and decision log; no parallel competing baseline.
2. Project Lead alone reconciles and approves scope and closes Phase 0.
3. No implementation until purpose, entry point, complete journey, dependencies, permissions, data ownership, API/backend behavior, states, acceptance criteria and release target are defined.
4. Old FYNX is read-only reference material. Reuse user outcomes and proven patterns, not old UI/code/providers blindly.
5. Home Create currently has exactly three entries: Post, Status and Marketplace. Generic Camera/Media, Groups and Wallet must not be added there without a recorded decision.
6. Status is a temporary-sharing journey. Ordinary posts and Marketplace listings remain distinct.
7. Product-linked chat references the canonical listing; it is not authoritative for price, inventory or order state.
8. Seller Centre is a role-aware workspace, not automatically a consumer bottom tab.
9. Money Planner is excluded; Wallet remains a separate planned domain. Live regulated money movement remains gated.
10. Consequential AI actions require explicit confirmation and server authorization.
11. Back, system back, gesture back and close must return to the exact prior logical destination and preserve relevant state.
12. Glass styling must not reduce contrast, content clarity or performance.

### Old FYNX source evidence inspected at commit `ccfb41b726f2ebc722ee94f92379065c465a8073`

The old repository tree and selected Android Kotlin/Compose files/tests were inspected, including `FynxApp.kt`, `MainActivity.kt`, `FynxMarketplacePanel.kt`, `FynxMarketplaceSellerCenterPanel.kt`, `FynxStatusHubPanel.kt`, `FynxUniversalSearchPanel.kt`, `ProfilePanel.kt`, `FynxGroupsPanel.kt`, `FynxAiAssistantPanel.kt`, `ConversationPanel.kt`, `FriendsPanel.kt`, and selected deep-link, cart-persistence and network-recovery tests.

Verified source observations (not production certification):

- Old shell used five bottom destinations: Home, Chat, Friends, Marketplace and More.
- Secondary destinations included Stories, Calls, Search, Groups, Seller Center, AI, Business Account, Advertising, Notifications and profile/settings routes.
- Old navigation included explicit back-destination mapping, but several destinations defaulted to Home. This is a warning to design an explicit route stack and parent relationship in FYNX 2.0 rather than copying that fallback.
- Old app had deep-link parser contract tests for Home, Profile, Chat, Group, Marketplace listing, Stories, Money and Invite. Invalid hosts and malformed routes were tested.
- Old Marketplace cart tests checked persistence of item/quantity and isolation between accounts, plus a bound on distinct listings. This is useful regression intent, not proof of remote cart/checkout correctness.
- Old status implementation was a single Status/Stories hub with composer/viewer-related behavior.
- Old universal search searched people, Marketplace listings and social posts in parallel and tracked independent domain failures.
- Old messaging source contains rich conversation behavior, including attachments, voice notes, message search, reply/edit/forward/reactions, typing/presence, delivery/read state, reconnect and Marketplace context. These are source-level capabilities; each must be independently verified before adoption.
- Old seller centre source includes listings and payout/account-related UI. Its presence does not authorize reusing its payment provider or financial flow.
- Old Android app source is not a FYNX 2.0 implementation target. No old code was copied.

## 3. Navigation model comparison — decision remains OPEN

### Candidate A — five tabs

**Home · Discover · Create · Messages · Me**

Marketplace remains a first-class destination within Discover and receives direct entry links from Home product cards, search results, business/shop surfaces, contextual AI results, notifications and Me/My Shop. It must not be buried behind multiple menus.

**Potential strengths**
- Clear dedicated discovery destination, distinct from the personalized social feed.
- Dedicated Create destination supports the three approved creation intents without overloading Home.
- Five labels are easier to fit and explain on compact widths.
- Keeps the primary shell focused on broad user intents.

**Risks to test**
- Marketplace may feel secondary if the Discover landing page does not clearly expose it.
- Users may confuse universal search with Marketplace-only search.
- Seller users need a visible, reliable route to My Shop/Seller Centre.

### Candidate B — six tabs

**Home · Discover · Create · Messages · Marketplace · Me**

**Potential strengths**
- Direct Marketplace access and clear commercial identity.
- Stronger visibility for buyer and seller journeys.
- Fewer steps from any primary destination to Marketplace home.

**Risks to test**
- Six labels may compress or truncate on smaller widths and larger text settings.
- More navigation choices can reduce clarity if Discover also contains product results.
- Responsive larger-screen navigation must be reconsidered rather than simply shrinking six tabs.

### Required comparison before decision

Run the same scripted tasks on both low-fidelity prototypes. Measure task completion, first-tap accuracy, time, backtracking, wrong-destination rate, label comprehension and accessibility at compact widths and large text. Include at least: find a product, search for a person, open a shop from a post, start a post, publish a Status, open a message request, reach Seller Centre, open Wallet history, and return from a product-linked chat to the exact product.

Do not treat the number of tabs as the only measure. Check whether each task is discoverable and whether the route hierarchy is understandable without instruction. If user testing cannot be run in Phase 0, mark the decision evidence-limited and have the Project Lead decide whether a small usability test is a Phase 0 exit dependency.

### Repeatable navigation concept validation protocol

Run this as a **separate Product/UX usability exercise**, not as part of the Expo-versus-Flutter technical score. The technical framework comparison uses the shared TASK-01–TASK-12 contract; this protocol evaluates whether the five-tab or six-tab information architecture is easier to discover and use.

**Prototype parity rules**

- Build two low-fidelity interactive prototypes from the same screen inventory, copy, content, synthetic accounts and task destinations.
- The only intentional difference is Marketplace's primary-navigation placement: Candidate A exposes it prominently from Discover and preserves the contextual entry points listed above; Candidate B adds a dedicated Marketplace tab. Do not give either candidate better search results, more helpful labels, extra shortcuts or more complete screens.
- In Candidate A, the Discover landing page must visibly expose Marketplace as a first-class destination. Hiding it behind an overflow menu or multiple nested screens would not test the proposed Candidate A.
- Keep direct contextual links to a product or shop equivalent in both candidates. A contextual product link must open the same canonical product detail, regardless of which shell is used.
- Use the same start state and reset the prototype to that state before each task. Record prototype version and viewport so the comparison can be reproduced.

**Task set**

Present these prompts without naming the tab or route the participant should use. Use the same wording and synthetic content in both variants.

| Test ID | Participant prompt | Successful end state to observe |
|---|---|---|
| NAV-01 | Find the synthetic PRODUCT-A listing for the item described in the task card | Correct product detail opens and the participant can identify the selected listing |
| NAV-02 | Find USER-B and open their public profile | Correct public profile opens without exposing private content |
| NAV-03 | From the supplied Home post, open the shop belonging to its author | Correct SHOP-A storefront opens from the post context |
| NAV-04 | Start a new social post | Post composer opens; no accidental Status or Marketplace flow |
| NAV-05 | Create a temporary Status update | Status composer opens as a distinct creation intent from an ordinary post |
| NAV-06 | Find and open the supplied message request | Correct request/conversation opens in Messages |
| NAV-07 | As the shop owner, find the workspace for managing SHOP-A | Seller Centre opens under the correct business identity |
| NAV-08 | Find the read-only Wallet transaction history screen in the prototype | Correct history screen opens; no live money action is offered or implied |
| NAV-09 | From PRODUCT-A, start a seller conversation and return to the item | Ask-seller opens the conversation with PRODUCT-A context; Back returns to the exact product detail |

For NAV-08, include the task only if the Project Lead confirms the Wallet history screen belongs in the navigation prototype. Treat it as a read-only discovery task; it does not authorize wallet implementation, funding, transfer or other financial operations. If excluded, mark it **NOT IN SCOPE** for both variants rather than silently scoring it.

**Session procedure**

1. Obtain the Project Lead's approval for the prototype scope, participant approach and consent/recording process before recruiting or recording anyone.
2. Use a counterbalanced order: alternate which candidate is shown first across participants. Explain that both are prototypes and do not teach the navigation labels or routes.
3. Run the same task prompts in both variants. Do not coach participants toward the intended path; if help is needed, record the task as assisted rather than an unassisted pass.
4. Reset to the same starting state between tasks. Keep viewport, text scale, fixture data and prototype response behavior equivalent.
5. After each task, ask the participant to rate confidence from 1–5 and briefly describe what they expected the selected control to do. Ask label-comprehension questions after task execution, not before it.
6. Repeat the key Marketplace-discovery tasks at a compact viewport and with enlarged text. Record any truncation, overflow, inaccessible target or loss of discoverability.
7. Do not infer statistical significance from a small exploratory sample. Report the number and type of participants, recruitment limits and whether findings are directional only.

**Measures and recording**

For each participant × candidate × task, record:

- unassisted completion, assisted completion or failure;
- first meaningful action and whether it was correct;
- completion time using the same start/stop definition;
- wrong destinations, backtracks, extra steps and moderator prompts;
- whether the participant understood the selected label and could predict its destination;
- confidence rating (1–5) and the participant's explanation;
- compact-width / enlarged-text defects and any accessibility barrier;
- exact prototype version, task reset state and any deviation from the script.

Report per-task outcomes for each candidate before calculating any aggregate. Do not allow a strong result on easy tasks to conceal a failed Marketplace, Seller Centre, messaging or creation journey.

**Interpretation and decision guardrails**

- Compare task-level discoverability and successful completion first; use time and tap count as supporting evidence, not the only decision criteria.
- Candidate A is viable only if participants can find Marketplace from the Discover landing page without coaching and can still reach Seller Centre through a clear, role-appropriate route.
- Candidate B is viable only if the extra primary destination remains readable, reachable and understandable at compact widths and enlarged text, without making the rest of the shell confusing.
- Check whether participants distinguish universal Discover/search from Marketplace-specific browsing in both variants.
- Record contradictory findings and unresolved route confusion. If neither candidate meets the acceptance criteria, revise the concepts and retest rather than selecting a winner by preference or tab count.
- Product/UX reports the evidence and recommendation; the Project Lead alone closes the navigation decision and updates canonical documents.

### Navigation behavior common to both candidates

- Main destinations retain their own navigation state when switching tabs where practical.
- A detail route is pushed from its source; back returns to that source with scroll/filter/draft state preserved.
- A notification/external deep link opens the exact target. Back behavior must be explicitly defined for cold-start and warm-start cases.
- Selecting the active primary tab returns to that tab's root only if that behavior is deliberately specified and tested; it must not silently discard a draft or unsaved action.
- Modal sheets/dialogs close before the underlying route pops.
- Auth expiry preserves a safe continuation target, re-authenticates, rechecks authorization, then resumes or explains why access is no longer allowed.
- A role/identity change invalidates cached destinations that the new role cannot access.

## 4. Proposed route registry

Route IDs are provisional. A single canonical route should be shared by all entry points; do not create separate routes just because a screen was reached from Home, a notification, search or AI.

| Provisional route ID | Canonical screen / route | Main entry points | Access / guard |
|---|---|---|---|
| AUTH-001 | Welcome / onboarding | First launch, signed-out app | Public |
| AUTH-002 | Sign in | Welcome, expired session | Public |
| AUTH-003 | Create account | Welcome | Public |
| AUTH-004 | Verify email/phone | Sign-up, recovery, risk check | Challenge-bound |
| AUTH-005 | Account recovery | Sign-in | Public, rate-limited |
| AUTH-006 | Session/device security | Me → Settings → Security | Signed-in account |
| HOME-001 | Home feed | Home tab, app launch | Signed-in; feed visibility rules |
| HOME-002 | Post detail | Feed card, profile, search, notification, share link | Post visibility and block rules |
| HOME-003 | Comments / replies | Post detail, comment notification | Post visibility; write permission |
| HOME-004 | Story/Status viewer | Status tray, profile ring, notification, deep link | Audience and expiry rules |
| HOME-005 | Share sheet | Post, listing, shop, profile, group | Entity share policy |
| DISC-001 | Discover landing | Discover tab, search entry | Signed-in; permitted discovery |
| DISC-002 | Universal search | Discover search, global search action | Signed-in; scoped results |
| DISC-003 | Search results | Query submit, recent search | Signed-in; per-entity permissions |
| DISC-004 | People results | Search type/filter | Profile visibility |
| DISC-005 | Posts results | Search type/filter | Post visibility |
| DISC-006 | Groups results | Search type/filter | Group visibility/membership |
| DISC-007 | Shops results | Search type/filter | Shop visibility/status |
| CREATE-001 | Create chooser | Create tab; Home Create entry | Signed-in |
| CREATE-002 | Post composer | Create chooser → Post | Signed-in; audience selection |
| CREATE-003 | Status composer | Create chooser → Status; Add Status | Signed-in; audience selection |
| CREATE-004 | Shared media picker/camera | Composer, chat, listing media | Context-specific permission |
| CREATE-005 | Media preview/editor | Picker/camera result | Context and media validation |
| CREATE-006 | Drafts | Composer, Me or contextual resume | Owner-only |
| CREATE-007 | Listing creation handoff | Create chooser → Marketplace | Seller eligibility/onboarding |
| PROFILE-001 | My profile | Me tab, Home avatar | Signed-in owner |
| PROFILE-002 | Other user's profile | Feed, search, comments, chat, notifications | Profile visibility/block rules |
| PROFILE-003 | Edit profile | My profile | Owner |
| PROFILE-004 | Followers/following/connections | Profile counts | Visibility and relationship rules |
| PROFILE-005 | Personal/business identity switcher | Profile header or account menu | Account's authorized identities |
| PROFILE-006 | Business profile / public shop identity | Search, product detail, listing, post | Business visibility |
| MSG-001 | Inbox | Messages tab | Signed-in |
| MSG-002 | Message requests | Inbox | Signed-in; request policy |
| MSG-003 | One-to-one conversation | Inbox, profile, product detail, notification, deep link | Participant authorization |
| MSG-004 | Group conversation | Inbox, group page, invite, notification | Current group membership |
| MSG-005 | Conversation details/settings | Conversation header | Participant; role-aware for group |
| MSG-006 | Shared media / conversation search | Conversation details | Participant authorization |
| MSG-007 | Group management | Group conversation or group page | Group owner/admin |
| MKT-001 | Marketplace landing | Marketplace tab or Discover marketplace entry | Signed-in; region/category rules |
| MKT-002 | Marketplace category results | Landing/category link | Signed-in |
| MKT-003 | Marketplace search results | Marketplace search | Signed-in; listing visibility |
| MKT-004 | Filter/sort sheet | Search/category results | Same search context |
| MKT-005 | Product detail | Product card, post, shop, search, notification, share/deep link | Listing active/visible; buyer restrictions |
| MKT-006 | Seller shop/storefront | Product detail, shop result, profile | Shop visibility |
| MKT-007 | Wishlist | Marketplace, Me | Signed-in owner |
| MKT-008 | Saved collections | Wishlist | Signed-in owner |
| MKT-009 | Product comparison | Search results, saved items | Comparable normalized attributes |
| MKT-010 | Cart | Product detail, Marketplace header | Signed-in; account scoped |
| MKT-011 | Checkout review | Cart | Eligibility, server validation, provider/legal gate |
| MKT-012 | Order confirmation/result | Checkout return | Server-confirmed order/payment state |
| MKT-013 | Buyer orders | Me/Marketplace | Buyer account |
| MKT-014 | Buyer order detail/timeline | Buyer orders, notification | Buyer/authorized support |
| MKT-015 | Delivery/pickup tracking and handover | Order detail | Buyer/seller role and state |
| MKT-016 | Return/refund/dispute case | Order detail | Eligibility and time/state rules |
| MKT-017 | Review submission/detail | Completed order, shop/product | Verified purchase and review policy |
| SELL-001 | Seller onboarding | My Shop, listing creation, business profile | Account and jurisdiction eligibility |
| SELL-002 | Shop setup | Onboarding, Seller Centre | Owner/admin permission |
| SELL-003 | Seller Centre overview | My Shop, shop profile, Marketplace | Seller role; shop membership |
| SELL-004 | Seller products/listings | Seller Centre | Product management permission |
| SELL-005 | Listing editor | Seller products, create listing | Seller permission; moderation rules |
| SELL-006 | Inventory management | Seller Centre/product | Inventory permission |
| SELL-007 | Seller orders | Seller Centre | Shop order permission |
| SELL-008 | Fulfillment action | Seller order detail | Authorized seller; allowed order state |
| SELL-009 | Promotions/campaigns | Seller Centre | Feature and compliance eligibility |
| SELL-010 | Seller analytics/reviews | Seller Centre | Authorized shop role; data scope |
| SELL-011 | Shop settings/team | Seller Centre | Owner/admin only |
| AI-001 | FYNX Assistant home/new conversation | Assistant entry, contextual AI action | Signed-in; AI availability/consent |
| AI-002 | AI conversation/history | Assistant, history, notification | Conversation owner |
| AI-003 | AI attachment picker/preview | AI composer | Owner and media permission |
| AI-004 | Contextual AI task panel | Post/listing/message/search contexts | Context-specific data scope |
| AI-005 | AI Shopping results/comparison | Discover/Marketplace/Assistant | Catalogue access and factual grounding |
| AI-006 | AI Seller assistance | Seller Centre/listing editor | Seller role and shop scope |
| AI-007 | AI Studio | AI entry | Exact capabilities remain undecided |
| AI-008 | AI settings/usage/privacy | Me → Settings → AI | Account owner |
| WAL-001 | Wallet overview | Me → Wallet | Signed-in; region/capability availability |
| WAL-002 | Wallet transaction history/detail | Wallet overview | Account owner |
| WAL-003 | Receipt/statement | Transaction detail | Account owner; export policy |
| WAL-004 | Wallet operation intent/review | Wallet overview | Feature/legal/provider gate; no implied live availability |
| NTF-001 | Notification centre | Home/header, push notification | Signed-in account |
| NTF-002 | Notification preferences | Me → Settings; notification centre | Account owner |
| SET-001 | Settings index | Me | Signed-in |
| SET-002 | Privacy controls | Settings | Account owner |
| SET-003 | Security/devices | Settings | Account owner; re-auth for sensitive changes |
| SET-004 | Appearance/accessibility | Settings | Account owner/device preferences |
| SET-005 | Language/region | Settings | Account owner; locale fallback |
| SET-006 | Help/support | Me/Settings/error states | Signed-in or public help |
| SET-007 | Account data/deletion | Settings | Owner; confirmation/re-auth and retention policy |
| SAF-001 | Report content/profile/listing/message | Contextual action | Reporter; target/context authorization |
| SAF-002 | Block/mute/restrict management | Profile, conversation, settings | Account owner |
| SAF-003 | Appeal/status of case | Safety notification/help | Case owner; restricted evidence |
| ADM-001 | Admin dashboard | Separate admin web app | Staff role + MFA |
| ADM-002 | Moderation/safety case queue | Admin dashboard | Scoped moderator role |
| ADM-003 | User/seller/listing/order review | Admin dashboard | Least-privilege role |
| ADM-004 | Audit log/role management | Admin dashboard | Elevated audited role |

### Route contract required for every row before implementation

The Project Lead should add/approve the following fields in the canonical navigation map or linked route specification:

- permanent route ID and route version;
- visible title and one header owner;
- canonical parent/root and tab association (or explicit modal/full-screen classification);
- all entry points and typed route parameters;
- auth state, account identity, business/shop membership and role requirements;
- entity visibility, block/mute and ownership checks;
- destination deep-link format and malformed/expired-target behavior;
- back/system-back/gesture-back/close behavior for cold and warm starts;
- state restoration contract (query, filters, sort, scroll, selected tab, draft, composer text, cart);
- data owner and read/write API/event contract;
- loading, empty, partial-result, stale, offline, retry, forbidden, not-found and success states;
- analytics event policy, consent and privacy constraints;
- accessibility semantics, focus order and test identifier;
- UI, API, security and end-to-end test references.

## 5. Canonical cross-domain journeys

These are user-outcome journeys, not separate route variants. All branches should converge on the same canonical detail screen and entity ID.

### J-01 — New user to first meaningful session

1. Launch → Welcome → Sign up.
2. Validate input, create account and complete required verification.
3. Explain permissions at the point of need; do not request camera, microphone or push permission merely because onboarding started.
4. Set initial profile and privacy defaults; allow deferral where safe.
5. Enter Home with a meaningful empty/feed state and clear next actions.
6. User can Discover people/content/products, follow/connect, create a post or open Messages.
7. Session token and account state are restored on relaunch; expired/revoked sessions go through re-auth without exposing private cached content.

**Alternates/failures:** duplicate account, invalid/expired verification, rate limit, lost network, app background/termination, permission declined, account suspended, session revoked. Never show a successful account state before server confirmation.

### J-02 — Feed to profile to message and return

1. Home feed card → author profile (visibility checked).
2. Profile → Message action (only when privacy/request rules permit).
3. Existing conversation opens; otherwise message request/new conversation is created under the correct recipient identity.
4. User sends a message; optimistic state must reconcile with server acceptance and idempotency.
5. Back returns to the exact profile; next back returns to the same feed position.
6. Block/report or privacy changes made during the journey are rechecked; a stale open screen cannot continue unauthorized access.

**Failure cases:** deleted/private profile, blocked relationship, message request restriction, recipient changed username, offline send, duplicate send, account switch while conversation is open.

### J-03 — Post creation with shared media

1. Create → Post (or the approved Home Create → Post entry).
2. Compose text and select audience/privacy.
3. Add camera/gallery media using shared media capability.
4. Preview, reorder/remove, crop/rotate or apply only supported basic edits.
5. Validate file type/size, upload with progress and resumable/retry behavior where supported.
6. Review post and audience, then explicitly publish.
7. Server confirms publication; feed/profile show the same canonical post and audience.
8. Back from preview returns to composer with draft intact; cancel/delete draft requires clear behavior.

**Failure cases:** permission denied, picker cancellation, unsupported/corrupt media, upload interruption, duplicate publish, moderation rejection, audience changed, offline state, user switches account.

### J-04 — Status / Stories lifecycle

1. Status area → My Status/Add Status.
2. Choose text/photo/video; voice is release-gated by existing scope.
3. Preview/edit → choose audience/privacy → share.
4. Viewer opens active status; reactions/replies follow the approved interaction policy.
5. Owner can inspect viewer information only where policy permits.
6. Expiry/archive behavior is clear; expired content is not presented as active.
7. Notification/profile entry opens the exact owner/status and returns to its source.

**Decision to preserve:** treat Status as the existing dedicated temporary-sharing experience, not as a normal feed post. Naming (Status vs Stories) remains a product decision, not a reason to duplicate the feature.

### J-05 — Discover/search across FYNX

1. Discover → universal search.
2. Query and optional type filters.
3. Results grouped or filtered by permitted entity type: people, posts, groups, products, shops.
4. Each domain can fail independently; show partial results with clear retry rather than falsely reporting global no-results.
5. Open a result into its canonical profile/post/group/product/shop route.
6. Back restores query, selected type, scroll and relevant filters.
7. Recent searches are user-scoped and have clear/delete controls; sensitive query logging is minimized.

**Boundary:** universal search is cross-domain discovery. Marketplace search is commerce-specific and adds category-aware filters, sorting, product attributes, availability and price/location facets. Both may share query infrastructure but must not become duplicate or competing route concepts. A universal result can hand off to Marketplace results without losing query context.

### J-06 — Marketplace buyer discovery to seller contact

1. Marketplace landing → category or Marketplace search.
2. Apply category-specific filters and sort; on compact screens use a sheet with explicit Show results.
3. Results show enough verified information for scanning; paid placements are clearly labeled.
4. Open product detail; verify price/currency, variants, availability, seller identity, fulfillment options and policy.
5. Save/share/report or Ask seller.
6. Ask seller opens a conversation with canonical product ID/context.
7. Back from chat returns to the exact product; back from product returns to filtered results with scroll state preserved.

**Failure cases:** listing unlisted/moderated/sold out, seller unavailable, variant stock changed, seller blocked, stale price, no delivery/pickup coverage, partial media failure. Never allow a stale product snapshot to authorize purchase.

### J-07 — Marketplace buyer transaction (conditional/gated)

1. Product detail → Add to cart/Buy only if the relevant transaction capability is enabled.
2. Cart validates current listing status, variants, quantity, currency and account eligibility.
3. Checkout obtains authoritative server totals and itemized fees.
4. Show delivery vs pickup choice and the costs/terms before commitment.
5. Payment provider returns an outcome; client callback alone is not authority.
6. Server verifies provider event, amount, currency, order ownership and idempotency.
7. Confirmation page reflects server order/payment state, including pending/failed—not optimistic success.
8. Order timeline separates order, payment, protected-funds, inventory, fulfillment, inspection, dispute/refund and payout states.
9. Delivery or pickup handover creates appropriate evidence; buyer inspection/confirmation or dispute follows the approved model.
10. Dispute freezes conflicting payout/refund transitions pending authorized resolution.

**Gate:** no real-money, escrow/custody or payout activation without written jurisdiction-specific legal/provider approval, security review, operational support and reconciliation. This UX proposal does not select a provider or legal model.

### J-08 — Seller onboarding to listing management

1. User selects My Shop / Sell or Create → Marketplace.
2. Explain seller eligibility and required business/identity details.
3. Complete onboarding and verification; show pending/rejected/approved states with next steps.
4. Create shop identity and policies.
5. Create listing with category-specific attributes, price/currency, condition, variants/stock, fulfillment and media.
6. Preview and submit; moderation state is explicit.
7. Approved listing appears as one canonical product across Marketplace, shop and any approved social sharing.
8. Seller edits/unlists; unlisting blocks new purchase actions while preserving historical order references.

**Failure cases:** verification pending/rejected, missing required attribute, unsupported product category, upload failure, duplicate submission, moderation hold, permission revoked, concurrent stock changes.

### J-09 — Seller order operation

1. Seller Centre → Orders needing action.
2. Open order and inspect server-authoritative payment/order/fulfillment state.
3. Accept/prepare only when allowed; do not infer payment from a client notification.
4. Choose supported delivery or pickup workflow.
5. Record tracking/handover evidence through authorized action.
6. Buyer sees updated timeline and relevant notification.
7. Seller payout visibility is explicitly pending/held/eligible/paid according to verified ledger/provider state; never show success before reconciliation.
8. Active dispute or conflicting refund blocks payout actions.

**Failure cases:** duplicate action, stale order, buyer cancellation, stock conflict, invalid tracking, pickup handover disagreement, delayed/out-of-order provider events, admin intervention.

### J-10 — Messaging conversation and group lifecycle

1. Inbox → request or conversation.
2. Accept/decline request according to policy; do not reveal private message content before access is granted.
3. Conversation supports text and approved attachment/voice-note capabilities; send persists before broadcast.
4. Offline sends show queued/failed/retry state and use idempotency to prevent duplicates.
5. Group creation/invite/join verifies privacy, membership and roles.
6. Group admins can manage members/settings within role scope; members can mute, leave, report or block where applicable.
7. Shared media/search only returns content the current participant can access.
8. Back returns to inbox/group source and preserves scroll/unread context.

**Later decision:** conventional voice/video calling remains separately staged. It must not be confused with AI voice/realtime assistant.

### J-11 — AI assistance with user control

1. User opens Assistant or a contextual AI action (post, listing, message, Marketplace search).
2. UI states which context is being shared with AI and the capability being invoked.
3. Request uses user-scoped conversation and authorized retrieval only.
4. Stream/cancel/retry with clear provider-unavailable and quota states.
5. Generated draft is visibly a draft; user can edit, discard or confirm.
6. Sending/publishing/listing/settings/payment actions require explicit user confirmation and server authorization.
7. Conversation history, attachments, deletion, retention and provider processing controls are accessible.
8. Contextual task returns to the originating composer/listing/search without losing user input.

**Decision remains open:** AI Studio scope (writing, photo editing, image generation, video editing/generation, templates). Do not assume old AI photo editor proves generation scope. Old source contains assistant/voice/photo-enhancer artifacts and confirmation patterns, but no runtime certification.

### J-12 — Wallet and transaction records

1. Me → Wallet.
2. Show balance only if authoritative ledger state and currency are known; otherwise show unavailable/unknown rather than fabricated.
3. History → transaction detail → receipt/statement.
4. Pending, failed, reversed, disputed and completed states are visually distinct.
5. Any funding, withdrawal, transfer or bill-payment intent is shown only when legally/provider enabled for the user's jurisdiction and account.
6. No optimistic balance increase; reconcile and refresh from authoritative ledger.
7. Sensitive actions require re-authentication and appropriate risk checks.

**Scope:** Wallet remains planned. Money Planner, budget calendar and personal task management remain excluded. UI planning is not approval for real-money services.

### J-13 — Notifications to exact destination

1. Event occurs and is eligible under user preferences and privacy rules.
2. Deduplicate by event/entity/recipient; unread count reconciles with server state.
3. Push or in-app notification opens the exact canonical entity route.
4. Route validates current authorization and entity state at open time.
5. If target is deleted, expired, private, blocked or unavailable, show a safe explanatory fallback and a useful parent destination.
6. Back returns to notification centre and preserves its scroll/read state.
7. Preference changes affect future eligible events and supported categories; quiet controls are respected.

### J-14 — Report, block and appeal

1. User selects Report from the relevant profile/post/comment/message/listing/shop/group/order context.
2. Form captures category and optional context/evidence with clear privacy explanation.
3. Submission creates a case; show receipt/status without exposing internal moderation details.
4. Block/mute/restrict is a separate immediate user safety action with clear effects across feed, search, messaging and Marketplace.
5. Moderator reviews under least privilege and audit.
6. Appeal route is available where policy permits; status and outcome are communicated safely.
7. Deletion/retention follows compliance policy; reporting does not guarantee removal.

### J-15 — Account, privacy and identity management

1. Me → personal profile/settings.
2. Edit personal profile separately from business/shop identity.
3. Identity switcher lists only identities the user is authorized to use and makes active identity visible before a consequential action.
4. Switching identity updates composer, message, seller tools and cached data scope; do not silently change who is posting/selling.
5. Privacy controls explain visibility effects on posts, profile, search and messaging.
6. Security/device sessions, sign-out and account deletion require appropriate re-auth/confirmation.
7. Deletion explains what is deleted, retained or legally preserved and provides request status.

## 6. Identity and role model — UX requirements

Do not equate "personal/business mode" with a second independent login unless the architecture decision says so. The UI should distinguish:

- **Account:** authenticated person and security boundary.
- **Personal profile:** the user's personal public/private identity.
- **Business/shop identity:** an authorized entity linked to the account, potentially with team roles.
- **Active acting identity:** which identity is used for a specific create/list/seller action.

Every screen that can create or modify content must make the acting identity clear before confirmation. A team member must not inherit owner-only powers. On account/role change, re-check route access and purge or invalidate sensitive cached data. This is a proposed UX contract; the architecture workstream must define canonical ownership and authorization.

## 7. Shared screen-state and interaction contract

Every data-backed route must specify the applicable states below. A screen should not display all states at once; these are the state vocabulary and acceptance expectations.

| State | Required behavior |
|---|---|
| Initial loading | Stable skeleton/progress; prevent duplicate submissions; preserve layout |
| Empty | Explain why empty and offer a relevant next action; never invent sample records |
| Partial results | Show available domains/results and identify which failed |
| Error | Human-readable safe explanation; retain user input |
| Retry | Retry only the failed operation where possible; protect against duplicate writes |
| Offline | Show last-known data only if labeled and safe; disable unsupported actions; queue only operations with a defined contract |
| Stale/conflict | Refresh authoritative data; explain changed price/stock/permissions |
| Permission denied | Explain why the capability needs access; offer system settings where appropriate; allow cancel |
| Unauthorized/expired session | Re-auth safely; recheck route and action permission before resume |
| Not found/deleted/expired | Safe fallback; do not leak private entity existence |
| Uploading/processing | Progress, cancellation policy, resume/retry, validation errors |
| Submitting | Lock duplicate taps; preserve idempotency key; clear success only after server confirmation |
| Success | Show confirmed result and next logical action |
| Disabled/gated | Explain unavailable feature and reason without implying approval or readiness |

Global interaction requirements:
- One primary screen title/header owner.
- One clear primary action per task step; secondary actions visually subordinate.
- Destructive/irreversible actions explain consequences and require confirmation proportional to risk.
- Inline validation near the field and accessible summary for multi-field errors.
- Do not use color alone for status; include label/icon/text.
- Keep keyboard, scroll, fixed actions, bottom navigation, system bars and overlays from covering each other.
- Preserve drafts and search/cart context when navigating away where the user would reasonably expect it.
- Do not clear forms on transient errors.
- Do not report "sent", "published", "paid", "refunded", "delivered" or "verified" until the authoritative service confirms the state.

## 8. Visual, responsive and accessibility acceptance

Use the existing approved direction: premium mirror-glass as a restrained surface material, not a universal overlay. Product media, text and controls remain dominant. Do not introduce a second theme or duplicate token system.

### Responsive acceptance matrix

| Context | Must verify |
|---|---|
| Compact phone | Five/six-tab candidate label fit, reachable primary actions, filter sheets, keyboard behavior, no horizontal overflow |
| Standard phone | Baseline layout, cards, feed, product detail, composer, chat |
| Large phone / text zoom | Large font scaling, wrapping, long names, currency, buttons, modal fit |
| Medium/expanded window | Navigation rail/drawer decision, two-pane inbox/detail where justified, product grid density |
| Rotation/split screen/fold | Runtime resizing, focus and scroll preservation, no stale dimensions |
| iOS (if selected framework supports it) | Safe areas, system back/gesture conventions, keyboard and picker flows |
| Assistive technology | Labels, roles, selected/expanded/disabled/error state, reading order, focus restoration |

### Accessibility criteria

- Meet the approved WCAG 2.2 AA target where applicable, plus platform-native guidance; do not claim compliance without audit.
- Android touch target baseline at least 48dp; iOS baseline at least 44pt, with spacing and reachability checked.
- Screen-reader users can understand action, object, state and result. Icon-only actions have meaningful labels.
- Keyboard/focus order follows visual/task order; dialogs and sheets manage focus and return it to the invoking control.
- Text scaling does not clip or hide essential actions; content reflows.
- Contrast remains sufficient on translucent and metallic surfaces; use opaque alternatives if needed.
- Reduced-motion setting is respected; motion never conveys the only state change.
- Errors are announced and associated with the relevant input; validation is not color-only.
- Captions/transcripts and accessible media controls are planned for supported video/voice experiences.
- Language changes and long Nigerian-language translations are included in layout testing; do not assume English text lengths.

## 9. Old FYNX experience disposition for this route proposal

| Old capability / lesson | Disposition | FYNX 2.0 handling |
|---|---|---|
| Five-tab shell with direct Marketplace tab | ADAPT / INVESTIGATE | Preserve Marketplace discoverability; compare against proposed five/six-tab models through tasks |
| Home feed and post detail | ADOPT requirement; redesign UI | Preserve feed-to-profile/post/comment/share outcomes; verify exact old behavior before reusing any implementation pattern |
| Friends discovery/request states | ADAPT | Reconcile friend graph vs follow model; do not keep two overlapping relationship systems without a product decision |
| Stories/Status hub | ADAPT | Preserve temporary sharing, audience, viewer and expiry; resolve naming, not feature duplication |
| Group creation, membership, group chat | ADOPT requirement; verify | Preserve roles/invites/moderation and group conversation journeys; old source/test claims need verification |
| Rich one-to-one/group messaging | ADAPT | Preserve user outcomes and edge cases; reimplement only after API/data/permission review |
| Marketplace canonical product and contextual seller chat | ADOPT | Preserve one product identity across detail, shop, post, chat, order, review and analytics |
| Old cart account isolation/persistence tests | ADOPT test intent | Add FYNX 2.0 server-authoritative cart and account isolation tests; do not assume local persistence is enough |
| Old checkout/protected transaction concepts | INVESTIGATE / ADAPT | Keep distinct state machines and risk controls; no provider or escrow approval inferred |
| Seller Centre | ADAPT | Role-aware, permissioned workspace; preserve listing/order/inventory outcomes |
| Universal search people/posts/listings | ADAPT | Preserve cross-domain search; extend to groups/shops only where supported and permission-aware |
| AI user-scoped history/attachments/confirmation gate | ADOPT requirement; verify | Preserve history/privacy and confirmation semantics; revalidate provider, security, runtime and cost |
| AI voice/realtime | INVESTIGATE | Separate from conventional calls; validate provider, latency, cost, privacy and device reliability |
| AI photo enhancer | INVESTIGATE | Do not equate enhancement with image generation; resolve AI Studio scope |
| Money Planner, budget calendar, task tools | REJECT for initial FYNX 2.0 scope | Wallet remains separate; do not reintroduce through old More menu |
| Old dark navy/blue-black visual theme | ADAPT as historical brand reference only | Mirror-glass design system governs FYNX 2.0 |
| Old fallback-to-Home back behavior | REJECT as a general pattern | Use explicit source route and route stack; no silent Home fallback |
| Old admin, advertising and provider UI | INVESTIGATE / ADAPT | Require separate role/compliance/provider and release review |

Classification describes what to preserve in the product plan, not whether old code is safe to copy.

## 10. Risks and unresolved decisions for Project Lead

1. **Navigation:** five or six tabs; needs task testing and responsive evidence.
2. **Search boundary:** universal search and Marketplace search should share infrastructure but have distinct task-specific result/filter behavior.
3. **Identity:** account/profile/business/shop/active acting identity and team role model need architecture agreement.
4. **Social relationship model:** old Friends/request behavior vs FYNX 2.0 follows/friends/connection model needs a single clear definition.
5. **Status naming and lifecycle:** Status vs Stories label; archive and voice support release placement.
6. **Messaging:** message request rules, edit/delete/forward/reaction scope, group feed/chat boundary, conventional calls later.
7. **Marketplace:** MVP discovery/seller scope vs gated checkout; product moderation, seller verification, return/refund eligibility and pickup/delivery rules.
8. **Wallet:** exact non-money-moving release UI vs gated money operations; avoid showing disabled financial operations as committed.
9. **AI Studio:** exact scope and provider/cost/retention controls.
10. **Localization:** launch languages, including Hausa, Igbo and Yorùbá; app chrome translation vs content translation; translation quality and fallback.
11. **Admin:** separate web application and exact staff roles; no consumer navigation route.
12. **Analytics:** event taxonomy, consent and retention for navigation/search/commerce actions.
13. **Offline:** which drafts, reads, cart changes and messages may be cached/queued, and their conflict/idempotency behavior.
14. **Release 1:** feature register currently lists broad commitments; Project Lead must select a coherent release slice without silently deleting commitments.

## 11. Proposed acceptance test matrix

These are test requirements to assign stable test IDs to after route approval. They are not claims that tests have been run.

| Test family | Minimum acceptance |
|---|---|
| Route uniqueness | Every screen has one canonical route; no duplicate destinations for different entry sources |
| Deep links | Cold/warm start to profile, post, group, chat, product, shop, order, status and notification target; malformed/unauthorized/deleted targets safely handled |
| Back restoration | Tab → detail → nested action → back returns to exact source with scroll/query/filter/draft preserved |
| Auth/session | Signed-out, expired, revoked, account switch and re-auth continuation tested |
| Identity/roles | Personal vs business acting identity, owner vs staff roles, revoked role and stale screen access tested |
| Privacy | Private post/profile/group/message/product visibility, block/mute, deletion and search leakage tests |
| Create/media | Picker cancel, denied permission, upload progress, interruption, retry, duplicate submit, unsupported media, draft restore |
| Social | Follow/request/accept/remove, reaction toggle/undo, comment/reply, audience, counts, moderation and notifications |
| Status | Audience, active/expired, viewer permissions, reply/reaction, deep link and archive policy |
| Messaging | Request, send, idempotency, order, retry/reconnect, duplicate event, read/delivery state, attachment authorization, group roles |
| Search | Mixed result domains, independent partial failures, no-results, stale results, privacy filters, return state |
| Marketplace discovery | Category filters, multi-select, show-results, sort, result counts, listing changes, canonical product identity, sponsored label |
| Marketplace transaction | Server totals, stock concurrency, idempotency, signed webhooks, duplicate/delayed events, refund/payout race, dispute freeze; gated until approval |
| Seller | Onboarding state, listing moderation, unlist, inventory concurrency, team roles, order actions and audit |
| AI | User scope, authorized retrieval, prompt/tool abuse, prepare/confirm, cancellation, provider failure, quotas, delete history, no consequential unconfirmed actions |
| Wallet | Ledger-backed display, pending/failed/reversed state, account isolation, reconciliation, disabled gated actions |
| Notifications | Deduplication, preferences, quiet controls, exact target, expired target, unread reconciliation and return state |
| Accessibility | TalkBack/VoiceOver, keyboard/focus, dynamic type, contrast, touch target, reduced motion, error announcement |
| Responsive | Compact/medium/expanded, split-screen/fold/rotation, safe areas, keyboard, long translations |
| Trust/admin | Report, block, appeal, moderator least privilege, sensitive-action approval, audit trail |
| Resilience | Offline, timeout, retry, stale cache, partial outage, app restart and background/foreground recovery |

## 12. Proposed work order after Project Lead review

1. Project Lead reconciles any conflicts with the canonical feature register/navigation map and assigns stable route IDs.
2. Product/UX completes low-fidelity task prototypes for five- and six-tab navigation and the key journeys.
3. Architecture/Security/Compliance defines identity/role, route authorization, search data scope, notification payload, and gated Marketplace/Wallet contracts.
4. Product/UX completes screen-level wireframes and interaction/state specifications for the approved first coherent release slice.
5. Project Lead approves Phase 0 exit only after route, release, architecture, compliance and framework decisions meet the roadmap gate.

Do not start implementation based only on this proposal. The Phase 0 roadmap exit gate still includes mobile framework POC, backend/module decisions, launch market, compliance applicability, vendor/data inventory, release matrix and named legal/provider owners.

## 13. Explicit non-actions

- No production code or UI implementation.
- No modification of canonical specification, feature register, navigation map, decision log, roadmap, security or compliance documents.
- No old repository modifications.
- No provider, legal, payment, escrow, AI Studio, navigation or release decision made on behalf of the Project Lead.
- No claim of usability testing, accessibility audit, device test, build, runtime certification or feature completion.

**Handoff status: YELLOW — route and journey proposal prepared for Project Lead review.**
