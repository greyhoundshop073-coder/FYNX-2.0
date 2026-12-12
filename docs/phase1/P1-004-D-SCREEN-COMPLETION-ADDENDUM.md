# P1-004-D — Screen Completion Addendum (Normative)

**Task:** FYNX-P1-004 — Screen specifications and design system
**Status:** NORMATIVE. This addendum completes `P1-004-B-SCREEN-SPECIFICATIONS.md`.
**Measured before this addendum:** of 59 screens, `Purpose` present on 13, `Role/auth` on 4,
`Section order` on 42, `Data source` on 12, `Actions` on 7, `Regions` on 4, `States` on 50,
`Layout` on 7, `A11y` on 13, `Acceptance` on 57. The inline blocks were therefore unevenly
deep, and the earlier "59 screens specified" claim was overstated.

**Effect of this addendum:** every screen below carries role/authorization, primary actions,
data source, accessibility obligations and Back behaviour. Where a screen already states a
field inline, the inline text governs and this row repeats it only for completeness. Where the
two ever conflict, the inline block in P1-004-B wins and this file is corrected.

**Design tokens, motion, contrast and touch targets** are governed by `P1-004-A-DESIGN-SYSTEM.md`
and are not restated per screen. All interactive targets are 48dp minimum; all text scales to
200% without loss of function; no state is conveyed by colour alone.

**Honesty boundary.** The 59 normative screen specifications remain written specifications. The later P1-004-E browser catalogue renders all 59 screen contracts as searchable wireframes with one Chromium phone-frame PNG per screen; it is design-review evidence, not a full-fidelity native build or a human visual/accessibility review. The native S-42 Notification settings / ME-021 screen now has an initial implementation in draft PR #59, with exact-head CI pending. No physical OPPO A5 CPH2727 or iOS device acceptance is claimed. Values requiring device measurement remain PROVISIONAL in P1-004-A.

## 1. Authentication and onboarding

| Screen | Role / authorization | Primary actions | Data source | Accessibility obligations | Back behaviour |
|---|---|---|---|---|---|
| S-01 Splash `AUTH-SPLASH` | None; session probe only | None — no skip affordance | Local token presence → `GET /v1/me` | Progress announced once after 300 ms; no focus trap | Exits the app |
| S-02 Welcome `AUTH-WELCOME` | Public | Carousel swipe/dots, Create account, Sign in | Static localisation files | Carousel as `tablist`; 48dp dots; auto-advance off | Exits the app |
| S-03 Sign up `AUTH-SIGNUP` | Public | Submit, show/hide password, policy links, go to Sign in | Form → `POST /v1/auth/register` | Field errors via `aria-describedby`; focus moves to first error | Returns to Welcome; typed values preserved 60 s |
| S-04 Verify code `AUTH-VERIFY` | Public, post-registration session | Enter 6-digit code, resend with cooldown, change identifier | `POST /v1/auth/verify` | `autocomplete="one-time-code"`; countdown announced politely | Back to Sign up; the code is invalidated |
| S-05 Sign in `AUTH-LOGIN` | Public | Submit, show/hide password, forgot password, create account | `POST /v1/auth/login` | Toggle state announced; generic credential error announced once, never per keystroke | Back to Welcome; fields preserved |
| S-06 Password recovery `AUTH-RECOVER` | Public | Request reset, submit token + new password, resend | `POST /v1/auth/recover`, `POST /v1/auth/reset` | Single-field focus order; success announced | Back to Sign in |
| S-07 Profile setup `AUTH-PROFILE-SETUP` | Authenticated, incomplete profile | Set display name, handle, avatar; skip optional; continue | `PATCH /v1/me/profile`, media upload | Avatar alt-text field; handle validation announced | Back to verification; not skippable once a handle is claimed |

## 2. Home, Discover and social

