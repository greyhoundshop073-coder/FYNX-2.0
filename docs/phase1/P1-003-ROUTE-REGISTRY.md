# FYNX 2.0 — P1-003 Final Route and Navigation Contract

**Task:** FYNX-P1-003 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE — awaiting Project Lead review
**Accountable for acceptance:** Project Lead · **Final authority:** Project Owner
**Supersedes:** `docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md` §"Main navigation candidates" and §"Screen tree" as
the **decision** record. That document remains the historical analysis; this one is the contract.
**Depends on:** `P1-001-RELEASE-SCOPE-MATRIX.md`, `P1-002-*` (all seven specification files),
`FYNX_UI_NAVIGATION_INTERACTION_RULES.md`, `FYNX_DESIGN_SYSTEM.md`.

---

## 1. Scope and authority

This document is the single source of truth for **how a user moves through FYNX**: which routes exist, which
route is canonical for each destination, what Back does, what a deep link may open, what happens when the
target no longer exists, and what state must be restored.

It is a **contract**, not a proposal. Three things follow from that:

1. A destination that is not in the registry does not ship. Adding a route is a change to this document first.
2. A destination that appears twice is a defect. Every surface that shows a product, a shop, a profile or a
   conversation links to **one** canonical route.
3. Every route records its authorization and its failure behaviour. "It just won't open" is not a
   specification.

### 1.1 What this document resolves

`docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md` left the main navigation **unlocked**, presenting five-tab and
six-tab candidates (A and B). That question is now settled by the Project Owner's decision, and this contract
implements it:

- **Five tabs, locked: Home | Discover | Create | Messages | Me.**
- **Marketplace is a first-class destination inside Discover**, with contextual entry points from Home, product
  cards, shops, business profiles, notifications and shared links. It is **not** a tab.
- **Seller Centre lives inside Marketplace**, not in the tab bar and not under Me as a primary destination.
- **AI Assistant** is reachable as a global overlay and from contextual entry points; it is not a tab.

The six-tab candidate is recorded as rejected. No further navigation-structure debate is opened by this
document; see §12 for the correction note owed to the nav map.

### 1.2 What this document does not do

- It does not specify visual layout, spacing, colour or typography — that is P1-004.
- It does not specify request/response bodies — those live in P1-002 per feature and are consolidated into the
  API catalogue in P1-005.
- It does not implement anything. Phase 2 is not authorized.

---

## 2. Navigation model

### 2.1 Shells

FYNX has **three** shells. A route belongs to exactly one.

| Shell | Platform | Persistent chrome | Notes |
|---|---|---|---|
| **App shell** | Mobile (primary target) | Five-tab bar, safe-area insets, global overlays | The product. Everything user-facing lives here. |
| **Auth shell** | Mobile | No tab bar | Onboarding, sign-in, verification, recovery, legal acceptance. Deliberately chrome-free. |
| **Admin shell** | Desktop web only | Left rail, no tab bar | Separate application, separate authentication, no offline capability (ADM-001). |

A route may not render in two shells. The admin surface is **not** a tab that appears for privileged users; it
is a different application at a different entry point.

### 2.2 Tab identity

| Tab | Route ID | Root path | Selected when | Badge |
|---|---|---|---|---|
| Home | `HOME-001` | `/home` | Any route in the Home stack is on top | None |
| Discover | `DISC-001` | `/discover` | Any route in the Discover stack is on top | None |
| Create | `CRT-001` | `/create` | The create sheet is presented | None |
| Messages | `MSG-001` | `/messages` | Any route in the Messages stack is on top | Unread conversation count (NTF-001) |
| Me | `ME-001` | `/me` | Any route in the Me stack is on top | None |

**Create is not a stack.** Tapping Create presents a **sheet** over the current tab, not a new tab root. This is
deliberate: Create is a verb, not a place, and a tab that opens a sheet must dismiss back to where the user was.
Consequently:

- Create has no back stack of its own.
- Dismissing the create sheet returns to the tab that was selected before it opened.
- The composer, camera and listing flows launched from Create are **routes in the Create stack** that sit above
  the sheet; Back from a composer returns to the sheet, and dismissing the sheet returns to the previous tab.
- Deep links may open a composer directly; the sheet is then not shown, and Back returns to the target tab.

### 2.3 Tab stacks and state preservation

Each of the four stack tabs (Home, Discover, Messages, Me) preserves **its own** navigation stack and its own
scroll position while another tab is active. Switching tabs does not reset a stack, and it does not re-fetch a
list that is still fresh.

Rules:

- **R-N1** Switching tabs preserves each tab's stack and scroll offset for the session.
- **R-N2** Re-tapping the already-selected tab pops that tab's stack to its root. Re-tapping at root scrolls the
  root to top. It never re-mounts the root.
- **R-N3** A tab's stack is **not** preserved across app termination. Restoration is explicit and bounded
  (§8), not implicit.
- **R-N4** Presenting a global overlay (notification centre, AI assistant, share sheet, search) does not change
  the selected tab and does not push a route.
- **R-N5** A route belongs to the stack of the tab whose root it descends from. `/p/{id}` opened from a
  notification is pushed onto the **Home** stack (§10.3), because a notification is not a tab.

### 2.4 Stack depth

- Maximum practical depth is **six** routes above a tab root. Beyond that, a flow is restructured rather than
  deepened — a seven-deep back stack is a design failure, not a technical one.
- Deep links that would exceed the limit open the target **and** its immediate parent, and Back returns to the
  parent's tab root. They do not reconstruct an arbitrary ancestor chain.

---

## 3. Route ID conventions

Format: `AREA-NNN`, where `AREA` is a fixed prefix and `NNN` is a three-digit number that is **never reused**.

| Prefix | Area | Owner module |
|---|---|---|
| `AUTH` | Onboarding, sign-in, verification, recovery, legal | Identity (ID-*) |
| `HOME` | Feed, post detail, comments, story viewer | Social (SOC-*) |
| `DISC` | Discover, universal search, trends, people, video | Search/social (SRCH-*, SOC-*) |
| `MKT` | Marketplace, category, product, shop, cart, orders | Marketplace (MKT-*) |
| `BUS` | Seller Centre, business profiles, staff | Business (BIZ-*) |
| `CRT` | Create sheet, composer, camera, drafts, listing flow | Create (CRT-*) |
| `MSG` | Inbox, conversation, conversation details | Messaging (MSG-*) |
| `ME` | Profile, settings, privacy, saved, AI history; Wallet route family is gated and hidden in R1 | Identity + AI; Wallet (GATED) |
| `GLO` | Global overlays and shared surfaces (search, AI, notifications, share) | Platform |
| `ADM` | Admin shell | Administration (ADM-*) |
| `SHR` | Public/unauthenticated web surfaces (shared links landing) | Platform |

Stable IDs matter because P1-007 traces requirements to routes. A route ID, once published, is retired rather
than repurposed. Retired IDs are listed in §11.4.

---

## 4. Canonical route registry

Column meanings: **Auth** = `public` (no session), `auth` (session required), `verified` (session + verified
identity per ID-003), `staff` (admin capability). **Role** = additional capability beyond a session.
**Feature** = the P1-002 ID(s) this route primarily serves.

### 4.1 Auth shell

