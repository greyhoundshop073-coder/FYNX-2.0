# FYNX 2.0 — P1-004-B Screen Specifications

**Task:** FYNX-P1-004 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE — awaiting Project Lead review
**Completeness:** all 59 screens carry the eleven fields, inline or through the normative
`P1-004-D-SCREEN-COMPLETION-ADDENDUM.md` (measured: 13 screens fully inline before the addendum).
**Companion:** `P1-004-A-DESIGN-SYSTEM.md` (tokens, components, states, motion, accessibility), `P1-004-D-SCREEN-COMPLETION-ADDENDUM.md` (per-screen role, actions, data source, a11y, Back)
**Route source of truth:** `P1-003-ROUTE-REGISTRY.md` (143 routes)

---

## 0. How to read this document

Every screen below is specified with the same eleven fields so that two engineers building two screens produce
one product. Where a field is not stated inline, the value is supplied by the normative addendum
`P1-004-D-SCREEN-COMPLETION-ADDENDUM.md`; the two documents together, not this file alone, are the screen
contract. On any conflict the inline text here wins and the addendum is corrected:

**S-ID · purpose · role/auth · route · header ownership · section order · data source · actions ·
regions (fixed/sticky/scroll) · states · layout/keyboard/a11y/Back · acceptance**

Two conventions matter more than the rest:

1. **Section order is normative.** Where a list appears below, that is the vertical order, top to bottom. A
   screen that reorders it has changed the specification, not interpreted it.
2. **States are mandatory.** "Empty, loading, error, offline" is not a note for later; a screen shipped
   without them is incomplete. Where a state is genuinely not applicable, this document says so and why.

No screen in this document has been implemented, rendered, or tested on a device. **Every acceptance line is
unverified.** Physical verification is P1-007 work.

---

## 1. Screen index

| S-ID | Screen | Route | Role | Release |
|---|---|---|---|---|
| S-01 | Splash and session restore | `AUTH-SPLASH` | any | R1 |
| S-02 | Welcome / onboarding carousel | `AUTH-WELCOME` | unauthenticated | R1 |
| S-03 | Sign up (email or phone) | `AUTH-SIGNUP` | unauthenticated | R1 |
| S-04 | Verify code | `AUTH-VERIFY` | unauthenticated | R1 |
| S-05 | Sign in | `AUTH-LOGIN` | unauthenticated | R1 |
| S-06 | Password recovery | `AUTH-RECOVER` | unauthenticated | R1 |
| S-07 | Profile setup (name, handle, photo) | `AUTH-PROFILE-SETUP` | new account | R1 |
| S-08 | Home feed | `HOME-FEED` | member | R1 |
| S-09 | Home search entry / suggestions | `HOME-SEARCH-ENTRY` | member | R1 |
| S-10 | Discover hub | `DISC-HUB` | member | R1 |
| S-11 | Discover — people and creators | `DISC-PEOPLE` | member | R1 |
| S-12 | Discover — trends | `DISC-TRENDS` | member | R1 |
| S-13 | Marketplace home | `MKT-HOME` | member | R1 |
| S-14 | Marketplace category browse | `MKT-CATEGORY` | member | R1 |
| S-15 | Marketplace search results | `MKT-SEARCH` | member | R1 |
| S-16 | Product detail | `MKT-PRODUCT` | member | R1 |
| S-17 | Shop storefront | `MKT-SHOP` | member | R1 |
| S-18 | Seller Centre overview | `MKT-SELLER-CENTRE` | seller | R1 |
| S-19 | Seller listings | `MKT-SELLER-LISTINGS` | seller | R1 |
| S-20 | Listing editor | `MKT-SELLER-LISTING-EDIT` | seller | R1 |
| S-21 | Seller orders | `MKT-SELLER-ORDERS` | seller | R1 (gated) |
| S-22 | Seller onboarding and verification | `MKT-SELLER-ONBOARD` | seller | R1 |
| S-23 | Saved items / wishlist | `MKT-SAVED` | member | R1 |
| S-24 | Cart | `MKT-CART` | member | **GATED** |
| S-25 | Checkout | `MKT-CHECKOUT` | member | **GATED** |
| S-26 | Order detail and tracking | `MKT-ORDER` | buyer | **GATED** |
| S-27 | Create — capture and compose | `CRT-COMPOSE` | member | R1 |
| S-28 | Create — edit and publish | `CRT-PUBLISH` | member | R1 |
| S-29 | Drafts | `CRT-DRAFTS` | member | R1 |
| S-30 | Post detail | `HOME-POST` | member | R1 |
| S-31 | Comments sheet | `HOME-POST-COMMENTS` | member | R1 |
| S-32 | Short video feed | `DISC-VIDEO` | member | R1 |
| S-33 | Messages — conversation list | `MSG-LIST` | member | R1 |
| S-34 | Conversation | `MSG-THREAD` | member | R1 |
| S-35 | Message requests | `MSG-REQUESTS` | member | R2 |
| S-36 | New message — recipient picker | `MSG-NEW` | member | R1 |
| S-37 | Me — profile hub | `ME-HUB` | member | R1 |
| S-38 | Own profile | `ME-PROFILE` | member | R1 |
| S-39 | Edit profile | `ME-EDIT` | member | R1 |
| S-40 | Settings | `ME-SETTINGS` | member | R1 |
| S-41 | Privacy settings | `ME-PRIVACY` | member | R1 |
| S-42 | Notification settings | `ME-NOTIFICATIONS` | member | R1 |
| S-43 | Account security | `ME-SECURITY` | member | R1 |
| S-44 | Blocked accounts | `ME-BLOCKED` | member | R1 |
| S-45 | Appearance | `ME-SETTINGS-APPEARANCE` | member | R2 (OD-39) |
| S-46 | Language | `ME-LANGUAGE` | member | R1 |
| S-47 | Notifications centre | `NTF-CENTRE` | member | R1 |
| S-48 | AI Assistant | `AI-ASSISTANT` | member | R1 |
| S-49 | Wallet | `WAL-HOME` | member | **GATED (hidden in R1)** |
| S-50 | Wallet activity / receipts | `WAL-ACTIVITY` | member | **GATED (hidden in R1)** |
| S-51 | Business profile | `BUS-PROFILE` | member | R1 |
| S-52 | Identity and role switch | `ME-IDENTITIES` | member | R1 |
| S-53 | Report flow | `SAF-REPORT` | member | R1 |
| S-54 | Moderation queue | `ADM-MODERATION` | moderator | R1 |
| S-55 | Admin — user detail | `ADM-USER` | admin | R1 |
| S-56 | Admin — audit log | `ADM-AUDIT` | admin | R1 |
| S-57 | Legal and policy reader | `GLO-LEGAL` | any | R1 |
| S-58 | Delete account | `ME-DELETE` | member | R1 |
| S-59 | Generic error / not found / offline shell | `GLO-ERROR` | any | R1 |

---

## 2. Global shell rules

These apply to every screen and are not repeated below.

**GS-01 Header.** Owned by the screen, not by the shell, so a screen can opt out. Two variants only:
`title-only` (56dp) and `title+segmented` (96dp). A screen with a back affordance shows a 48dp back target on
the inline-start edge. Screens reached as tabs have no back affordance.

**GS-02 Safe area.** Content respects top and bottom insets. Scrollable content extends *under* the tab bar
with a matching bottom content inset so nothing is permanently hidden behind it.

**GS-03 Keyboard.** The focused field scrolls into the visible viewport with 16dp clearance. The composer sits
above the keyboard, not behind it. Dismissal by drag preserves the draft.

**GS-04 Offline.** A persistent `banner` at the top of the content column: "You're offline. Some content may be
out of date." Cached content stays readable. Mutations queue only where P1-002 says the feature supports a
queue; elsewhere the action is disabled with an explanation rather than failing silently.

**GS-05 Loading.** Skeletons matching final layout, appearing after 300ms. A screen never shows a spinner in
the middle of an otherwise empty page if the layout is predictable.