| Screen | Role / authorization | Primary actions | Data source | Accessibility obligations | Back behaviour |
|---|---|---|---|---|---|
| S-08 Home feed `HOME-FEED` | Authenticated | Scroll, react, comment, share, save, open profile/product | `GET /v1/feed` (cursor) | List semantics; every item action labelled; reduce-motion disables autoplay | Returns with scroll position restored |
| S-09 Home search entry `HOME-SEARCH-ENTRY` | Authenticated | Focus input, submit query, open suggestion | `GET /v1/search/suggest` | Combobox pattern with `aria-expanded` | Returns to feed |
| S-10 Discover hub `DISC-HUB` | Authenticated | Switch people / trends / video / marketplace entry | `GET /v1/discover/*` | `tablist` with arrow-key movement | Back to Home |
| S-11 Discover people `DISC-PEOPLE` | Authenticated | Search people, follow/unfollow, open profile | `GET /v1/discover/people` | Follow button exposes `aria-pressed` | Back to Discover hub; query preserved |
| S-12 Discover trends `DISC-TRENDS` | Authenticated | Open trend, follow topic | `GET /v1/discover/trends` | Trends exposed as links; counts read as text | Back to Discover hub |
| S-30 Post detail `HOME-POST` | Authenticated | React, comment, share, save, report, open author | `GET /v1/posts/{id}` | Correct heading order; media alt text | Back to feed with position restored; deleted post shows a tombstone |
| S-31 Comments sheet `HOME-POST-COMMENTS` | Authenticated | Post comment, reply, like, delete own, report | `GET/POST /v1/posts/{id}/comments` | Modal focus trap; labelled close; keyboard submit | Closes the sheet; unsent draft retained |
| S-32 Short video `DISC-VIDEO` | Authenticated | Swipe, react, comment, share, mute | `GET /v1/video/feed` | Captions required; pause control; no autoplay audio under reduce-motion | Returns to the originating tab |

## 3. Marketplace — buyer

| Screen | Role / authorization | Primary actions | Data source | Accessibility obligations | Back behaviour |
|---|---|---|---|---|---|
| S-13 Marketplace home `MKT-HOME` | Authenticated | Open category, search, open product, open shop | `GET /v1/marketplace/home` | Compact cards; price read with currency | Back to Discover |
| S-14 Category browse `MKT-CATEGORY` | Authenticated | Filter, sort, open product | `GET /v1/marketplace/products?category` | Filter chips expose `aria-pressed` | Back to Marketplace home; filters preserved |
| S-15 Search results `MKT-SEARCH` | Authenticated | Query, filter, sort, open product | `GET /v1/marketplace/search` | Result count announced | Back; query preserved |
| S-16 Product detail `MKT-PRODUCT` | Authenticated | Gallery, variant select, save, message seller, report | `GET /v1/products/{id}` | Keyboard-navigable gallery; variants as `radiogroup`; **no purchase CTA while payment is gated** | Returns to origin with filters intact |
| S-17 Shop storefront `MKT-SHOP` | Authenticated | Follow shop, browse listings, message seller | `GET /v1/shops/{id}` | Shop header heading level; follow exposes `aria-pressed` | Returns to origin |
| S-23 Saved items `MKT-SAVED` | Authenticated | Open, unsave, filter | `GET /v1/saved` | Unsave labelled with the item name | Returns to origin |
| S-24 Cart `MKT-CART` **GATED** | Authenticated | View saved-for-later only | Gate notice; no prices or totals | Gate notice announced; no disabled form trap | Back to product |
| S-25 Checkout `MKT-CHECKOUT` **GATED** | Authenticated | None — blocked with explanation | Gate notice | No focusable dead controls | Back to cart |
| S-26 Order detail `MKT-ORDER` **GATED** | Authenticated | Open Messages only | Gate notice | Gate notice announced once | Back to origin |

## 4. Marketplace — seller