| Route ID | Path | Screen | Parent | Auth | Role | Feature |
|---|---|---|---|---|---|---|
| `AUTH-001` | `/welcome` | Welcome / value proposition | — | public | — | ID-001 |
| `AUTH-002` | `/sign-up` | Create account | `AUTH-001` | public | — | ID-001 |
| `AUTH-003` | `/sign-in` | Sign in | `AUTH-001` | public | — | ID-001 |
| `AUTH-004` | `/verify` | Verify identity (contact or code) | `AUTH-002` | public | — | ID-001 |
| `AUTH-005` | `/recover` | Recover access | `AUTH-003` | public | — | ID-001 |
| `AUTH-006` | `/recover/reset` | Set new credential | `AUTH-005` | public (recovery token) | — | ID-001 |
| `AUTH-007` | `/onboarding/profile` | Profile setup | `AUTH-004` | auth | — | ID-002 |
| `AUTH-008` | `/onboarding/interests` | Interest selection (feeds Home/Discover) | `AUTH-007` | auth | — | SRCH-003 |
| `AUTH-009` | `/legal/{policyKey}` | Policy view + acceptance | — | public or auth | — | CMP-001, CMP-007, CMP-009 |
| `AUTH-010` | `/legal/reauth` | Required re-acceptance gate | — | auth | — | CMP-001 |
| `AUTH-011` | `/auth/mfa` | Step-up verification | — | auth | — | ID-003, SAF-003 |
| `AUTH-012` | `/age` | Age declaration | `AUTH-004` | auth | — | CMP-003, CMP-006 |

`AUTH-009` is the **only** route that renders policy text. Every link to a policy — onboarding, settings,
reporting, listing creation, payment — opens this route with a different `policyKey`. It never duplicates.

### 4.2 Home tab

| Route ID | Path | Screen | Parent | Auth | Role | Feature |
|---|---|---|---|---|---|---|
| `HOME-001` | `/home` | Feed | tab root | auth | — | SOC-001 |
| `HOME-002` | `/home/p/{postId}` | Post detail | `HOME-001` | auth | — | SOC-001 |
| `HOME-003` | `/home/p/{postId}/comments/{commentId?}` | Comments (focused) | `HOME-002` | auth | — | SOC-001 |
| `HOME-004` | `/home/stories` | Story rail (full screen) | overlay | auth | — | SOC-005 |
| `HOME-005` | `/home/saved` | Saved content | `HOME-001` | auth | — | SOC-002 |
| `HOME-006` | `/home/groups` | Groups list | `HOME-001` | auth | — | SOC-002, SOC-006 |
| `HOME-007` | `/home/groups/{groupId}` | Group feed | `HOME-006` | auth | member | SOC-002, SOC-006 |
| `HOME-008` | `/home/following` | Following feed (filter, not a screen) | `HOME-001` | auth | — | SOC-001, SOC-002 |

`HOME-008` is a **filter state of `HOME-001`**, not a separate route with its own back entry. It is listed here
because the URL must be shareable/restorable; internally it is `HOME-001` with `?feed=following`.

**Visible Home feed switching:** Home must expose a compact, clearly labelled `For You` / `Following` segmented selector directly below the universal search field and above Stories. `For You` is the default (`/home`); selecting `Following` changes the Home feed filter to `/home/following` (`?feed=following`) in place. The selected segment must be obvious, accessible, restored when returning from a post detail, and shareable/restorable through the registered URL. Switching must not create a sixth tab or a separate screen. The selector filters the social post stream only; shared Home modules (Stories, AI, local businesses and Marketplace content) remain part of the Home shell. The `Following` post stream contains posts from followed accounts and must not silently fall back to recommended posts when empty; show a clear empty state and an appropriate way to discover accounts to follow. Do not lock a specific ranking formula for `For You` here.

### 4.3 Discover tab (including Marketplace)

| Route ID | Path | Screen | Parent | Auth | Role | Feature |
|---|---|---|---|---|---|---|
| `DISC-001` | `/discover` | Discover hub | tab root | auth | — | SRCH-003 |
| `DISC-002` | `/discover/search` | Universal search (overlay) | overlay | auth | — | AI-004, SRCH-001 |
| `DISC-003` | `/discover/search?q=&type=` | Search results | `DISC-002` | auth | — | SRCH-001 |
| `DISC-004` | `/discover/trends` | Trends | `DISC-001` | auth | — | SRCH-002 |
| `DISC-005` | `/discover/people` | People suggestions | `DISC-001` | auth | — | SOC-004, SRCH-003 |
| `DISC-006` | `/discover/video` | Short video feed | `DISC-001` | auth | — | SOC-003 |
| `DISC-007` | `/discover/creators` | Creators | `DISC-001` | auth | — | SOC-004, SRCH-003 |
| `MKT-001` | `/discover/market` | Marketplace home | `DISC-001` | auth | — | MKT-001 |
| `MKT-002` | `/discover/market/c/{categoryId}` | Category listing | `MKT-001` | auth | — | MKT-002 |
| `MKT-003` | `/p/{productId}` | **Product detail (canonical)** | varies (§10.3) | auth | — | MKT-003, AI-003 |
| `MKT-004` | `/discover/market/search?q=&f=` | Marketplace search/filters | `MKT-001` | auth | — | MKT-002, SRCH-003 |
| `MKT-005` | `/s/{shopId}` | **Shop (canonical)** | varies | auth | — | MKT-004, MKT-010 |
| `MKT-006` | `/s/{shopId}/reviews` | Shop reviews | `MKT-005` | auth | — | MKT-015 |
| `MKT-007` | `/p/{productId}/reviews` | Product reviews | `MKT-003` | auth | — | MKT-015 |
| `MKT-008` | `/discover/market/saved` | Wishlist / collections | `MKT-001` | auth | — | MKT-005 |
| `MKT-009` | `/discover/market/saved/{collectionId}` | Collection detail | `MKT-008` | auth | — | MKT-005 |
| `MKT-010` | `/p/{productId}/compare` | Compare | `MKT-003` | auth | — | MKT-005 |
| `MKT-011` | `/cart` | Cart | `MKT-003` | auth | — | MKT-007 |
| `MKT-012` | `/checkout` | Checkout | `MKT-011` | verified | — | MKT-007 |
| `MKT-013` | `/checkout/complete/{orderId}` | Confirmation | `MKT-012` | auth | — | MKT-008 |
| `MKT-014` | `/orders` | Buyer orders | `ME-001` | auth | — | MKT-008, MKT-014 |
| `MKT-015` | `/orders/{orderId}` | Order detail / tracking | `MKT-014` | auth | buyer | MKT-008, MKT-013, MKT-014 |
| `MKT-016` | `/orders/{orderId}/dispute` | Dispute / return | `MKT-015` | auth | buyer | MKT-012 |

**Note on `MKT-014`:** buyer orders sit under the Me tab, not under Marketplace. An order is the buyer's
business, not a shopping destination; putting it in Discover would imply it is browseable content.

### 4.4 Create

| Route ID | Path | Screen | Parent | Auth | Role | Feature |
|---|---|---|---|---|---|---|
| `CRT-001` | (sheet) `/create` | Create sheet | overlay | auth | — | CRT-001, CRT-004 |
| `CRT-002` | `/create/post` | Post composer | `CRT-001` | auth | — | CRT-003, AI-002 |
| `CRT-003` | `/create/camera` | Camera / gallery | `CRT-001` | auth | — | CRT-001 |
| `CRT-004` | `/create/post/{draftId}/edit` | Edit media / caption | `CRT-003` | auth | owner | CRT-003, AI-002 |
| `CRT-005` | `/create/drafts` | Drafts | `CRT-001` | auth | — | CRT-002 |
| `CRT-006` | `/create/listing` | Listing flow entry | `CRT-001` | auth | seller | MKT-009 |
| `CRT-007` | `/create/listing/{listingId}` | Edit listing | `CRT-006` | auth | seller | MKT-009 |
| `CRT-008` | `/create/listing/{listingId}/inventory` | Inventory editor | `CRT-007` | auth | seller | MKT-009 |
| `CRT-009` | `/create/shop` | Shop creation / onboarding | `CRT-001` | auth | — | MKT-004 |
| `CRT-010` | `/create/shop/verification` | Seller verification | `CRT-009` | auth | seller | MKT-004 |