**GS-06 Error.** Inline `banner` with a retry action for recoverable failures; full-screen error state only
when there is nothing to display. Errors never discard entered form data.

**GS-07 Gated.** Any screen behind a disabled capability renders the `gate-notice` component (§6.15 of
P1-004-A) in place of the unavailable control, with the real alternative offered.

**GS-08 Focus order.** Visual order equals reading order, top to bottom, inline-start to inline-end. The
header back affordance is first, the primary action last in the region it belongs to.

**GS-09 Tab bar.** Visible on the five root screens only (`HOME-FEED`, `DISC-HUB`, `CRT-COMPOSE` as a route,
`MSG-LIST`, `ME-HUB`). Hidden on all pushed screens, which show back instead.

**GS-10 Destructive actions** always require a dialog or a sheet with the destructive verb spelled out
("Delete post", not "OK").

---

## 3. Authentication screens

### S-01 Splash and session restore — `AUTH-SPLASH`

**Purpose.** Decide, in under 400ms of perceived time, whether the user goes to the feed, to Welcome, or to a
verification-required state — without flashing the wrong screen.

**Role/auth.** Any. No header, no tab bar.

**Section order.** Centred pearl surface → brand mark → 24dp → quiet progress indicator (only after 300ms).

**Data source.** Local session token presence; then one `GET /v1/me` validation call.

**Actions.** None. No "skip" affordance; a user must not be able to bypass a broken session by tapping.

**Regions.** Fully fixed.

**States.**
- *Loading:* brand mark only for 300ms, then a thin progress indicator.
- *Success:* routes to `HOME-FEED` (valid session), `AUTH-WELCOME` (no session), `AUTH-VERIFY`
  (unverified account), or `ME-SECURITY` (session requires re-authentication).
- *Error:* network failure with a cached identity → enter the app in offline read-only mode with the offline
  banner, because locking a user out of cached content for a network blip is a worse failure than stale data.
  Network failure with no cached identity → `GLO-ERROR` with retry.
- *Empty:* not applicable.
- *Offline:* as above.
- *Reduced motion:* no logo animation, immediate state.

**Layout.** Single centred column, max width 360dp. **Back:** exits the app.

**Acceptance.** Restore never renders the feed for an invalid session (no content flash before redirect);
the four destinations are mutually exclusive; offline with cache reaches the feed within 1s.

---

### S-02 Welcome / onboarding carousel — `AUTH-WELCOME`

**Purpose.** State the product promise — *Connect. Discover. Trade.* — and get the user into sign-up with one
decision.

**Role/auth.** Unauthenticated. No tab bar.

**Section order.** 1) Three-panel carousel (value → discovery → marketplace), 2) page dots, 3) 24dp,
4) primary "Create account", 5) 12dp, 6) secondary "I already have an account", 7) caption link to Terms and
Privacy.

**Data source.** Static copy from localisation files. No network dependency — this screen must work on a fresh
install with no connectivity.

**Actions.** Swipe carousel · dots (tappable, 48dp targets) · Create account → `AUTH-SIGNUP` · Sign in →
`AUTH-LOGIN` · policy links → `GLO-LEGAL`.

**Regions.** Carousel scrolls horizontally; footer fixed.

**States.** *Default only.* No loading, no error, no empty — a state on this screen would mean a bug. Offline
is fully functional.

**Layout.** Compact: carousel 60% height, footer 40%. Font scale 200%: carousel copy wraps, dots remain 48dp,
footer buttons grow vertically.

**A11y.** Carousel is a single `tablist` with three tabs; each panel has a heading. Auto-advance is off (a
timed carousel is a WCAG 2.2.2 violation without a pause control, and there is no reason to have one).

**Back.** Exits the app.

**Acceptance.** All three panels reachable by screen reader; no auto-advance; policy links resolve to
`GLO-LEGAL` with the correct document.

---

### S-03 Sign up — `AUTH-SIGNUP`

**Purpose.** Create an account with the minimum information, and be explicit about what verification will
require.

**Role/auth.** Unauthenticated.

**Section order.** 1) Title "Create your account", 2) identifier segmented control (Email / Phone),
3) identifier field, 4) 12dp, 5) primary "Continue", 6) divider "or", 7) secondary "Continue with Google"
(only if the provider is configured — **OD-41**), 8) caption: password requirements, 9) caption: by continuing
you accept Terms and Privacy with links.

**Data source.** `POST /v1/auth/register` (proposed). Validation is server-authoritative; the client mirrors
only format checks.

**Actions.** Toggle identifier type · submit · open policy · switch to sign in.

**Regions.** Scrolling form; sticky primary button above the keyboard.

**States.**
- *Default*, *focus*, *pressed* per component spec.
- *Validation:* field-level, on blur and on submit; the error summary is announced.
- *Loading:* button locks width, spinner inside; the field set becomes non-editable but retains values.
- *Error — identifier taken:* inline under the field with a "Sign in instead" action.
- *Error — rate limited:* banner with a countdown; the submit button is disabled until it elapses.
- *Error — network:* banner, values retained.
- *Success:* navigate to `AUTH-VERIFY` carrying the identifier and channel.
- *Offline:* submit disabled with an explanation; the form is still fillable.

**Layout.** Single column, 16dp margins, fields 48dp. **Keyboard:** email keyboard for email, phone pad with
country code for phone; "next" moves focus, "done" submits.

**A11y.** Segmented control announces selected state; error text is linked by `aria-describedby`; the
identifier field announces whether email or phone is expected.

**Back.** Returns to `AUTH-WELCOME`; entered values are discarded after a confirmation if the form is dirty.

**Acceptance.** Server-side validation errors surface at the correct field; no client-only rule blocks a
valid identifier; a taken identifier offers sign-in without losing the entered value.

---

### S-04 Verify code — `AUTH-VERIFY`

**Purpose.** Prove control of the identifier without a dead end when the code does not arrive.

**Section order.** 1) Title "Enter the 6-digit code", 2) caption with the masked destination and an "edit"
affordance, 3) six-cell code input, 4) 12dp, 5) resend with a live countdown, 6) 24dp, 7) primary "Verify",
8) caption help link.

**Data source.** `POST /v1/auth/verify` (proposed); resend endpoint with server-side rate limiting.

**Actions.** Enter code · paste a code · resend · change identifier · request help.

**States.**
- *Default:* first cell focused, keyboard raised automatically.
- *Loading:* auto-submits when the sixth digit is entered; the cells show a subtle progress state.
- *Error — wrong code:* cells clear, error text appears, attempt counter shown after the second failure.
- *Error — expired:* "That code expired" with a one-tap resend.
- *Rate limited:* resend disabled with countdown; the copy states the wait honestly.
- *Success:* new accounts → `AUTH-PROFILE-SETUP`; sign-in verifications → `HOME-FEED`.
- *Offline:* cannot verify; banner explains and the resend is disabled.

**Layout.** Code cells 48×56dp with 8dp gaps, 16px text, numeric keyboard, autofill (`one-time-code`) enabled.

**A11y.** The six cells are one logical field announced as "6-digit verification code"; each digit entry is
announced; the countdown is not announced every second (that would be hostile) — only at 30s and expiry.

**Back.** Returns to `AUTH-SIGNUP` with the identifier preserved.

**Acceptance.** Autofill fills all six cells; a pasted code distributes correctly; wrong code does not clear the
identifier; rate limiting is server-enforced, not client-only.

---

### S-05 Sign in — `AUTH-LOGIN`

**Section order.** 1) Title, 2) identifier field, 3) password field with a show/hide toggle (48dp target),
4) "Forgot password?" inline-end aligned, 5) primary "Sign in", 6) caption link to create an account.

**States.** Default · loading · invalid credentials (single generic message — never "no such user", which is an
account-enumeration leak) · locked after repeated failures with a recovery path · network error · success →
`HOME-FEED` or `AUTH-VERIFY` if the device is new and step-up is required.