| Screen | Role / authorization | Primary actions | Data source | Accessibility obligations | Back behaviour |
|---|---|---|---|---|---|
| S-18 Seller Centre `MKT-SELLER-CENTRE` | Seller | Open listings, orders, onboarding | `GET /v1/seller/summary` | Metrics as text, never colour alone | Back to Marketplace |
| S-19 Seller listings `MKT-SELLER-LISTINGS` | Seller, own listings | Filter by status, edit, pause, create | `GET /v1/seller/listings` | Status conveyed as text plus icon | Back to Seller Centre |
| S-20 Listing editor `MKT-SELLER-LISTING-EDIT` | Seller, owns the listing | Add media, set price/stock/variants, save draft, publish | `POST/PATCH /v1/seller/listings` | Required-field errors linked; upload progress announced | Confirms discard; draft saved |
| S-21 Seller orders `MKT-SELLER-ORDERS` **GATED** | Seller | Open Messages only | Gate notice; no counts or revenue | Gate notice announced; no fake table | Back to Seller Centre |
| S-22 Seller onboarding `MKT-SELLER-ONBOARD` | Authenticated, becoming seller | Accept terms, submit business details, upload documents, track status | `POST /v1/seller/onboarding` | Step progress announced; document errors linked | Preserves the current step |

## 5. Create and Messaging

| Screen | Role / authorization | Primary actions | Data source | Accessibility obligations | Back behaviour |
|---|---|---|---|---|---|
| S-27 Create compose `CRT-COMPOSE` | Authenticated | Capture/pick media, add caption, next, discard | Local media → `POST /v1/media` | Camera permission rationale; 48dp shutter | Confirms discard |
| S-28 Create publish `CRT-PUBLISH` | Authenticated | Edit, add alt text, set audience, publish, save draft | `POST /v1/posts` | Publish progress announced | Draft retained on failure |
| S-29 Drafts `CRT-DRAFTS` | Authenticated | Open, delete, resume | Local drafts; `GET /v1/drafts` | Delete requires confirmation | Back to Create |
| S-33 Conversation list `MSG-LIST` | Authenticated, participant only | Open thread, new message, search | `GET /v1/conversations` | Unread count included in the accessible label | Returns to the Messages tab |
| S-34 Conversation `MSG-THREAD` | Authenticated, participant only | Send, attach, voice note, react, report | WebSocket plus `GET /v1/conversations/{id}` | New-message announcement; keyboard send | Back to list with position; offline shows a queued indicator, never a false "sent" |
| S-35 Message requests `MSG-REQUESTS` **R2** | Authenticated | Accept, decline, block, report | `GET /v1/message-requests` | Sender context shown before any accept | Back to conversation list |
| S-36 New message `MSG-NEW` | Authenticated | Search people, select, start | `GET /v1/people/search` | Multi-select labels announced | Back to conversation list |

## 6. Me, notifications and identity

| Screen | Role / authorization | Primary actions | Data source | Accessibility obligations | Back behaviour |
|---|---|---|---|---|---|
| S-37 Me hub `ME-HUB` | Authenticated | Open profile, settings, identities, wallet, saved | `GET /v1/me` | Section headings in order | Returns to the Me tab |
| S-38 Own profile `ME-PROFILE` | Authenticated | Edit, share, open posts/shop | `GET /v1/me/profile` | Avatar alt text | Back to Me |
| S-39 Edit profile `ME-EDIT` | Authenticated | Change fields, avatar, save | `PATCH /v1/me/profile` | Errors linked; save state announced | Confirms discard |
| S-40 Settings `ME-SETTINGS` | Authenticated | Open privacy, notifications, security, language, appearance, delete | Static plus `GET /v1/me` | Grouped list headings | Back to Me |
| S-41 Privacy settings `ME-PRIVACY` | Authenticated | Toggle discoverability, message requests, read receipts | `GET/PATCH /v1/me/privacy` | Switches expose `aria-checked` | Back to Settings; changes saved immediately |
| S-42 Notification settings `ME-NOTIFICATIONS` | Authenticated | Toggle per channel | `GET/PATCH /v1/me/notifications` | Switch labels | Back to Settings |
| S-43 Account security `ME-SECURITY` | Authenticated | Change password, view sessions, revoke a session, enable step-up | `GET /v1/me/sessions` | Destructive actions confirmed | Back to Settings |
| S-44 Blocked accounts `ME-BLOCKED` | Authenticated | Unblock | `GET/DELETE /v1/blocks` | Unblock confirmed | Back to Privacy |
| S-45 Appearance `ME-SETTINGS-APPEARANCE` **R2 (OD-39)** | Authenticated | Select theme | Local plus `PATCH /v1/me/preferences` | Radio group; honours the OS setting | Back to Settings |
| S-46 Language `ME-LANGUAGE` | Authenticated | Select English / Hausa / Igbo / Yoruba, preview | Local plus `PATCH /v1/me/locale` | Language names written in their own script | Back to Settings; applies immediately |
| S-47 Notifications centre `NTF-CENTRE` | Authenticated | Open deep link, mark read, mute | `GET /v1/notifications` | Unread state announced | Returns to origin |
| S-51 Business profile `BUS-PROFILE` | Authenticated business owner | Switch identity, edit, open shop | `GET /v1/businesses/{id}` | Identity badge labelled | Back to Me |
| S-52 Identity and role switch `ME-IDENTITIES` | Authenticated | Switch personal / business | `GET /v1/me/identities` | New identity announced after switching | Back to Me |
| S-58 Delete account `ME-DELETE` | Authenticated | Confirm with password, choose grace period, cancel | `POST /v1/me/delete` | Destructive confirmation announced; no dark pattern | Back to Settings |