`CRT-006` requires the **seller** role. A non-seller tapping "Sell" is routed to `CRT-009`, not shown an error.

### 4.5 Messages

| Route ID | Path | Screen | Parent | Auth | Role | Feature |
|---|---|---|---|---|---|---|
| `MSG-001` | `/messages` | Inbox | tab root | auth | — | MSG-004 |
| `MSG-002` | `/messages/{conversationId}` | **Conversation (canonical)** | `MSG-001` | auth | participant | MSG-001, MSG-002, MSG-005 |
| `MSG-003` | `/messages/{conversationId}/details` | Conversation details | `MSG-002` | auth | participant | MSG-001 |
| `MSG-004` | `/messages/{conversationId}/media` | Shared media | `MSG-003` | auth | participant | MSG-001 |
| `MSG-005` | `/messages/requests` | Message requests | `MSG-001` | auth | — | MSG-003 |
| `MSG-006` | `/messages/new` | New message (picker) | `MSG-001` | auth | — | MSG-001 |
| `MSG-007` | `/messages/g/{groupId}` | Group conversation | `MSG-001` | auth | member | SOC-006, MSG-002, MSG-006 |
| `MSG-008` | `/messages/g/{groupId}/details` | Group details | `MSG-007` | auth | member | SOC-006, MSG-002, MSG-006 |
| `MSG-009` | `/messages/search` | Conversation/message search | `MSG-001` | auth | — | MSG-004 |
| `MSG-010` | `/messages/{conversationId}/product/{productId}` | Product-context thread | `MKT-003` | auth | participant | MKT-006 |

`MSG-002` and `MSG-007` are two routes for two different conversation kinds, not a duplicate destination — a
one-to-one thread and a group thread have different membership, different permissions and different details
screens. They share a component, not a route.

`MSG-010` is the **product-context conversation** (MKT-006). It is the R1 substitute for checkout: from a
product the buyer starts a thread that carries product context. It resolves to the same underlying conversation
as `MSG-002` when one already exists — the product context is an attribute of the thread, not a second thread.

### 4.6 Me

| Route ID | Path | Screen | Parent | Auth | Role | Feature |
|---|---|---|---|---|---|---|
| `ME-001` | `/me` | My profile / hub | tab root | auth | — | ID-004 |
| `ME-002` | `/u/{handle}` | **Public profile (canonical)** | varies | auth | — | ID-002, SOC-004 |
| `ME-003` | `/me/edit` | Edit profile | `ME-001` | auth | — | ID-002 |
| `ME-004` | `/u/{handle}/followers` | Followers | `ME-002` | auth | — | SOC-004 |
| `ME-005` | `/u/{handle}/following` | Following | `ME-002` | auth | — | SOC-004 |
| `ME-006` | `/me/businesses` | My businesses | `ME-001` | auth | — | BIZ-001 |
| `ME-007` | `/me/businesses/{businessId}/staff` | Staff and capabilities | `ME-006` | auth | owner | BIZ-001 |
| `ME-008` | `/me/switch` | Switch identity (personal ↔ business) | overlay | auth | — | ID-004, BIZ-002 |
| `ME-009` | `/me/wallet` | Wallet (planned, GATED; hidden in R1) | `ME-001` | GATED | — | WAL-001, WAL-004 |
| `ME-010` | `/me/wallet/ledger` | Wallet ledger (GATED; hidden in R1) | `ME-009` | GATED | — | WAL-001, WAL-004, WAL-006 |
| `ME-011` | `/me/wallet/receipt/{entryId}` | Wallet receipt (GATED; hidden in R1) | `ME-010` | GATED | owner | WAL-001, WAL-004, WAL-006 |
| `ME-012` | `/me/wallet/fund` | Fund wallet | `ME-009` | GATED | — | WAL-003, WAL-005 |
| `ME-013` | `/me/wallet/withdraw` | Withdraw | `ME-009` | GATED | — | WAL-003, WAL-005 |
| `ME-014` | `/me/wallet/transfer` | Transfer | `ME-009` | GATED | — | WAL-002, WAL-005 |
| `ME-015` | `/me/ai` | AI conversation history | `ME-001` | auth | — | AI-005 |
| `ME-016` | `/me/ai/{conversationId}` | AI conversation | `ME-015` | auth | owner | AI-001 |
| `ME-017` | `/me/settings` | Settings root | `ME-001` | auth | — | ID-004 |
| `ME-018` | `/me/settings/account` | Account (credential, sessions, devices) | `ME-017` | auth | — | ID-003 |
| `ME-019` | `/me/settings/privacy` | Privacy (blocks, mutes, restricted) | `ME-017` | auth | — | SOC-007, SAF-001, SAF-003 |
| `ME-020` | `/me/settings/privacy/data` | Data: export, deletion, consent | `ME-019` | auth | — | CMP-002, CMP-003, CMP-004, CMP-008 |
| `ME-021` | `/me/settings/notifications` | Notification preferences | `ME-017` | auth | — | NTF-003 |
| `ME-022` | `/me/settings/language` | Language and region | `ME-017` | auth | — | GLO-001, GLO-002 |
| `ME-023` | `/me/settings/security` | Security (2FA, sessions) | `ME-017` | auth | — | ID-003 |
| `ME-024` | `/me/settings/ai` | AI consent and data use | `ME-017` | auth | — | CMP-004, CMP-006 |
| `ME-025` | `/me/settings/accessibility` | Accessibility | `ME-017` | auth | — | CMP-007, CMP-009 |
| `ME-026` | `/me/support` | Help and support | `ME-001` | auth | — | SAF-001 |
| `ME-027` | `/me/reports` | My reports | `ME-001` | auth | — | SOC-007, SAF-001 |
| `ME-028` | `/me/appeals/{appealId}` | Appeal status | `ME-027` | auth | owner | SAF-002, SAF-003 |
| `ME-029` | `/me/kyc` | Identity verification | `ME-001` | auth | — | CMP-005 |
| `ME-030` | `/me/shop` | My shop (redirect to Seller Centre) | `ME-001` | auth | seller | MKT-009, BIZ-002 |

`ME-030` **redirects** to `BUS-001` rather than rendering a second Seller Centre. It exists only because the
Me hub historically offered a shop entry; the destination is canonical in one place.

### 4.7 Seller Centre and business