**A11y.** Password toggle announces its state; the generic credential error is announced once, not on every
keystroke.

**Acceptance.** Identical message and timing for unknown identifier and wrong password; no credential is logged;
the toggle does not clear the field.

---

### S-06 Password recovery — `AUTH-RECOVER`

**Section order.** 1) Title, 2) explanation, 3) identifier field, 4) primary "Send reset link/code", 5) caption
"Didn't get it?" resend, 6) new password + confirm (second step), 7) primary "Set password".

**States.** Default · loading · sent (confirmation state with masked destination) · invalid/expired token
(with a restart action) · rate limited · success → `AUTH-LOGIN` with a success banner · offline.

**Security note.** The "sent" state appears for any well-formed identifier, whether or not an account exists.
Recovery must not confirm account existence.

**Acceptance.** No enumeration signal; expired token offers restart; the new password meets the same server
policy as sign-up.

---

### S-07 Profile setup — `AUTH-PROFILE-SETUP`

**Purpose.** Get a name, a handle and optionally a photo — then get out of the way.

**Section order.** 1) Title, 2) avatar picker (96dp, camera/gallery sheet), 3) display name, 4) handle with live
availability, 5) optional one-line bio, 6) primary "Continue", 7) caption "You can change these later".

**Data source.** `PATCH /v1/me/profile` (proposed); handle availability check with debounce.

**States.** Default · handle checking (inline spinner, non-blocking) · handle taken (suggestion offered) ·
handle invalid (rule shown) · image upload in progress (local preview, retry on failure, removable) ·
success → `HOME-FEED` with a one-time welcome toast · offline (continue deferred: name and handle cannot be
saved offline, so the primary is disabled with explanation).

**A11y.** Avatar picker announces current image state; handle rules are programmatically associated.

**Acceptance.** Handle uniqueness is server-checked; a failed photo upload does not block account completion;
the user cannot land on the feed without a display name.

---

## 4. Home and social screens

### S-08 Home feed — `HOME-FEED`

**Purpose.** The product's front door: a mixed feed of posts, video, and marketplace entry points that makes
*Connect. Discover. Trade.* legible in one scroll.

**Role/auth.** Member. Tab bar visible.

**Section order (normative).**
1. Header `title-only`: "FYNX" wordmark + notifications bell (badge) + search affordance.
2. Marketplace entry strip (horizontal): 4–6 curated categories as compact cards, leading "Marketplace" tile
   to `MKT-HOME`.
3. Segmented control: **For you | Following** (state persists per session, not forever).
4. Feed items:
   - *Post:* author row (avatar, name, handle, time, overflow menu) → text (max 6 lines, "more") → media
     (1:1 or 4:5, single or grid) → action row (like, comment, share, save) → optional product attachment card.
   - *Video:* poster with play affordance, duration, author row.
   - *Product:* one `product-card` inline, labelled "From Marketplace", max one per 5 posts.
5. Load-more sentinel.

**Data source.** `GET /v1/feed?tab=&cursor=` returning ranked items; ranking policy is **PL-owned** (MKT-002,
OD-05). Ad-free in R1; sponsored slots are not in scope.

**Actions.** Like/unlike (optimistic, reconciled) · open comments · open post · share (sheet) · save · open
author · open product · report · hide ("Show fewer like this") · refresh (pull).

**Regions.** Header sticky with `e2` and glass on scroll (one of the two permitted blurred layers). Segmented
control sticky beneath it. Feed scrolls. Tab bar fixed.

**States.**
- *Loading:* 3 skeleton post cards matching layout.
- *Empty — new account:* illustration + "Your feed is warming up" + two real actions: "Find people to follow"
  (`DISC-PEOPLE`) and "Browse Marketplace" (`MKT-HOME`). No fake content.
- *Empty — Following tab:* "You're not following anyone yet" + "Find people" — honest, with the real reason.
- *Error:* banner + retry; if the first page fails, full-screen error with retry.
- *Offline:* cached first page + banner; pull-to-refresh disabled with explanation; interactions that need the
  server are disabled rather than queued (SOC-001 mutations are not offline-queued in R1).
- *Rate limited:* banner with wait time.
- *Success:* new items prepend on refresh with a "New posts" pill rather than a jump.

**Layout.** Compact: 12dp margins, media edge-to-edge minus margins. Standard: 16dp. Expanded: single column
max 640dp centred. Font 200%: action row wraps to two rows; media retains aspect.

**Keyboard/safe area.** Media under the sticky header scrolls correctly; the last item clears the tab bar.

**A11y.** Feed is a `feed` with articles; each post's action row announces counts and pressed state; video
posters announce duration and a play action; "Show fewer like this" is in the overflow, not icon-only.

**Back.** Exits the app from Home; a second press within 2s shows "Press back again to exit" (platform
convention) — or simply exits, per OD-42.

**Acceptance.** Feed does not reset scroll on tab return (bounded restoration); like state survives navigation;
an inline product card opens the same canonical `MKT-PRODUCT` as anywhere else; no sponsored content is
rendered in R1.

---

### S-09 Home search entry — `HOME-SEARCH-ENTRY`

**Section order (normative).**
1. Home header search affordance (opens the shared universal-search surface).
2. Recent searches with individual-clear and clear-all actions.
3. Suggested people.
4. Trending terms.
5. Empty-state prompt; once a query exists, offer the Products / Shops / People / Posts scope switch.


**Purpose.** A fast path into universal search without a full search screen of its own.

**Behaviour.** The header search affordance opens the **universal search surface** (`SRCH`), which is the same
surface used by `DISC-HUB` and `MKT-SEARCH` for the query field. There is exactly one search entry point and
one result screen per result type — no duplicate search destinations.

**States.** Recent searches (local, clearable individually and all) · suggested people · trending terms ·
empty with a prompt. No results state carries spelling suggestions and a scope switch (People / Posts /
Products / Shops).

**Acceptance.** The same query from Home and from Discover produces the same canonical results screen.

---

### S-10 Discover hub — `DISC-HUB`

**Section order.** 1) Header with search field (persistent), 2) primary destination tiles: **Marketplace**
(prominent, full-width, first), People, Trends, Video, 3) "Categories" grid, 4) "Popular shops" row, 5)
"Creators to follow" row.

**Data source.** `GET /v1/discover` composite.

**States.** Loading skeletons per section · partial failure (one section fails: that section shows an inline
retry, the rest renders — never fail the whole hub for one module) · empty sections collapse with no header ·
offline cached.

**Acceptance.** Marketplace tile is the first and largest destination; every tile resolves to a canonical route
in P1-003; a single failing section does not blank the hub.

---

### S-11 Discover — people and creators — `DISC-PEOPLE`

**Section order.** 1) Filter chips: Suggested / Creators / Sellers / Near you (only if location consent given),
2) result list rows (avatar, name, handle, one-line bio, follow button), 3) load-more.

**States.** Loading rows · empty per filter with an explanation of why (e.g. "Location sharing is off, so
'Near you' is unavailable" + a link to `ME-PRIVACY`) · error · offline (cached list, follow disabled).

**Acceptance.** Follow is optimistic with rollback and a snackbar on failure; a blocked account never appears
in any filter.

---

### S-12 Discover — trends — `DISC-TRENDS`

**Section order.** 1) Period segmented (24h / 7d / 30d), 2) ranked trend rows (rank, term, post count, trend
sparkline), 3) tap → canonical search results for that term.

**States.** Loading · empty ("Not enough activity yet") · error · offline.

**Acceptance.** A trend row opens the same search results screen as typing the term; counts are labelled as
approximate where they are sampled.

---

### S-30 Post detail — `HOME-POST`

**Section order.** 1) Header with back + author + overflow, 2) post body (full text, full media gallery with
swipe), 3) product attachment card if present, 4) action row with counts, 5) comments preview (3) + "View all
N comments", 6) composer at the bottom.