## 7. Wallet, AI and platform

| Screen | Role / authorization | Primary actions | Data source | Accessibility obligations | Back behaviour |
|---|---|---|---|---|---|
| S-49 Wallet `WAL-HOME` **GATED — hidden in R1** | None in R1 | None — no Wallet entry or screen | No Wallet API call; server capability false | No Wallet surface; generic unavailable response for direct links | Return to previous valid route |
| S-50 Wallet activity `WAL-ACTIVITY` **GATED — hidden in R1** | None in R1 | None — no ledger, receipt or history | No Wallet API call; server capability false | No Wallet surface; generic unavailable response for direct links | Return to previous valid route |
| S-48 AI Assistant `AI-ASSISTANT` | Authenticated | Ask, confirm a proposed action, clear, report output | `POST /v1/ai/chat` (server-authoritative) | Streaming output announced politely; visible stop control | Returns to origin; no action executes without explicit confirmation |
| S-53 Report flow `SAF-REPORT` | Authenticated | Choose reason, add detail, submit, optionally block | `POST /v1/reports` | Reason as `radiogroup`; confirmation announced | Returns to origin and shows the report reference |
| S-54 Moderation queue `ADM-MODERATION` | Moderator | Review, decide, escalate, add a note | `GET /v1/admin/moderation` | Decision requires confirmation; severity not colour-only | Back to admin home; every action is audited |
| S-55 Admin user detail `ADM-USER` | Admin | View, restrict, restore, view audit trail | `GET /v1/admin/users/{id}` | Privileged actions behind a confirmation dialog | Back to search results, preserved |
| S-56 Admin audit log `ADM-AUDIT` | Admin | Filter, inspect entry, export | `GET /v1/admin/audit` | Table semantics; timestamps readable | Back to admin home |
| S-57 Legal and policy reader `GLO-LEGAL` | Public | Scroll, open section anchors, download | Static bundled documents | Heading anchors; works offline | Returns to origin |
| S-59 Error / not-found / offline shell `GLO-ERROR` | Any | Retry, go home, contact support | Error code plus connectivity state | Error announced once; focus moves to the heading | Safe back to the last valid screen |

## 8. Verification

`scripts/phase1_validate.py` asserts that every one of the 59 screens appears in this addendum
with a non-empty role, actions, data source, accessibility and Back value, that P1-004-B links
to this file, and that the screen count in both documents matches. This is a completeness check
of written specification only; it is not evidence of rendered UI.


## Phase 2 implementation status update — 2026-12-12

S-42 Notification settings / ME-021 now has an initial native implementation in draft PR #59. The route is the approved Me settings subroute and not a sixth tab. Exact-head CI is pending. The current provider is disabled, so push permission and device-token registration remain unavailable; quiet-hours values are stored but not enforced until a scheduler exists. The OPPO A5 and iOS physical-device, screen-reader and large-text acceptance gates remain NOT RUN.