| Route ID | Path | Screen | Parent | Auth | Role | Feature |
|---|---|---|---|---|---|---|
| `BUS-001` | `/seller` | **Seller Centre dashboard** | `MKT-001` | auth | seller | MKT-009, BIZ-002 |
| `BUS-002` | `/seller/listings` | Listings | `BUS-001` | auth | seller | MKT-009 |
| `BUS-003` | `/seller/listings/{listingId}` | Listing detail | `BUS-002` | auth | seller | MKT-009 |
| `BUS-004` | `/seller/inventory` | Inventory | `BUS-001` | auth | seller | MKT-009 |
| `BUS-005` | `/seller/orders` | Seller orders | `BUS-001` | auth | seller | MKT-008, MKT-009 |
| `BUS-006` | `/seller/orders/{orderId}` | Seller order detail | `BUS-005` | auth | seller | MKT-008, MKT-009 |
| `BUS-007` | `/seller/messages` | Buyer messages | `BUS-001` | auth | seller | MKT-006 |
| `BUS-008` | `/seller/reviews` | Reviews | `BUS-001` | auth | seller | MKT-015 |
| `BUS-009` | `/seller/promotions` | Promotions | `BUS-001` | auth | seller | MKT-011 |
| `BUS-010` | `/seller/analytics` | Analytics | `BUS-001` | auth | seller | MKT-011, BIZ-002 |
| `BUS-011` | `/seller/settings` | Shop settings | `BUS-001` | auth | owner | MKT-004 |
| `BUS-012` | `/seller/verification` | Verification status | `BUS-001` | auth | seller | MKT-004, BIZ-001 |
| `BUS-013` | `/seller/ai` | Seller AI assistance | `BUS-001` | auth | seller | AI-003 |

Seller Centre is entered from `MKT-001` (Marketplace home) as a persistent header affordance for sellers. It is
**not** a tab and **not** a Me destination. `BUS-001`'s parent is `MKT-001` so that Back from Seller Centre
returns to Marketplace — the place the seller was.

### 4.8 Global overlays and shared surfaces

| Route ID | Path | Surface | Auth | Feature |
|---|---|---|---|---|
| `GLO-001` | (overlay) | Notification centre | auth | NTF-001 |
| `GLO-002` | (overlay) | AI assistant | auth | AI-001, AI-004 |
| `GLO-003` | (sheet) | Share sheet | auth | SOC-002 |
| `GLO-004` | (sheet) | Report flow | auth | SOC-007, SAF-001 |
| `GLO-005` | (sheet) | Confirm / destructive confirm | auth | CMP-003 |
| `GLO-006` | (sheet) | Image/media viewer | auth | SOC-003 |
| `GLO-007` | (overlay) | Offline banner + retry | auth | REL-001 |
| `GLO-008` | (sheet) | Comments sheet (lightweight) | auth | SOC-001 |
| `GLO-009` | (sheet) | Reaction picker | auth | SOC-001 |
| `GLO-010` | (sheet) | Filter/sort sheet | auth | MKT-002 |
| `GLO-011` | (sheet) | Attachment picker | auth | MSG-001, MSG-004, MSG-005 |
| `GLO-012` | (overlay) | Force-update / maintenance | any | REL-001 |

**Overlays are not routes.** They do not appear in the back stack, they do not change the selected tab, and
they do not restore on relaunch. The exception is `GLO-002` (AI assistant), which **does** create a conversation
that is persisted — the overlay is transient, the conversation is not.

### 4.9 Public web surfaces (shared links)

| Route ID | Path | Screen | Auth | Feature |
|---|---|---|---|---|
| `SHR-001` | `/` | Marketing / entry to app | public | platform — no feature owner (documented exception, see P1-007-A §6) |
| `SHR-002` | `/p/{productId}` | Product landing (signed-out) | public | MKT-003 |
| `SHR-003` | `/s/{shopId}` | Shop landing (signed-out) | public | MKT-004, MKT-010 |
| `SHR-004` | `/u/{handle}` | Profile landing (signed-out) | public | ID-002, SOC-004 |
| `SHR-005` | `/invite/{token}` | Staff invite acceptance | public → auth | BIZ-001 |
| `SHR-006` | `/r/{shortCode}` | Share-link resolver | public | SOC-002 |

`SHR-002/003/004` render a **limited public view** and then prompt sign-in. They are not the same route as the
authenticated versions: the public route has no actions, no messaging and no price negotiation entry. A signed-in
user hitting `SHR-002` is redirected to `MKT-003` preserving the same id.

### 4.10 Admin shell

| Route ID | Path | Screen | Capability | Feature owner(s) |
|---|---|---|---|---|
| `ADM-001` | `/admin` | Dashboard | `admin.view` | ADM-001, ADM-004 |
| `ADM-002` | `/admin/users` | User search and view | `user.view` | ADM-002 |
| `ADM-003` | `/admin/users/{id}` | User detail | `user.view` | ADM-002 |
| `ADM-004` | `/admin/sellers` | Verification queue | `seller.verify` | BIZ-001, CMP-005 |
| `ADM-005` | `/admin/listings` | Listing moderation | `listing.moderate` | ADM-002, CMP-007, SAF-001 |
| `ADM-006` | `/admin/cases` | Moderation cases | `case.view` | SAF-001, SAF-002 |
| `ADM-007` | `/admin/cases/{id}` | Case detail | `case.view` | SAF-002 |
| `ADM-008` | `/admin/orders` | Orders (read-only order-record view) | `order.view` | MKT-008 |
| `ADM-009` | `/admin/disputes` | Disputes | `dispute.view` | MKT-012, MKT-013 |
| `ADM-010` | `/admin/staff` | Staff, roles, grants | `staff.manage` | ADM-001, BIZ-001 |
| `ADM-011` | `/admin/audit` | Audit log | `audit.view` | ADM-003, ADM-005, OBS-002 |
| `ADM-012` | `/admin/approvals` | Sensitive-action approvals | `approval.view` | ADM-003, ADM-004, ADM-005 |
| `ADM-013` | `/admin/announcements` | Announcements | `announcement.send` | NTF-001, NTF-003 |
| `ADM-014` | `/admin/reports` | Operational reports | `report.view` | OBS-001, CMP-010 |
| `ADM-015` | `/admin/incidents` | Incident register | `incident.manage` | OBS-001, SAF-002 |
| `ADM-016` | `/admin/ai` | AI providers, models, evaluations | `ai.manage` | AI-005, CMP-006 |
| `ADM-017` | `/admin/policies` | Policy register | `policy.manage` | CMP-001, CMP-007, CMP-009 |
| `ADM-018` | `/admin/third-parties` | SDK and sub-processor inventory | `security.manage` | CMP-008, OBS-002 |
| `ADM-019` | `/admin/kyc` | KYC review | `kyc.review` (GATED) | CMP-005 |

---

## 5. Screen tree