**States.** Loading · deleted (a real state: "This post is no longer available" + back, never a blank screen) ·
blocked author ("You blocked this account" + unblock) · private account ("Follow to see this post") · error ·
offline (cached post readable, actions disabled) · gated: a post that attaches a purchasable product shows the
gate notice instead of a buy action.

**A11y.** Media gallery announces "image 2 of 5" and supports swipe alternatives via buttons.

**Back.** Returns to the originating surface with scroll position preserved.

**Acceptance.** Deleted, blocked and private states are distinguishable to the user and to the API
(not-found vs forbidden — P1-003 §deep links); the comment composer sits above the keyboard.

---

### S-31 Comments sheet — `HOME-POST-COMMENTS`

**Sheet, not a screen.** 90% max height, drag handle, glass allowed.

**Section order.** 1) Handle + "N comments" + close, 2) sort (Top / Newest), 3) comment list with threaded
replies collapsed, 4) composer pinned above the keyboard.

**States.** Loading · empty ("No comments yet — start the conversation") · sending (optimistic bubble with a
pending tick) · failed send (retry affordance, text preserved) · deleted comment placeholder · blocked author
comment hidden with a "Show anyway" affordance · rate limited.

**Acceptance.** Optimistic comment reconciles with the server ID; failure preserves the typed text; deleting
your own comment offers undo.

---

### S-32 Short video feed — `DISC-VIDEO`

**Section order.** Full-bleed vertical pager, one video per page: 1) video surface, 2) overlay author row
(bottom-start), 3) caption + product attachment chip, 4) action rail (inline-end): like, comment, share, save,
5) progress indicator.

**Data source.** `GET /v1/video/feed?cursor=`; media via CDN with adaptive bitrate.

**States.** Loading (poster + spinner, never a black void) · autoplay muted with a visible mute control ·
paused when off-screen · error per item with a retry · empty · offline (posters + "Video unavailable offline") ·
gated product chip → gate notice.

**A11y.** Autoplay is off when reduced motion or "reduce data" is set; every video has captions available if
the creator supplied them; playback controls are reachable without gestures.

**Acceptance.** Only one video plays at a time; audio stops on route exit; data-saver mode does not autoplay.

---

## 5. Marketplace screens

### S-13 Marketplace home — `MKT-HOME`

**Purpose.** The catalogue's front page: browse-first, with search one tap away and no false promise of
purchase.

**Section order (normative).**
1. Header `title+segmented`: "Marketplace" + search field.
2. Category chip row (horizontal scroll).
3. Curated shelves (horizontal, 2 rows of cards): "Popular near you" (only with location consent),
   "New arrivals", "Verified sellers", "Deals".
4. Trust strip: how FYNX handles contact and payment **today** (honest, one sentence + link to a policy page).
5. All-products grid (2 columns) with infinite scroll.

**Data source.** `GET /v1/market/home`; shelves are curated server-side by OPS (MKT-001). No client-side
personalisation in R1 beyond market and locale.

**Actions.** Search · filter (sheet) · sort (sheet) · open product · open shop · open category · save.

**States.**
- *Loading:* shelf skeletons + grid skeletons.
- *Empty:* "No products in your market yet" + "Become a seller" (real action) — not a broken grid.
- *Error:* per-shelf retry; grid failure shows a banner and keeps shelves.
- *Offline:* cached shelves + banner; search disabled with explanation.
- *Gated:* no cart icon in the header while commerce is disabled. The header shows Messages instead, because a
  cart icon that opens a gate on every visit is the exact DP-05 violation this project forbids.

**Layout.** Compact: 2-col grid, 8dp gutter. Standard: 2-col, 12dp. Expanded: 3-col.

**A11y.** Shelves are labelled lists with heading text, not icon-only rails; product cards announce title,
price and shop in that order.

**Back.** Tab root: exits or returns to the previous tab per P1-003.

**Acceptance.** No enabled purchase affordance anywhere on this screen; every product card opens the canonical
product route; shelves fail independently.

---

### S-14 Category browse — `MKT-CATEGORY`

**Section order.** 1) Header: back + category name + search-in-category + filter/sort, 2) subcategory chips,
3) result count, 4) grid, 5) load-more.

**States.** Loading · empty category ("Nothing here yet" + sibling categories) · error · offline cached ·
filters-applied empty ("No products match these filters" + "Clear filters" — a different state from an empty
category, and conflating them is a common defect).

**Acceptance.** Filter state is preserved on Back from a product; clearing filters returns the count to the
unfiltered total.

---

### S-15 Search results — `MKT-SEARCH`

**Section order.** 1) Search field with the query, 2) scope tabs: Products / Shops / People / Posts,
3) filter chips row (active filters as removable chips), 4) sort control, 5) results grid/list, 6) load-more.

**States.** Idle (recents + trends) · typing (debounced suggestions) · loading · results · no results with
spelling suggestion and a scope switch · error · offline (recent queries only) · rate limited.

**Acceptance.** Filters and query live in the URL/route state so a shared link reproduces results (P1-003);
"no results" is never an empty white screen.

---

### S-16 Product detail — `MKT-PRODUCT`

**Purpose.** The single most important commerce screen, and the one most likely to lie. It must not.

**Section order (normative).**
1. Media gallery (1:1, pager, dots, image count).
2. Title (title-3), 8dp.
3. Price (`price-lg`, tabular) + stock state.
4. Variants (if any): size/colour chips with unavailable combinations disabled and labelled.
5. Primary action area — see the gate rule below.
6. Seller card: shop name, verified badge, rating, "View shop".
7. Delivery and location facts (only what is actually configured; no invented delivery promise).
8. Specifications list (collapsible).
9. Description.
10. Trust and safety note ("Always inspect before paying", link to policy).
11. Similar products rail.

**Primary action area rule (critical).**

| Capability state | Rendered control |
|---|---|
| Commerce enabled (R2+, approved) | Primary "Add to cart"; secondary "Message seller" |
| Commerce gated (R1, default) | **`gate-notice`** explaining that checkout isn't available, plus a real secondary "Message seller" |

There is no third variant. A greyed-out "Add to cart" is **not** acceptable, because it implies a capability
that does not exist. This screen is the acceptance test for DP-05.

**Data source.** `GET /v1/market/products/{id}`; price and stock are server-authoritative. Availability is
never computed client-side.

**Actions.** Swipe gallery · select variant · save · message seller (carries product context per MKT-006) ·
view shop · share · report listing.

**States.** Loading (gallery + text skeletons) · not found ("This product is no longer available" + similar) ·
unavailable in market (price hidden, explanation) · out of stock (chips disabled, gate explains) · variant
unavailable · error · offline (cached, actions disabled, price marked "as of {time}") · gated.

**Layout.** Compact: full-width gallery, 16dp text padding. Standard: same. Expanded/tablet: gallery 55% /
details 45% side by side.

**A11y.** Gallery announces position; variant chips announce selected/disabled and availability reason; price
announces as a full amount; the gate notice is in reading order before the seller card.

**Acceptance.** No enabled purchase control while gated; price identical to the card that led here; messaging
carries the product reference; back returns to the exact scroll position in the grid.

---

### S-17 Shop storefront — `MKT-SHOP`

**Section order.** 1) Cover + avatar + shop name + verified badge + rating, 2) stats row (listings, response
time if measured, member since), 3) tabs: Products / About / Policies, 4) product grid, 5) contact action.

**States.** Loading · empty shop ("This shop has no listings yet") · suspended shop ("This shop is
unavailable" — no products, no contact) · error · offline.

**Acceptance.** A suspended shop exposes no products through any route, including deep links (P1-003).

---

### S-18 Seller Centre overview — `MKT-SELLER-CENTRE`

**Purpose.** Operational home for a seller, reachable **inside Marketplace**, never as a bottom tab.

**Section order.** 1) Header with back, 2) identity/role indicator, 3) verification status card (or a real
prompt to complete it), 4) metric tiles: live listings, views (7d), saved count, messages awaiting reply,
5) recent activity list, 6) quick actions: new listing, manage listings, orders.

**States.** Not a seller (application state: explain benefits + "Become a seller") · pending verification
(read-only, listing disabled with reason) · active · suspended (reason + appeal link) · loading · error.

**Acceptance.** A non-seller deep link lands on the application state, not an empty dashboard; every metric
label states its period.

---

### S-19 Seller listings — `MKT-SELLER-LISTINGS`

**Section order.** 1) Search + status filter chips (Live / Draft / Out of stock / Rejected), 2) list rows with
thumbnail, title, price, stock, status badge, 3) per-row overflow (edit, duplicate, unlist, delete), 4) primary
"New listing" floating action.

**States.** Loading · empty ("You haven't created a listing yet" + "Create your first listing") · filter-empty ·
error · offline (read-only, edit disabled) · rejected row shows the reason inline.

**Acceptance.** Status badges use text plus colour; delete requires confirmation; unlisting is reversible.

---

### S-20 Listing editor — `MKT-SELLER-LISTING-EDIT`

**Section order.** 1) Photos (up to N, drag to reorder, first is cover), 2) title, 3) category picker,
4) condition, 5) price + optional compare-at, 6) variants (optional), 7) stock quantity, 8) description,
9) location, 10) save as draft / publish.

**States.** New · editing existing · validation errors per field · image upload progress per image with retry ·
saving (button locked, autosave draft every 20s with a quiet "Saved" indicator) · publish blocked with a reason
(e.g. category restricted, account unverified) · success → listings with a success toast · offline (local draft
retained; publish disabled).

**Data source.** `POST/PATCH /v1/market/listings`; prohibited-category check server-side (MKT-012 taxonomy).

**Acceptance.** Draft survives process death (same guarantee as CRT-001); a rejected publish states the exact
rule; price is entered and transmitted in minor units with no float arithmetic.

---

### S-21 Seller orders — `MKT-SELLER-ORDERS` — **GATED**

**Section order (normative).**
1. R1 header: "Orders".
2. R1 gate notice explaining that orders are unavailable pending payment and regulatory approvals.
3. R1 primary action: "Open Messages".


**Purpose.** Present, in R1, as a truthful placeholder rather than a broken list.

**Rendered content while gated.** Header → `gate-notice`: "Orders aren't available yet. FYNX is completing
payment and regulatory approvals. Buyer conversations appear in Messages." → a real "Open Messages" action.
No empty table, no filters, no fake zeroes.

**When enabled (R2+).** Order list with status tabs, per-order detail, fulfil/cancel actions, and the
two-person approval path for refunds (MKT-016).

**Acceptance.** While gated, no order count, no revenue figure and no status filter is rendered.

---

### S-22 Seller onboarding — `MKT-SELLER-ONBOARD`

**Section order.** 1) What selling involves (3 short points, honest about current limits), 2) business details,
3) identity verification step, 4) payout setup — **gated, shown as a disabled step with explanation**, 5) review
and submit, 6) status.

**States.** Multi-step with progress · per-step validation · upload in progress · submitted/pending · approved ·
rejected with reason and resubmission · gated payout step · offline (each step saved locally, submit disabled).

**Acceptance.** A seller can complete onboarding and list products **without** payout details in R1, and the UI
says clearly that payouts are not yet available — the alternative would be onboarding sellers who cannot be paid.

---

### S-23 Saved items — `MKT-SAVED`

**Section order.** 1) Header, 2) optional collections, 3) saved product grid, 4) empty state.

**States.** Loading · empty ("Nothing saved yet" + browse) · item since deleted (placeholder card with "no longer
available" and remove) · offline cached · error.

**Acceptance.** A deleted product leaves a removable placeholder rather than silently vanishing, so the user's
collection count stays truthful.

---

### S-24 Cart — `MKT-CART` — **GATED**

**Section order (normative).**
1. R1 gate notice.
2. "Message sellers instead" action.


**Rendered while gated.** `gate-notice` + "Message sellers instead" action. The tab/route is reachable only
from a deep link in R1; no cart icon is displayed. The route must not 404 — a 404 suggests a bug, whereas the
gate explains a deliberate limit.

**When enabled.** Line items with variant, quantity stepper, per-seller grouping, subtotal, delivery estimate,
checkout button. Financial totals are server-calculated (MKT-007).

**Acceptance.** While gated, no price total, no quantity control and no checkout button renders.

---

### S-25 Checkout — `MKT-CHECKOUT` — **GATED**

**Section order (normative).**
1. R1 explanation of the checkout restriction.
2. Policy link.
3. "Contact seller" action.


**Rendered while gated.** Explanation + policy link + "Contact seller". No address form, no payment method
selector, no order summary.

**When enabled.** Address → delivery method → review → payment → confirmation, with the full failure taxonomy
from MKT-007 (payment declined, price changed, stock lost, seller unavailable) each mapped to a distinct,
actionable state.

**Acceptance.** No payment field is ever rendered while gated; the route is not indexable and not linked from
any enabled control.

---

### S-26 Order detail — `MKT-ORDER` — **GATED**

**Section order (normative).**
1. R1 gate notice.


**Rendered while gated.** Gate notice; no order status, no tracking timeline, no receipt.

**When enabled.** Status timeline, items, totals with fee breakdown, delivery/pickup details, contact seller,
dispute/return entry points, receipt download.

**Acceptance.** No fabricated status is shown for a non-existent order; a deep link to an order that does not
exist returns not-found, not an empty timeline.

---

## 6. Create screens

### S-27 Create — capture and compose — `CRT-COMPOSE`

**Purpose.** Get from intent to published post in the fewest steps, without ever losing work.

**Section order.** 1) Header: close (X) + "New post" + draft indicator, 2) media row (add up to N; first is
cover), 3) text field (multiline, counter), 4) options row: tag people, add product, add location (only with
consent), 5) bottom bar: "Save draft" + primary "Next".

**States.**
- *Empty:* media row shows an add tile; primary disabled until there is media or text.
- *Uploading:* per-item progress, cancel per item, retry on failure.
- *Draft restored:* banner "Draft restored" with a "Start new" action — the process-death recovery guarantee
  from CRT-001.
- *Error:* upload failure keeps text and other media intact.
- *Offline:* text is captured locally; publishing disabled with explanation; draft persists.
- *Discard:* confirmation dialog if anything was entered.

**A11y.** Media reordering has button alternatives (move left/right), not drag-only. Counter announces at
thresholds only.

**Back.** With unsaved content → confirmation sheet: Save draft / Discard / Keep editing.

**Acceptance.** Killing the app mid-compose restores text and uploaded media references; reordering is possible
without a drag gesture.

---

### S-28 Create — edit and publish — `CRT-PUBLISH`

**Section order.** 1) Header: back + "Preview" + "Publish", 2) media preview with per-item edit (crop, filter),
3) caption, 4) audience selector (Public / Followers / Only me — R1 scope per SOC-001), 5) attach product
(searchable picker, seller only), 6) schedule — **LATER**, shown disabled with reason.

**States.** Editing · processing (server-side media transcode; progress with an honest estimate, not a fake
percentage) · publish success → `HOME-POST` of the new post · publish failure with retry preserving everything ·
validation (caption length, media count) · offline.

**Acceptance.** Publishing is idempotent (REL-001): a double tap does not create two posts; a failed publish can
be retried without re-uploading.

---

### S-29 Drafts — `CRT-DRAFTS`

**Section order.** 1) Header, 2) draft list rows (thumbnail, first line, last edited), 3) per-row delete,
4) empty state.

**States.** Loading · empty ("No drafts") · delete confirmation · sync conflict (draft edited on another device:
keep local / keep remote — never silent overwrite).

**Acceptance.** A draft is never deleted without explicit confirmation; conflict resolution is explicit.

---

## 7. Messaging screens

### S-33 Conversation list — `MSG-LIST`