```
App shell
├── Home tab (HOME-001)
│   ├── Post detail (HOME-002)
│   │   └── Comments (HOME-003)
│   ├── Saved (HOME-005)
│   ├── Groups (HOME-006, LATER)
│   │   └── Group feed (HOME-007, LATER)
│   └── Profile (ME-002) ──────────────┐
├── Discover tab (DISC-001)            │
│   ├── Search overlay (DISC-002)      │
│   │   └── Results (DISC-003)         │
│   ├── Trends (DISC-004)              │
│   ├── People (DISC-005)              │
│   ├── Video (DISC-006)               │
│   ├── Creators (DISC-007)            │
│   └── Marketplace (MKT-001)          │
│       ├── Category (MKT-002)         │
│       ├── Marketplace search (MKT-004)
│       ├── Product (MKT-003) ─────────┼── Comments/reviews (MKT-007)
│       │   ├── Compare (MKT-010)      │
│       │   ├── Product-context thread (MSG-010)
│       │   └── Cart (MKT-011, GATED)  │
│       ├── Shop (MKT-005) ────────────┼── Reviews (MKT-006)
│       ├── Wishlist (MKT-008)         │
│       │   └── Collection (MKT-009)   │
│       └── Seller Centre (BUS-001)    │
│           ├── Listings (BUS-002) ────┼── Listing detail (BUS-003)
│           ├── Inventory (BUS-004)    │
│           ├── Orders (BUS-005, GATED)│
│           ├── Messages (BUS-007) ────┼── Conversation (MSG-002)
│           ├── Reviews (BUS-008)      │
│           ├── Settings (BUS-011)     │
│           └── Verification (BUS-012) │
├── Create sheet (CRT-001)             │
│   ├── Post composer (CRT-002)        │
│   │   └── Camera/gallery (CRT-003) ──┼── Edit (CRT-004)
│   ├── Drafts (CRT-005)               │
│   ├── Listing flow (CRT-006) ────────┼── Edit listing (CRT-007)
│   │                                  │   └── Inventory (CRT-008)
│   └── Shop creation (CRT-009)        │
│       └── Verification (CRT-010)     │
├── Messages tab (MSG-001)             │
│   ├── Conversation (MSG-002) ────────┼── Details (MSG-003)
│   │   └── Shared media (MSG-004)     │
│   ├── Requests (MSG-005, LATER)      │
│   ├── New message (MSG-006)          │
│   ├── Group (MSG-007) ───────────────┼── Group details (MSG-008)
│   └── Search (MSG-009)               │
└── Me tab (ME-001)                    │
    ├── Public profile (ME-002) ◄──────┘
    │   ├── Followers (ME-004)
    │   └── Following (ME-005)
    ├── Edit profile (ME-003)
    ├── Businesses (ME-006)
    │   └── Staff (ME-007)
    ├── Wallet route family (ME-009..014, GATED — not in active R1 navigation)
    │   ├── Wallet home (ME-009, hidden)
    │   ├── Ledger (ME-010, hidden) ── Receipt (ME-011, hidden)
    │   ├── Fund (ME-012, hidden)
    │   ├── Withdraw (ME-013, hidden)
    │   └── Transfer (ME-014, hidden)
    ├── AI history (ME-015) ── Conversation (ME-016)
    ├── Orders (MKT-014) ── Order detail (MKT-015)
    │                        └── Dispute (MKT-016, GATED)
    ├── Reports (ME-027) ── Appeal (ME-028)
    ├── KYC (ME-029, GATED)
    ├── Support (ME-026)
    └── Settings (ME-017)
        ├── Account (ME-018)
        ├── Privacy (ME-019) ── Data (ME-020)
        ├── Notifications (ME-021)
        ├── Language (ME-022)
        ├── Security (ME-023)
        ├── AI (ME-024)
        └── Accessibility (ME-025)
```

**Canonical destinations — exactly one route each.** This is the invariant that prevents duplicate screens:

| Concept | Canonical route | May be reached from |
|---|---|---|
| Product | `MKT-003` `/p/{productId}` | Home card, Discover, marketplace, shop, search, message context, notification, shared link (`SHR-002` redirects) |
| Shop | `MKT-005` `/s/{shopId}` | Product detail, Discover, search, message, notification, shared link (`SHR-003`) |
| User profile | `ME-002` `/u/{handle}` | Feed avatar/name, comments, search, followers, message header, notification, shared link (`SHR-004`) |
| Conversation | `MSG-002` / `MSG-007` | Inbox, profile, product, seller centre, notification, push |
| Seller Centre | `BUS-001` | Marketplace header, Me hub (`ME-030` redirects) |
| Policy text | `AUTH-009` | Every policy link in the product |
| Wallet (planned, GATED; no R1 entry) | `ME-009` | No R1 entry point; direct route is blocked |

No route in the registry renders a second version of any concept in that table. Where two routes exist
(`MKT-003` vs `SHR-002`), one is the authenticated canonical route and the other is a limited public landing
that redirects — they are not parallel destinations.

---

## 6. Transition matrix

Transition types, and what they mean for the back stack:

| Type | Stack effect | Animation | Used for |
|---|---|---|---|
| **Push** | Adds a route | Horizontal slide (platform-native) | Descending into detail |
| **Replace** | Swaps the top route | Fade | Sign-in success, redirect targets, identity switch |
| **Reset** | Clears the stack to a root | Fade | Sign-out, account deletion, forced update |
| **Present (sheet)** | Overlay, no stack entry | Vertical slide | Create, filters, report, share |
| **Present (full)** | Overlay, no stack entry | Vertical slide / fade | Media viewer, story viewer |
| **Modal auth** | Pushes into the auth shell | Vertical | Session expiry on a protected action |

| From | Action | To | Type |
|---|---|---|---|
| `AUTH-001` | Create account | `AUTH-002` | Push |
| `AUTH-002` | Submit | `AUTH-004` | Push |
| `AUTH-004` | Verified, new user | `AUTH-007` | Replace |
| `AUTH-004` | Verified, existing user | `HOME-001` | Reset |
| `AUTH-007` | Continue | `AUTH-008` | Push |
| `AUTH-008` | Finish | `HOME-001` | Reset |
| `AUTH-003` | Signed in | `HOME-001` | Reset |
| `AUTH-005` | Token verified | `AUTH-006` | Replace |
| `AUTH-006` | Reset complete | `AUTH-003` | Reset |
| `AUTH-010` | Accepted | Previous route | Replace (back) |
| Any protected | Session expired | `AUTH-003` (modal) | Modal |
| `AUTH-003` | Re-authenticated | Original route | Replace (dismiss modal) |
| `HOME-001` | Tap post | `HOME-002` | Push |
| `HOME-002` | Tap comment | `HOME-003` | Push |
| `HOME-001` | Tap product card | `MKT-003` | Push |
| `MKT-003` | Tap shop | `MKT-005` | Push |
| `MKT-005` | Tap product | `MKT-003` | Push |
| `MKT-003` | Contact seller | `MSG-010` | Push |
| `MKT-003` | Add to cart (gated) | `MKT-011` | Push |
| `MKT-011` | Checkout | `MKT-012` | Push |
| `MKT-012` | Paid | `MKT-013` | Replace (no back into checkout) |
| `MKT-013` | Continue | `MKT-014` | Reset (tab switch) |
| `BUS-001` | Listing | `BUS-003` | Push |
| `BUS-001` | Edit listing | `CRT-007` | Push |
| `CRT-001` | Post | `CRT-002` | Push |
| `CRT-002` | Published | Dismiss sheet → previous tab | Present dismiss |
| `CRT-002` | Save draft | `CRT-005` | Replace |
| `MSG-001` | Tap conversation | `MSG-002` | Push |
| `MSG-002` | Tap product context | `MKT-003` | Push |
| `ME-001` | Wallet entry (not shown in R1) | `ME-009` | Blocked; no active navigation entry |
| `ME-009` | Tap fund (gated) | `ME-012` | Push (or explanatory state) |
| `ME-008` | Switched to business | Same route, business identity | Replace (identity change) |
| `ME-018` | Sign out | `AUTH-001` | Reset |
| `ME-020` | Account deleted | `AUTH-001` | Reset |

**`MKT-013` uses Reset, not Push.** After payment the checkout stack is discarded: Back must not re-enter a
completed checkout. This is a correctness rule, not a nicety — a Back that returns to a payment screen invites a
duplicate charge attempt.

---

## 7. Back behaviour

Back is the most-used navigation control in the app and the one most often left unspecified. These rules are
binding.