**Section order.** 1) Header: "Messages" + compose affordance, 2) optional message-requests entry (R2), 3) rows:
avatar, name, last-message preview (1 line), time, unread badge, 4) empty state.

**States.** Loading rows · empty ("No messages yet" + "Find someone to message") · error · offline (cached
threads readable, sending disabled) · a blocked participant's thread is hidden from the list but retained in
data (unblock restores it).

**Acceptance.** Unread counts match the server, not a local guess; ordering is by last activity, server-authoritative.

---

### S-34 Conversation — `MSG-THREAD`

**Purpose.** Reliable one-to-one messaging with honest delivery state.

**Section order.** 1) Header: back, avatar + name (+ verified/typing), overflow (view profile, mute, block,
report), 2) product context card if the thread started from a product, 3) message list (date separators,
grouped bubbles), 4) composer: attachment, text field, send; voice note — **R2** (MSG-005).

**Data source.** `GET /v1/messages/threads/{id}/messages?cursor=`; realtime via subscription; ordering by
server-assigned sequence (never client timestamps — clock skew is the classic cause of out-of-order bubbles).

**States.**
- *Loading:* skeleton bubbles.
- *Empty:* "Say hello" prompt with no fabricated messages.
- *Sending:* bubble with a pending tick.
- *Sent:* single tick. *Delivered:* double tick. *Read:* double tick + accent, only when read receipts are on
  for both participants.
- *Failed:* bubble with a retry affordance and an error explanation; text preserved.
- *Reconnecting:* banner "Reconnecting…"; queued messages show pending, never appear sent.
- *Offline:* history readable; send disabled or queued per MSG-001 (queued with clear pending state).
- *Blocked:* composer replaced by "You blocked this account. Unblock to send messages."

**A11y.** New incoming messages are announced politely, not assertively, and only when the thread is focused.
Delivery ticks have text alternatives.

**Back.** Returns to the list with scroll preserved; unread state updates immediately.

**Acceptance.** No duplicate message on retry (idempotency key per send); ordering stable under reconnect;
read state is monotonic and never regresses.

---

### S-35 Message requests — `MSG-REQUESTS` — **R2**

**Section order (normative).**
1. R1 deep-link gate notice explaining that message requests arrive in R2 and unknown senders cannot message yet.


**Rendered in R1:** not shown at all (the feature is LATER). If reached by deep link: a gate notice explaining
that requests arrive in R2 and that unknown senders cannot message yet. No empty inbox.

---

### S-36 New message — `MSG-NEW`

**Section order.** 1) Header: close + "New message", 2) recipient search field, 3) results (people the user may
message, per MSG-001 policy), 4) selected recipients as chips, 5) primary "Start".

**States.** Idle with recents · typing · no results · selection · creating thread (loading) · existing thread
detected → navigates to it instead of creating a duplicate (canonical-thread invariant) · error.

**Acceptance.** Selecting a recipient with an existing thread opens that thread, never a second one.

---

## 8. Me and settings screens

### S-37 Me — profile hub — `ME-HUB`

**Section order.** 1) Identity block: avatar, display name, handle, active role chip (Personal / Business /
Seller), 2) stats row (posts, followers, following), 3) primary "View profile", 4) grouped rows: Seller Centre
(sellers only), Saved, Wallet, Orders (gated, shows gate on tap), 5) Settings, Help, 6) sign out.

**States.** Loading · error · offline (cached identity, rows that need the server disabled) · unverified account
banner with "Verify now".

**Acceptance.** Role switching is visible and states which identity is active before any action is taken.

---

### S-38 Own profile — `ME-PROFILE`

**Section order.** 1) Header with settings affordance, 2) cover + avatar + name + handle + bio, 3) stats,
4) "Edit profile", 5) tab: Posts / Video / Tagged / Saved(private), 6) grid.

**States.** Loading · empty per tab ("You haven't posted yet" + "Create") · private-account view of your own
profile shows what others see via a preview toggle · error · offline.

**Acceptance.** The preview toggle shows the real restricted view, not a mock; tab counts match the grids.

---

### S-39 Edit profile — `ME-EDIT`

**Section order (normative).**
1. Header with Back and "Edit profile" title.
2. Avatar and cover image controls.
3. Display name and handle fields.
4. Bio field with character counter and website field.
5. Business category field only for a business identity.
6. Contact-visibility control.
7. Save action; preserve entered values on validation, upload, offline or save failure.


**Fields.** Avatar, cover, display name, handle, bio (counter), website, business category (business role only),
contact visibility.

**States.** Default · validation · image upload progress · save loading · success (return with a toast) ·
handle taken · offline (save disabled, values retained).

**Acceptance.** Handle change re-validates server-side; existing deep links to the old handle resolve per
P1-003's redirect rule rather than 404.

---

### S-40 Settings — `ME-SETTINGS`

**Section order.** Account (identities, security, verification) → Privacy → Notifications → Appearance →
Language → Data and downloads → Help → Legal → Sign out → Delete account (danger, last).

**States.** Loading · error · offline (rows requiring network disabled, legal pages still readable).

**Acceptance.** Destructive items are last, never adjacent to a frequent action, and always confirmed.

---

### S-41 Privacy settings — `ME-PRIVACY`

**Section order (normative).**
1. Header: "Privacy".
2. Private-account control.
3. "Who can message me" options: Everyone / Followers / Nobody.
4. Activity-visibility control.
5. Blocked-accounts entry.
6. Location-sharing control, off by default and requiring explicit consent.
7. Plain explanation that personalised ads are not applicable in R1; do not show a dead toggle.


**Controls.** Private account toggle · who can message me (Everyone / Followers / Nobody — R1) · who can see
activity · blocked accounts entry · location sharing (off by default, explicit consent) · personalised ads
(**not applicable** — no ads in R1, and the screen says so rather than showing a dead toggle).

**States.** Default · saving (optimistic with rollback) · save failure (revert + error) · offline (disabled).

**Acceptance.** Every toggle has a real server effect; no toggle exists for a capability that is not
implemented — a decorative privacy control is a trust failure, not a placeholder.

---

### S-42 Notification settings — `ME-NOTIFICATIONS`

**Section order (normative).**
1. Header: "Notifications".
2. Per-category controls: likes, comments, follows, messages, Marketplace and announcements.
3. Per-channel controls: in-app and push.
4. Quiet-hours controls.
5. OS-permission-denied banner with a deep link to the operating-system notification settings.


**Controls.** Per-category: likes, comments, follows, messages, marketplace, announcements. Per-channel:
in-app, push. Quiet hours.

**States.** Default · saving · OS permission denied (banner explaining that push is blocked at OS level with a
deep link to OS settings) · offline.

**Acceptance.** In-app and push are independent; denial at OS level is surfaced, not silently ignored.

---

### S-43 Account security — `ME-SECURITY`

**Section order.** Password change · active sessions (device, location, last active, revoke) · two-factor
(**LATER** if not in R1 — then not shown) · verification status · recent security activity.

**States.** Default · loading sessions · revoke confirmation · revoke success · error · offline.

**Acceptance.** Revoking a session invalidates it server-side immediately; the current session is labelled so a
user cannot lock themselves out by accident.

---

### S-44 Blocked accounts — `ME-BLOCKED`

**Section order.** Header → list rows (avatar, name, "Unblock") → empty state ("You haven't blocked anyone").

**States.** Loading · empty · unblock confirmation · error · offline (list cached, unblock disabled).

**Acceptance.** Unblocking restores visibility in both directions and re-enables messaging per policy.

---

### S-45 Appearance — `ME-SETTINGS-APPEARANCE` — **R2 (OD-39)**

**Section order (normative).**
1. R2-only appearance settings entry; do not show this screen in R1 while OD-39 defers dark mode.
2. Theme selector: System / Light / Dark.
3. Reduce-motion override.
4. Text-size preview.


**Controls.** System / Light / Dark · reduce motion override · text size preview.

**R1 status.** Not shown if OD-39 says dark mode is R2. The tokens exist regardless (P1-004-A §2.6), so enabling
later is a settings screen, not a redesign.

---

### S-46 Language — `ME-LANGUAGE`

**Section order.** Search (if > 8 languages) → language rows with native names → applies immediately with a
re-render notice.

**States.** Default · applying · error (revert with explanation).

**Acceptance.** Switching to Hausa, Igbo or Yoruba changes interface text **and** number/date formatting; no
string falls back to a raw key; diacritics render correctly (the font-coverage test from P1-004-A §3.1).

---

### S-47 Notifications centre — `NTF-CENTRE`

**Section order.** Header → filter chips (All / Mentions / Marketplace) → grouped by day → rows (actor avatar,
verb, target, time, unread dot) → "Mark all read".

**States.** Loading · empty ("You're all caught up") · error · offline cached · permission-denied banner (push
off, in-app still works).

**Acceptance.** Tapping a notification deep-links to the canonical target (P1-003); a deleted target shows the
not-found state, not a crash.

---

## 9. Wallet, AI, business, safety and admin screens

### S-49 Wallet — `WAL-HOME` — **GATED (not rendered in R1)**

**Section order (normative).** R1 gate state → hidden route and navigation → no Wallet UI or zero-balance placeholder → generic unavailable response for direct links → future Wallet design and acceptance → NOT RUN evidence.

**R1 treatment.** No Wallet entry point, screen, zero-balance card, empty-state placeholder or wallet-specific
gate notice is rendered. The route is hidden and the server capability remains false. A direct deep link resolves
to the generic capability-unavailable response and returns to the previous valid route.

**Future specification (after approval).** The future Wallet surface may include an authoritative balance,
currency and activity list, but only after the legal, provider, ledger-integrity and Project Owner go-live gates
are satisfied. It must not be confused with Marketplace order history or receipts.

**Forbidden in R1.** Any Wallet balance (including ₦0.00), wallet ledger, wallet receipt, statement, funding,
withdrawal, transfer, payout or escrow affordance.

**Acceptance.** No Wallet navigation entry or Wallet screen is rendered; no wallet API is called from the client;
the server returns all WAL-001 capabilities as unavailable.

---

### S-50 Wallet activity / receipts — `WAL-ACTIVITY` — **GATED (not rendered in R1)**

**Section order (normative).** R1 gate state → hidden route and navigation → no ledger, receipt or history UI → generic unavailable response for direct links → future Wallet activity design and acceptance → NOT RUN evidence.

**R1 treatment.** No Wallet activity list, ledger, receipt or transaction-history empty state is rendered. The
route is hidden; direct links resolve to the generic capability-unavailable response.

**Future specification (after approval).** Wallet activity may show immutable ledger entries and wallet receipts
after all Wallet and payment gates open. Marketplace order receipts remain separate commerce records and do not
create Wallet ledger entries.

**Acceptance.** No Wallet ledger/receipt API is called or displayed in R1; no wallet-specific deep link is
reachable; Marketplace order receipts remain under their own order contract.

---

### S-48 AI Assistant — `AI-ASSISTANT`

**Section order.** 1) Header: back + "Assistant" + new-conversation affordance, 2) conversation list (optional
drawer), 3) message stream, 4) suggested prompts when empty, 5) composer with attachment (**scope per AI-001**),
6) persistent disclosure line: "Responses are generated by AI and may be wrong."

**States.**
- *Empty:* three suggested prompts, one of which is a real product task ("Help me write a product description").
- *Thinking:* streaming indicator; partial output renders progressively.
- *Streaming error:* the partial answer is kept and marked incomplete with a retry.
- *Provider unavailable:* honest message + retry; no silent fallback to a canned answer presented as AI output.
- *Rate limited / quota:* message with the limit stated.
- *Blocked content:* refusal with a reason.
- *Offline:* composer disabled with explanation; history readable.

**A11y.** Streaming output is not announced token by token; the complete response is announced once. A
"stop generating" control is reachable.

**Acceptance.** Every response is labelled as AI-generated; the disclosure is always visible, not dismissible;
no user data leaves the boundary defined in AI-005 without consent.

---

### S-51 Business profile — `BUS-PROFILE`

**Section order.** 1) Cover + logo + business name + category + verified badge, 2) action row (Message, Follow,
Call if published), 3) About, 4) Products (if seller), 5) Posts, 6) Hours/location if published, 7) Policies.

**States.** Loading · empty sections collapse · suspended ("This business is unavailable") · error · offline.

**Acceptance.** A business profile and a personal profile are distinguishable at a glance and by role; the
canonical route is one, not two (P1-003).

---

### S-52 Identity and role switch — `ME-IDENTITIES`

**Section order.** Header → list of identities (Personal, Business names) with active indicator → "Create
business account" → switch confirmation.

**States.** Default · switching (brief, with a clear state) · limit reached (max identities — state the limit) ·
error.

**Acceptance.** Switching changes the acting identity for all subsequent actions and is reflected in the header
before the next action; drafts and unsent messages are not lost on switch.

---

### S-53 Report flow — `SAF-REPORT`

**Section order (normative).**
1. Reason picker grouped in plain language.
2. Optional detail field.
3. Block offer where relevant to the reported content.
4. Submit action.
5. Confirmation explaining what happens next without promising a response time.


**Sheet sequence.** 1) Reason picker (grouped, plain language), 2) optional detail, 3) block offer where
relevant, 4) submit, 5) confirmation with what happens next.

**States.** Default · submitting · submitted ("Thanks — we'll review this") · duplicate report (already
reported, no second submission) · error · offline (queued or disabled per SAF-001).

**Acceptance.** Reporting is one flow for every content type (post, comment, message, product, shop, user);
confirmation sets expectations honestly and does not promise a specific response time.

---

### S-54 Moderation queue — `ADM-MODERATION`

**Section order.** 1) Header + queue selector, 2) filters (type, age, severity), 3) item card with content,
reporter reason and history, 4) decisions: approve / remove / escalate / warn, 5) audit note field.

**States.** Loading · empty ("Queue is clear") · item already actioned by another moderator (refreshes with a
notice — concurrency handled, not silently overwritten) · action in progress · error · permission denied.

**Acceptance.** Two moderators cannot both action the same item (server-side claim); every decision writes an
append-only audit entry with actor, reason and timestamp.

---

### S-55 Admin — user detail — `ADM-USER`

**Section order.** Identity → status (active/suspended/banned) → verification → roles → recent actions →
enforcement history → actions (suspend, reinstate, force logout, reset verification).

**States.** Loading · error · permission denied · destructive confirmation with reason (mandatory) · success.

**Acceptance.** Every enforcement action requires a reason; privileged actions require elevated role and are
audited; the screen never displays another user's private message content without a documented legal basis.

---

### S-56 Admin — audit log — `ADM-AUDIT`

**Section order.** Filters (actor, action type, target, date range) → entries (timestamp, actor, action, target,
reason) → detail drawer → export.

**States.** Loading · empty · error · export in progress · permission denied.

**Acceptance.** Entries are immutable; no UI path can edit or delete one; export is itself audited.

---

## 10. Global screens

### S-57 Legal and policy reader — `GLO-LEGAL`

**Section order.** Header with back → document title + version + effective date → sections with an in-page
table of contents for long documents → "Contact" footer.

**States.** Loading · error · offline (cached version with a staleness note) · document updated (banner: "This
policy changed on {date}").

**Acceptance.** Version and effective date are always visible; a cached copy is labelled with its fetch date;
acceptance-required documents (terms on sign-up) record acceptance with version and timestamp.

---

### S-58 Delete account — `ME-DELETE`

**Section order.** 1) What will be deleted, 2) what will be retained and why (legal/financial retention), 3)
30-day recovery explanation, 4) re-authentication, 5) final confirmation with the word typed or a
destructive-verb button.

**States.** Default · re-auth required · deleting (progress) · scheduled (with cancel) · cancelled · error.