| Situation | Back behaviour |
|---|---|
| Stack depth > 1 in a tab | Pop one route |
| Stack depth = 1 in a non-root tab | **Return to the previously selected tab**, not to Home |
| At a tab root | Exit the app **only** from the Home tab root; from another tab root, select Home first |
| Overlay open (sheet, dialog, viewer) | Dismiss the overlay only; no route change |
| Create sheet open | Dismiss the sheet; return to the previous tab |
| Unsaved composer | Confirm-discard sheet, then act |
| Unsaved listing edit | Confirm-discard sheet with an explicit "keep editing" |
| Mid-upload | Continue in background; Back is allowed and the upload resumes (§P1-002-B) |
| Modal auth | Cancel returns to the original route with the original state intact |
| After `Replace` | Back goes to the replaced route's parent, never to the replaced route |
| After `Reset` | Back exits from the new root |

### 7.1 Predictive back and gestures

- Android predictive back is **supported** and must show the destination correctly. A route that cannot
  preview its destination must declare so, and the system falls back to a non-predictive animation.
- The iOS edge-swipe gesture pops one route. It must **not** be disabled globally; where a screen needs to
  intercept it (a composer with unsaved media), it presents the discard confirmation instead of silently
  discarding.
- A horizontal swipe on a **tab root** switches tabs where the platform convention supports it. A swipe inside
  a detail route pops; it never switches tabs.
- Back during a destructive in-flight operation (deleting a post, cancelling an order) is blocked with a
  progress indicator until the operation resolves or fails. The user is never left uncertain whether it
  happened.

### 7.2 Back and the notification stack

A route opened from a notification is pushed onto the **Home** stack with its parent chain collapsed to the
target plus its immediate parent. Back from a notification-opened product returns to Home, not to a
reconstructed Discover → Marketplace → Category → Product chain. The chain reconstruction problem is solved by
**not** reconstructing it: the notification is a fresh entry, and Home is where the user lands.

---

## 8. State restoration

Restoration is bounded and explicit. FYNX does not attempt to restore an arbitrary session.

### 8.1 What is restored

| State | Restored after backgrounding | Restored after termination |
|---|---|---|
| Selected tab | Yes | Yes (last tab root only) |
| Per-tab stack (depth and routes) | Yes | **No** — tabs reopen at root |
| Scroll offset per route | Yes | No |
| Feed/cursor position | Yes | No (feed re-fetches, cached first page shown if fresh) |
| Draft composer content | Yes (local) | **Yes** (CRT-003 persistence, mandatory) |
| Draft listing | Yes | **Yes** (server-side draft, mandatory) |
| Unsent message text | Yes | Yes (local draft per conversation) |
| Search query and filters | Yes | No |
| Marketplace filter state | Yes | No |
| Conversation scroll position | Yes | No (opens at last-read boundary) |
| Video playback position | Yes | No |
| Wallet/ledger state | Never cached — always server | Never cached |
| Cart contents | Yes | **Yes** (server-side, mandatory once enabled) |

**Two rules carry disproportionate weight.**

1. **Draft content survives termination.** A user who writes three paragraphs and loses them to an OS memory
   reclaim does not come back. Draft persistence is a mandatory behaviour with a test, not a convenience.
2. **Financial state is never restored from a cache.** A balance, a ledger entry or an order status shown from
   local cache is a lie waiting to be told. These routes render a loading state and fetch.

### 8.2 Restoration of a deep link after auth

A deep link to a protected route while signed out is **held, not dropped**:

1. The route is stored as a pending target (in memory, plus a bounded local record for the auth round-trip).
2. The user completes authentication.
3. The pending target is resolved: if still authorized, it opens; if not, the user sees the reason (§9.3).
4. A pending target expires after a bounded period and is discarded — a deep link must not resurface hours later.

---

## 9. Deep links

### 9.1 Format

Two forms, both resolving to the same route:

- **Universal/App Link:** `https://{host}/p/{productId}` — host is configuration, not a product decision. This
  document uses `{host}` deliberately; the domain is a Project Owner decision recorded in P1-001's open-decision
  register.
- **Custom scheme:** `fynx://p/{productId}` — used only where universal links are unavailable or for internal
  navigation.

Rules:

- Path shapes in §4 **are** the deep-link shapes. There is no parallel "deep link API" with different paths —
  that is how link rot starts.
- Query parameters are limited to filters and scroll anchors, and are validated against an allow-list. An
  unknown parameter is ignored, not echoed.
- A deep link never carries an authorization token, a credential or personal data in the query string.
- Short links (`SHR-006`) resolve server-side to a canonical path and then behave identically.

### 9.2 Authorization per link

| Link class | Signed out | Signed in, unauthorized | Behaviour |
|---|---|---|---|
| Public content (`SHR-002/003/004`) | Limited view + sign-in prompt | Redirect to canonical authenticated route | Preserve id |
| Feed/profile (auth) | Hold + auth | Open | — |
| Conversation (`MSG-002/007`) | Hold + auth | **Not authorized → 404-style not-found**, never "access denied" | A non-participant must not learn the conversation exists |
| Private profile | Hold + auth | Not-found or restricted view per privacy setting | Never leak existence of a private account's content |
| Deleted content | Not-found with a path back | Same | §9.3 |
| Blocked relationship | Not-found | Not-found | Never reveal that a block exists |
| Gated financial route | Hold + auth | Explanatory state | Never a raw error |
| Admin route | Sign-in (admin shell) | Denied, audited | Admin auth is separate |

**The distinction between "not found" and "access denied" is a security control.** For private content,
conversations and blocked relationships, the answer is always indistinguishable from "does not exist". Saying
"you don't have permission" confirms that something is there.

### 9.3 Target states

| Target state | Behaviour |
|---|---|
| **Loading** | Skeleton matching the final layout; never a spinner over a blank screen |
| **Deleted** | Not-found screen: "This content is no longer available" + a working path (Home, or the shop if the shop exists) |
| **Private** | Not-found, or a restricted preview if the owner allows it |
| **Unauthorized** | Not-found for private/relationship-gated content; explicit denial only where existence is already public |
| **Stale** (id exists, content changed) | Render current content, no error. A product whose price changed shows the new price |
| **Moved** | Server returns a canonical redirect; client follows and replaces the route |
| **Gated** | Explanatory state naming what is unavailable and why, with no disabled-looking control that implies it might work |
| **Expired share** | Not-found with an explanation that the link expired |

### 9.4 Notification routing

| Notification type | Deep link | Notes |
|---|---|---|
| Like / reaction / comment | `HOME-002` (or `HOME-003` focused) | Collapses duplicates per NTF-003 |
| New follower | `ME-002` | — |
| New message | `MSG-002` / `MSG-007` | Opens at last-read boundary |
| Message request | `MSG-005` (LATER) | — |
| Product inquiry | `MSG-010` | Carries product context |
| Order update | `MKT-015` (buyer) / `BUS-006` (seller) | Role determines target |
| Payment/receipt | `ME-011` | — |
| Seller verification outcome | `BUS-012` | — |
| Listing rejected | `BUS-003` | With reason |
| Moderation enforcement | `ME-028` (appeal) | Reason shown in-app, not in the push payload |
| Security (new device, password change) | `ME-023` | **Not mutable** (NTF-002) |
| Policy change | `AUTH-009` | — |
| Announcement | `GLO-001` or a specific route | Server-supplied, allow-listed |

**Push payloads carry no sensitive content.** A push notification appears on a lock screen in front of anyone.
Enforcement reasons, message text, order values and personal data stay in the app; the push says that something
happened and the app says what.

---

## 10. Edge cases

### 10.1 Identity switch mid-flow

A user switches from personal to business identity (`ME-008`) while a flow is open. Rules:

- Routes that require the previous identity are **re-evaluated** on switch; a route that is no longer authorized
  is closed and the user is returned to a safe root with an explanation.
- An in-flight mutation tied to the previous identity is **not** silently re-targeted. It either completes under
  the original identity (if already submitted) or is cancelled with a clear message.
- Seller Centre (`BUS-*`) requires the business identity. Switching to personal while inside Seller Centre
  returns the user to `MKT-001`.

### 10.2 Blocked or restricted mid-session

If a relationship changes while a route is open (the other party blocks, or a restriction is applied), the open
route must resolve on its next interaction: content that is no longer visible is replaced with the not-found
state rather than remaining interactable.

### 10.3 Canonical route parents

`MKT-003`, `MKT-005` and `ME-002` can be reached from many places. Their **parent for Back purposes** is the
route that pushed them, not a fixed parent. This is the one place where a route has no static parent, and it is
deliberate: Back should return where the user came from. When pushed from a notification or deep link with no
prior route, the parent is `HOME-001` (§7.2).

### 10.4 Gate-closed routes

Every GATED route (`MKT-011..013`, `MKT-016`, `ME-009..014`, `ME-029`, `BUS-005/006`, `ADM-019`, and the LATER
`BUS-009/010/013`, `HOME-004/006/007`, `MSG-005`, `DISC-006` when disabled) must:

- Resolve to an **explanatory state** if the capability flag is off, not a broken screen and not a blank one. Wallet routes ME-009..014 are the stricter DEC-046 exception: hide every R1 entry point; direct links return a generic unavailable response, not a Wallet-specific screen or zero-balance placeholder.
- **Not render a disabled-looking control** that implies the feature exists but is temporarily unavailable. The
  honest presentation is "not available yet", with the reason where a user is entitled to it.
- Be reachable only when the server capability flag permits it. The client flag is advisory; the server is
  authoritative (P1-002-C §8, CMP-005).

### 10.5 Duplicate prevention

- A push of a route already on top is a **no-op**, not a second copy. Tapping the same product twice from a
  double-tap must not create two product routes.
- Opening a conversation from a notification when that conversation is already open **replaces** the top route
  rather than stacking.
- A share-sheet return to the originating route does not push anything.

---

## 11. Route acceptance tests

Each test is a Phase 2 acceptance item and a P1-007 trace target. `NOT RUN` is the current status of every one —
this is a blueprint, not an implementation.

### 11.1 Registry integrity

| ID | Test | Pass condition |
|---|---|---|
| `RT-001` | Every route in §4 is reachable by navigation from its parent | No orphan routes |
| `RT-002` | Every concept in the canonical-destination table has exactly one authenticated route | No duplicates |
| `RT-003` | No route ID is reused or repurposed | Registry diff check |
| `RT-004` | Every route declares auth, role and failure behaviour | Registry completeness check |
| `RT-005` | Every path in §4 resolves as a deep link to the same route | Path/deep-link parity |
| `RT-006` | No deep-link path carries a token, credential or personal data | Link audit |

### 11.2 Back and stack

| ID | Test | Pass condition |
|---|---|---|
| `RT-010` | Back from a detail route pops one route | Destination matches parent |
| `RT-011` | Back at a non-root tab root returns to the previously selected tab | Tab switches, no exit |
| `RT-012` | Back at the Home root exits the app | Exits |
| `RT-013` | Switching tabs preserves each tab's stack and scroll | State preserved |
| `RT-014` | Re-tapping the selected tab pops to root; re-tapping at root scrolls to top | Correct both times |
| `RT-015` | Back dismisses an overlay without changing the route | Route unchanged |
| `RT-016` | Back in a composer with unsaved content shows discard confirmation | Confirmation shown |
| `RT-017` | Back after `MKT-013` confirmation does not re-enter checkout | Cannot reach `MKT-012` by Back |
| `RT-018` | Predictive back previews the correct destination | Preview matches |
| `RT-019` | iOS edge-swipe pops one route; intercepted only where specified | No global disable |
| `RT-020` | Stack depth never exceeds the declared limit in any specified flow | Depth audit |

### 11.3 Deep links and authorization

| ID | Test | Pass condition |
|---|---|---|
| `RT-030` | Signed-out deep link holds the target through authentication | Target opens after sign-in |
| `RT-031` | Deep link to a deleted target shows not-found with a working path | No dead end |
| `RT-032` | Deep link to a private profile does not reveal its existence | Not-found response |
| `RT-033` | Deep link to a conversation by a non-participant returns not-found | Not "access denied" |
| `RT-034` | Deep link to content from a blocked relationship returns not-found | Block not disclosed |
| `RT-035` | Deep link to a gated route shows an explanatory state | No raw error, no fake control |
| `RT-036` | Pending deep link expires after the bounded period | Does not resurface |
| `RT-037` | A stale target renders current content without error | No stale-price display |
| `RT-038` | Notification deep links route to the correct target per role | Buyer/seller targets differ correctly |
| `RT-039` | Push payloads contain no message text, enforcement reason, order value or personal data | Payload audit |

### 11.4 Restoration

| ID | Test | Pass condition |
|---|---|---|
| `RT-050` | Composer draft survives process termination | Content restored exactly |
| `RT-051` | Listing draft survives process termination | Server draft restored |
| `RT-052` | Financial routes never render from cache after relaunch | Loading state, then server data |
| `RT-053` | After termination, tabs reopen at root (not at a deep stack) | Bounded restoration |
| `RT-054` | Conversation opens at the last-read boundary, not at the top | Correct boundary |
| `RT-055` | Marketplace filters survive backgrounding and reset on termination | As specified |

### 11.5 Identity and gates

| ID | Test | Pass condition |
|---|---|---|
| `RT-060` | Switching to personal identity inside Seller Centre returns to Marketplace | No unauthorized route |
| `RT-061` | An in-flight mutation is not re-targeted by an identity switch | Original identity or cancelled |
| `RT-062` | With all gates closed, every gated route shows an explanatory state | No enabled-looking control |
| `RT-063` | A route requiring the seller role sends a non-seller to shop creation | Not an error screen |
| `RT-064` | Double-tap on the same link does not stack duplicate routes | Single route |
| `RT-065` | Home feed selector switches between `For You` and `Following` and restores the selected mode after post navigation | Correct post source, visible selected state, no extra tab/screen |

### 11.6 Retired routes

| Retired ID | Was | Replaced by | Reason |
|---|---|---|---|
| — | — | — | No route has been retired; this table exists so that retirement is recorded rather than forgotten. |

---

## 12. Corrections owed to canonical documents

1. **`docs/FYNX_NAVIGATION_AND_SCREEN_MAP.md`** states "Status: proposed; main navigation is not locked" and
   presents five-tab and six-tab candidates. The five-tab decision is settled and this contract implements it.
   The nav map's status line is stale. This is recorded as governance gap **G-05** in `docs/phase1/README.md`
   and is **not** silently edited here, because that document is a canonical file whose ownership is not this
   task's. The Project Lead should either mark it superseded-by-P1-003 or update its status line.