**Acceptance.** Deletion is not a single tap; the retention statement is specific rather than "some data may be
kept"; the 30-day cancellation path works and is discoverable.

---

### S-59 Error / not-found / offline shell — `GLO-ERROR`

**Section order (normative).**
1. Not-found variant: "We couldn't find that." with Go home and Search actions.
2. Forbidden variant: "You don't have access to this." with Go back and Home actions.
3. Offline variant: "You're offline." with Retry action.
4. Small support reference caption only; never show raw error codes, stack traces or request IDs as the headline.


Three variants, one component:

| Variant | Copy | Action |
|---|---|---|
| Not found | "We couldn't find that." | Go home · search |
| Forbidden | "You don't have access to this." | Go back · home |
| Offline | "You're offline." | Retry |

**Rule.** Not-found and forbidden are **distinct** (P1-003 deep-link rule): a private resource must not confirm
its existence. The shell never shows a raw error code, stack trace or request ID as the primary message; a
reference code appears in small caption text for support, never as the headline.

**Acceptance.** All three variants reachable; none exposes internal detail; retry actually retries.

---

## 11. Cross-screen invariants (test these, not the screens)

| # | Invariant |
|---|---|
| INV-01 | One canonical route per entity — product, shop, profile, conversation, thread, policy, wallet |
| INV-02 | A gated capability is never rendered as an enabled control, on any screen, in any state |
| INV-03 | Money is server-formatted from integer minor units; no client arithmetic on prices |
| INV-04 | Back preserves scroll position and filter state on the five highest-traffic lists |
| INV-05 | Every mutation has a loading, success and failure state; failure never discards user input |
| INV-06 | Every list has an empty state that names the real reason and offers a real next step |
| INV-07 | Not-found and forbidden are distinguishable to the user and to the API |
| INV-08 | Blocking is enforced on every surface — feed, search, comments, messages, shop, profile, notifications |
| INV-09 | No screen shows a count, total or status it cannot substantiate from the server |
| INV-10 | A draft is never lost by navigation, backgrounding or process death |
| INV-11 | Destructive actions are confirmed; irreversible ones state the consequence |
| INV-12 | No toggle exists for an unimplemented capability |

---

## 12. What has not been done (stated plainly)

- **No production/native screen has been implemented.** A specification-derived browser wireframe catalogue now renders all 59 screen contracts and has 59 Chromium screenshot artefacts. These are design-review wireframes, not full-fidelity product screens or connected feature implementations. Every state listed remains a requirement, not a runtime observation.
- **No device testing.** The OPPO A5 CPH2727 has not been used. No dimensions, safe-area values or performance
  numbers are asserted from it.
- **No full-fidelity native visual reference set exists.** `P1-004-A` specifies the system in values; the browser wireframe catalogue is the current screen-by-screen visual aid. Native rendering and final device visual acceptance remain separate gates (OD-38, OD-40).
- **No accessibility audit has been run** — the obligations in §2 and P1-004-A §9 are requirements to build
  against, and P1-007 defines the tests that will prove them.
- **No load, latency or capacity figures** are given for any screen, because none has been measured.

---

## 13. Acceptance for P1-004-B

- [x] Every route from P1-003 has a screen owner in the index (§1)
- [x] Normative section order specified for all 59 screens
- [x] Eight states addressed per screen, with "not applicable" justified where used
- [x] Gated screens specified as truthful states, not broken lists or disabled-looking controls
- [x] Keyboard, safe-area, Back and focus-order behaviour specified
- [x] Compact/standard/expanded layout behaviour specified
- [x] Dynamic type at 200% and localisation at +40% accounted for
- [x] Screen-reader treatment specified for money, gate notices and streaming AI output
- [x] Cross-screen invariants extracted so they can be tested once rather than per screen
- [x] No claim of production implementation, native rendering, device testing or accessibility audit

---

## Appendix A — Critical visual journey sequences (canonical plan P1-004 §C)

The plan requires connected screen sequences, not disconnected mockups. Each chain below is
specified by screen ID and must be reviewed as a sequence:

| # | Journey | Screen chain |
|---|---|---|
| J-01 | Onboarding → session return | `ONB-01` → `ONB-02` → `ONB-03` → `ONB-04` → `HOM-01`; returning session resumes at `HOM-01` with no re-onboarding |
| J-02 | Feed → post → profile → return | `HOM-01` → `HOM-04` (post detail) → `PRO-01` → back → `HOM-01` **at the exact prior scroll offset** |
| J-03 | Discover → results | `DIS-01` → `DIS-02` (people) / `DIS-03` (content) / `DIS-04` (products) / `DIS-05` (shops) |
| J-04 | Marketplace → purchase intent | `MKT-01` → `MKT-02` (category) → `MKT-03` (product card) → `MKT-04` (product detail) → `SHP-01` (shop) → `MSG-02` (contextual seller chat carrying product context) |
| J-05 | Create | `CRT-01` (chooser) → `CRT-02` (post) / `CRT-03` (status) / `CRT-04` (listing draft) → publish → `HOM-01` or `MKT-05` |
| J-06 | Messages | `MSG-01` (inbox) → `MSG-03` (request) → `MSG-02` (conversation) → attachment picker → back to `MSG-02` |
| J-07 | Profile edit with failure | `PRO-01` → `PRO-05` (edit) → save → success returns to `PRO-01`; failure keeps the draft with retry |
| J-08 | Settings | `ME-01` → `ME-03` (privacy) / `ME-04` (security) / `ME-05` (notifications) → back to `ME-01` |
| J-09 | Seller operations (gated) | `BIZ-01` → `MKT-06` (Seller Centre) → listing / inventory / order screens, with every transaction control in its gated disabled state (`LQ-05`) |
| J-10 | AI assistance | AI overlay → contextual suggestion → **user review and explicit confirmation** → destination screen; no AI action commits without confirmation |

Each journey inherits the loading, empty, error, offline and permission states defined on its screens.

## Appendix B — Marketplace visual quality and failure states (canonical plan P1-004 §D)

Product card system: fixed 1:1 image ratio, price above title, seller identity below title, single
secondary metadata line; compact enough for two cards per row at 360 dp without oversized whitespace.

Mandatory states, each with defined content (the plan names these explicitly):

| State | Required presentation |
|---|---|
| Loading | Skeleton cards preserving final geometry — no layout jump on arrival |
| No results (no-results state) | Query echoed, spelling/filter guidance, clear-filter action |
| Unavailable | Product visible with availability reason; purchase action disabled, not hidden |
| Removed listing | Canonical "no longer available" state reached from any entry point (card, link, chat); no stale price |
| Stale stock (stale-stock state) | Server-authoritative stock wins; price/stock refresh before any purchase action is enabled |
| Network failure | Retry affordance preserving filters and scroll position |

**No purchase control may appear enabled while checkout is gated** (`LQ-05`); the control renders
disabled with the reason, not a fake success path.

## Appendix C — Responsive verification matrix

Compact (320–599 dp), standard (600–899 dp) and large (≥ 900 dp) layouts are specified per screen.
Browser wireframe verification: **PASS** — all 59 screen contracts have a searchable browser wireframe and a Chromium phone-frame screenshot. Native responsive verification status: **NOT RUN** — no native app or emulator profile was exercised and no physical device test was performed, including on the named OPPO A5 CPH2727. No device dimensions are hardcoded anywhere in this specification.


## Phase 2 implementation status update — 2026-12-12

The original statement that no screen had been implemented is a Phase 1 specification-baseline record. Since that baseline, the native S-42 Notification settings / ME-021 screen has an initial implementation in draft PR #59 (`project-lead/p2-007-native-notification-preferences`). It consumes the existing authenticated preferences API, preserves server-locked categories and stores quiet-hours preferences. Exact-head CI is pending; this is not device, accessibility or full notification-delivery acceptance. The 59-screen browser catalogue remains a specification wireframe, not a claim that all 59 native screens are implemented.