2. The nav map's screen tree lists `Wallet` and `AI history` under Me and `Seller Centre` under Marketplace. Wallet is preserved only as a planned, GATED route family and is not in active R1 navigation under DEC-046. Its listing of a `requests` route and group messaging matches MSG-003/MSG-002, which
   P1-002 records as LATER for requests. No contradiction; the route exists and is gated by disposition.
3. The nav map proposes `compare` inside Marketplace — preserved as `MKT-010`.

No other canonical document is contradicted by this contract. Where P1-002 recorded a feature as LATER or GATED,
the corresponding route is recorded for traceability but resolves to a gate-closed state while its disposition
holds. Wallet routes are hidden from R1 navigation. A route existing is not a claim that its feature is available.

---

## 13. Open questions for the Project Lead

| ID | Question | Recommendation | Owner |
|---|---|---|---|
| `OD-34` | Universal-link host and custom scheme name | Confirm `fynx` scheme and the production host before Phase 2 link testing | Project Owner |
| `OD-35` | Whether tab swipe gestures between tabs are enabled on Android | Recommend enabled on roots only, matching platform convention | Project Lead |
| `OD-36` | Whether `DISC-006` video feed is a Discover sub-route or an overlay player | Recommend sub-route (shareable, restorable) | Project Lead |
| `OD-37` | Whether message requests (`MSG-005`) open at R1 or R2 | P1-002 records LATER; if R1 is required, `MSG-005` must be un-gated and SAF-003 strengthened | Project Owner |

---

## 14. Status summary

| Deliverable | Status |
|---|---|
| Canonical route registry (§4) | DONE — 143 routes across 11 prefixes (machine-counted from §4) |
| Screen tree (§5) | DONE |
| Canonical-destination invariant (§5) | DONE |
| Transition matrix (§6) | DONE |
| Back behaviour (§7) | DONE |
| State restoration (§8) | DONE |
| Deep-link contract and authorization (§9) | DONE |
| Edge cases (§10) | DONE |
| Route acceptance tests (§11) | DONE — 38 tests specified, **NOT RUN** (no implementation exists) |
| Nav-map correction (§12) | RECORDED as G-05, not edited |
| Implementation | **IN PROGRESS in Phase 2 under DEC-044** — see P2-002 evidence; full RT-case acceptance remains individually traceable and must not be inferred from previews |

**Honest statement of what this is.** This document is the Phase 1 navigation contract. Phase 2 implementation is now authorized and a mobile shell exists, but navigation source, a browser preview or a successful build does not prove every route contract. The 38 RT cases remain NOT RUN in this route-registry baseline; Phase 2 must link each later executed case to its stable RT ID, exact source SHA, test run and evidence before changing its status. Use `docs/phase2/FYNX_PHASE0_PHASE1_CARRY_FORWARD_MATRIX.md` for the current carry-forward boundary.

---

## Appendix A — Navigation decision record (canonical plan P1-003 deliverable 3)

Required by `docs/research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md` P1-003,
which asks for a navigation decision record with evidence and the approved choice. This appendix
supplies it; the route registry above remains the canonical mechanics.

| ID | Decision | Choice | Evidence | Status |
|---|---|---|---|---|
| NDR-01 | Tab count and labels | Home \| Discover \| Create \| Messages \| Me | Project Owner decision (DEC), restated in the plan §7 and §11; not reopened | **APPROVED** |
| NDR-02 | Marketplace placement | First-class destination inside Discover, plus contextual entry from Home cards, product tags, shop/business profiles and notifications | Plan §11 baseline table; Master Specification | **APPROVED** |
| NDR-03 | Seller Centre placement | Inside Marketplace, never a bottom tab | Plan §11; Master Specification | **APPROVED** |
| NDR-04 | Create surface | A tab that opens a creation chooser (Post / Status / Listing), not a single forced editor | Plan §11 Create-flow consolidation note; `OD-42` records the residual choice | **APPROVED (chooser)**, sub-choice open |
| NDR-05 | Route ID scheme | Domain-prefixed stable IDs (`HOM-01`, `MKT-04`, `MSG-02`, `ADM-02` …) that never encode position or version | Registry §1; satisfies plan §10 change control (IDs survive layout change) | **APPROVED** |
| NDR-06 | Back behaviour | Android system/predictive back and iOS edge gesture both pop the navigation stack; modal sheets close before the stack pops | Registry back matrix; avoids the "back closes the app" failure | **APPROVED** |
| NDR-07 | Tab reselect | Reselecting the active tab returns that tab's stack to its root **and** restores the root's scroll position; a second reselect scrolls to top | Registry §4 | **APPROVED** |
| NDR-08 | Deep-link authorisation | Every deep link resolves through the same authorisation path as in-app navigation; private, deleted, unauthorised and stale targets render a defined state instead of a blank screen | Registry §6 | **APPROVED** |
| NDR-09 | AI and search entry points | Global overlays, not destinations, so they do not duplicate routes | Registry §7 | **APPROVED** |
| NDR-10 | Admin surface | `ADM-02` is a separate authorised surface, not a tab; unreachable for non-owner/staff roles | Registry §8; `ADM-004`, `ADM-005` | **APPROVED** |

## Appendix B — Compact-width ergonomics

The plan's acceptance requires navigation to stay usable at compact widths. Rules:

- 320–359 dp: tab labels hidden, icons retained with accessibility labels; two-line titles truncate to one line with ellipsis.
- 360–599 dp: five tabs with labels; minimum touch target 48×48 dp with 8 dp separation.
- ≥ 600 dp: navigation rail replaces the bottom bar; content max-width constrained so lists do not stretch.
- Long translations (Hausa, Igbo, Yoruba) must be tested at 1.3× text scale; a tab label that wraps is a defect, not a compromise.

**Verification status:** a 59-screen browser preview and configured journey assertions have later CI evidence recorded in P1-004-H. This is browser-preview evidence only, not compact-width native navigation acceptance. The 320–359dp, 360–599dp and ≥600dp layouts, system/predictive/gesture back, state restoration, native text scaling and Hausa/Igbo/Yoruba label behavior remain NOT RUN; P2-002 owns native verification.

## Appendix C — Route-level acceptance cases

38 route-level UI/E2E acceptance cases (`RT-01`…`RT-38`, E2E) are enumerated in
`P1-007-B-TEST-BLUEPRINT.md` §4 and cross-referenced in `P1-007-A-TRACEABILITY-MATRIX.md`.
All are **specified, not executed**.


## Phase 2 GLO-001 overlay implementation note — 2026-12-12

Draft PR #55 implements the initial notification centre as a transient overlay opened from Home and Me. No route ID or path was added; the five-tab structure and the rule “Overlays are not routes” remain intact. This is a first UI/API integration slice only. It does not pass the 38 route-acceptance cases or the NTF-003 notification deep-link acceptance set. Exact-head CI is pending; complete route authorization, auth-interrupted continuation, deleted/unauthorized/gated target outcomes, cold/warm push taps and physical native/back behavior remain NOT RUN / PARTIAL. See `docs/phase2/P2-007_SHARED_PLATFORM_SERVICES_EVIDENCE.md`.


## ME-021 notification preferences implementation note — 2026-12-12

Draft PR adds the existing ME-021 path `/me/settings/notifications` as a Me subroute. It is not a new tab. The route can be opened from Me settings; GLO-001 also provides an in-context preferences panel so the user can return to the notification centre without losing its state. Exact-head CI is pending. This does not close the full route-acceptance suite or the offline, quiet-hours enforcement, FCM/device-token, OS permission and accessibility gates.
