# FYNX 2.0 — P1-002 Buildable Specifications (F): Platform Services

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** NTF-001..003 (3), SRCH-001..003 (3), GLO-001..002 (2), REL-001 (1), OBS-001..002 (2) = **11 Feature Register IDs**
**Template:** `P1-002-TEMPLATE-AND-CONVENTIONS.md`

These are the features no user asks for and every user feels. Two of them carry release-gating obligations
rather than conveniences: GLO-001 (currency/money correctness) and REL-001 (offline and recovery). The
localization requirement for Hausa, Igbo and Yoruba is a **product requirement**, not a translation nice-to-
have, and GLO-002 is specified accordingly.

---

## NTF-001 — Notification centre, in-app and push delivery

**Disposition:** CORE

**1. Problem and value.** Value: a user learns that someone replied, that an order moved, or that a message
arrived, without polling every screen.

**2. Personas and permissions.** All signed-in users. Business notifications follow the business context
(BIZ-002) so a seller staff member sees only what their role permits.

**3. Entry points and placement.** Bell on Home with an unread badge; `Me → Notifications`; push
notifications; the notification list is a destination, not a tab (five-tab rule).

**4. Primary journey.** An event occurs → a notification is created for the recipient → push is delivered if
permitted → the user opens the list → taps an item → lands on the exact target with context restored
(NTF-003).

**5. Alternate and connected journeys.** Push permission denied → in-app badge still works; app killed →
push delivered by the OS; app foregrounded on the target already → no duplicate push shown; the target was
deleted → the item opens an explanatory state rather than a dead screen; a user returns after a week → the
list is grouped by day with unread first, not an unbounded wall.

**6. Sections, controls and actions.** Grouped list (Today / This week / Earlier), unread emphasis, per-item
actor, target, and time; "Mark all read"; per-category mute link to NTF-002; pull to refresh; empty state.

**7. States.** *Loading:* skeleton rows. *Empty:* explains what will appear here. *Success:* grouped list with
accurate unread counts. *Validation:* n/a. *Failure:* cached list with an error banner and retry. *Offline:*
last-known list, marked stale, with no false unread count. *Retry:* manual and automatic on reconnect.
*Disabled:* if notifications are disabled by policy, the entry point is hidden.

**8. Client state vs server authority.** The server owns notification records, unread counts and read state.
The client never decrements a count optimistically in a way that can drift — the count is re-read on open and
on resume.

**9. API contracts (proposed).**
`GET /v1/notifications?cursor=` → `200 {items[{id, type, actor?, target{type, id}, createdAt, readAt}],
unreadCount, nextCursor}`
`POST /v1/notifications/read` → `{ids[]}` → `204`
`POST /v1/notifications/read-all` → `204`
`POST /v1/devices/push-tokens` → `{token, platform}` → `204`

**10. Data entities.** `Notification` (id, userId, type, actorId?, targetType, targetId, payload, createdAt,
readAt), `PushToken` (userId, token, platform, lastSeenAt, invalidatedAt), `NotificationPreference` (NTF-002).

**11. Auth, authorization, privacy, consent.** A user reads only their own notifications; a notification
payload never contains data the user cannot open. Push payloads carry **no sensitive content** — a generic
string plus an opaque reference, so a lock-screen preview cannot leak a private message or a financial amount.

**12. Notifications, deep links, analytics, audit, moderation.** Self-referential by nature. Deep link
`/n/{id}`. Analytics: open rate by type, tap-through. Audit: no per-notification audit needed; delivery failures
are logged. Moderation: notification types are fixed by code, never user-authored.

**13. Idempotency, concurrency, abuse, recovery.** Notification creation is idempotent per (type, actor,
target, recipient, dedupe window) so a retry or a double event does not produce two rows (see NTF-003). Read
state updates are idempotent. Fan-out is bounded: a post with a very large audience must not create an
unbounded write burst. Abuse: notification spam through repeated actions is throttled at the source.

**14. Dependencies and providers.** NTF-002, NTF-003, MSG-004, SOC-002, MKT-006, SAF-001, BIZ-002, REL-001.
Push requires a platform push service (APNs/FCM) — **credentials are not yet provisioned** (OD-24).

**15. Disposition.** CORE. In-app centre is CORE and independently shippable; **push delivery is conditional on
push credentials**, and the app must degrade to in-app-only rather than shipping a broken permission flow.

**16. Acceptance criteria.** AC-NTF001a: unread count matches the server after open, resume and read.
AC-NTF001b: a push payload contains no message body, amount or personal detail. AC-NTF001c: tapping a
notification opens the exact target with context. AC-NTF001d: a deleted target opens an explanatory state.
AC-NTF001e: with push credentials absent, the app works in-app-only and does not prompt for permission it
cannot honour. AC-NTF001f: duplicate events produce one notification.

**17. Test evidence.** Unit: dedupe key, unread count. Integration: event → notification → read. E2E: tap
through to target. Security: payload content inspection. Status: **NOT RUN**.

---

## NTF-002 — Notification preferences and channel control

**Disposition:** CORE

**1. Problem and value.** Value: a user decides what reaches them and how, which is the difference between
notifications being useful and being switched off entirely.

**2. Personas and permissions.** All users for their own preferences; business owners set shop defaults that
staff may override within policy.

**3. Entry points and placement.** `Me → Settings → Notifications`; a "mute this type" affordance from any
notification item.

**4. Primary journey.** User opens preferences → sees categories (messages, social, marketplace, orders,
security, product updates) → toggles push/in-app per category → changes apply immediately.

**5. Alternate and connected journeys.** Muting a conversation (MSG-002-scope) vs muting a category; security
notifications that **cannot** be muted (password change, new device, withdrawal) are shown as locked with an
explanation; OS-level permission is denied after an in-app toggle is on → a clear reconciliation message
linking to OS settings.

**6. Sections, controls and actions.** Category list with per-channel toggles, locked security rows,
per-conversation mute list, quiet hours, reset to defaults.

**7. States.** *Loading:* skeleton. *Empty:* n/a (categories always exist). *Success:* toggles persist and are
confirmed by the server. *Validation:* n/a. *Failure:* toggle reverts with an error — never a silent no-op.
*Offline:* toggles disabled with an explanation (a locally-toggled preference that silently fails to save is
worse than a disabled control). *Retry:* on reconnect. *Disabled:* locked rows show a lock and reason.

**8. Client state vs server authority.** The server is authoritative and filters at creation time, so a
disabled channel means no record is delivered — not a client-side filter.

**9. API contracts (proposed).**
`GET /v1/notification-preferences` → `200 {categories[{key, inApp, push, locked, lockReason?}], quietHours}`
`PATCH /v1/notification-preferences` → `{updates[{key, inApp?, push?}]}` → `200 {preferences}` |
`403 locked_category`

**10. Data entities.** `NotificationPreference` (userId, category, inApp, push, updatedAt),
`LockedCategory` (constant set: security, account, financial).

**11. Auth, authorization, privacy, consent.** Only the user edits their own preferences. Security categories
are locked server-side; a client cannot enable or disable them by calling the API directly. Quiet hours are
stored in the user's timezone (GLO-001).

**12. Notifications, deep links, analytics, audit, moderation.** No notifications. Audit: preference changes for
locked-category attempts. Analytics: mute rate by category — a signal that a category is over-notifying.

**13. Idempotency, concurrency, abuse, recovery.** Preference writes are idempotent and last-write-wins per
category with a server timestamp; concurrent edits from two devices converge. Abuse: n/a.

**14. Dependencies and providers.** NTF-001, GLO-001, ID-002, BIZ-002.

**15. Disposition.** CORE.

**16. Acceptance criteria.** AC-NTF002a: a disabled category produces no push and no in-app record.
AC-NTF002b: security notifications cannot be muted through the UI or the API. AC-NTF002c: a failed save reverts
the toggle visibly. AC-NTF002f: concurrent edits from two devices converge to one server state.

**17. Test evidence.** Unit: locked-category rejection, filter-at-creation. Integration: toggle → event →
no notification. Status: **NOT RUN**.

---

## NTF-003 — Deep links, routing and notification payload contract

**Disposition:** CORE

**1. Problem and value.** Value: every notification and every shared link lands somewhere correct, with the
right context, or explains why it cannot. This is the connective tissue between NTF-001, MSG-004 and the
route registry in P1-003.

**2. Personas and permissions.** All users; authorisation is evaluated **at the destination**, not at the link.

**3. Entry points and placement.** Push taps, universal/app links, in-app notification items, shared links from
outside the app, and the router itself.

**4. Primary journey.** A link arrives → the app resolves it to a route → authorisation is checked → the target
opens with context restored → Back returns to a sensible parent, not to the link.

**5. Alternate and connected journeys.** Unauthenticated link → authentication first, then the original target
(auth-interrupted continuation); unauthorised → a clear "you do not have access" with a safe route; deleted
target → "no longer available" with a parent route; malformed link → Home with a non-blocking notice, never a
crash; link to a gated feature while the gate is closed → an explanatory state, never a half-built screen.

**6. Sections, controls and actions.** No visible chrome of its own; the contract is the mapping table (P1-003).

**7. States.** *resolving*, *authenticated_required*, *authorised*, *unauthorised*, *target_missing*,
*gate_closed*, *malformed*. Each has a defined screen outcome.

**8. Client state vs server authority.** The client resolves the route; the server enforces authorisation on
the underlying resource. A client that trusts a link's claim of access is a security bug.

**9. API contracts (proposed).** `GET /v1/resolve?link=` → `200 {route, params, authorised, reason?}` for
externally-generated links; internal navigation needs no call.

**10. Data entities.** `NotificationPayload` (type, targetType, targetId, version) — versioned so an app update
can still route an older payload. `DeepLinkRecord` (for analytics only).

**11. Auth, authorization, privacy, consent.** Links never contain a token that grants access; they contain an
identifier that the server authorises against the session. A link to a private resource is not a capability.

**12. Notifications, deep links, analytics, audit, moderation.** This ID *is* the deep-link contract. Analytics:
resolution failures by type — the honest measure of routing quality. Audit: none by default.

**13. Idempotency, concurrency, abuse, recovery.** Resolution is pure and idempotent. Abuse: link enumeration is
rate-limited and unauthorised attempts are counted per user. Recovery: an unknown payload version routes to a
safe parent rather than failing.

**14. Dependencies and providers.** NTF-001, P1-003 route registry, MSG-004, MKT-010, SAF-001, GLO-001.

**15. Disposition.** CORE.

**16. Acceptance criteria.** AC-NTF003a: every notification type has a defined target and a defined
unauthorised outcome. AC-NTF003b: an unauthenticated deep link continues to its target after login.
AC-NTF003c: an unauthorised deep link never reveals whether the resource exists. AC-NTF003d: a malformed link
never crashes the app. AC-NTF003e: Back from a deep-linked screen goes to a parent, not out of the app.

**17. Test evidence.** Unit: resolution table exhaustiveness (every type covered). Integration: auth-interrupted
continuation. Security: unauthorised access attempt via crafted link. Status: **NOT RUN**.

---

## SRCH-001 — Universal search

**Disposition:** CORE

**1. Problem and value.** Value: one search box finds people, posts, products, shops and (own) messages
without the user guessing which tab to look in.

**2. Personas and permissions.** All users. Results are filtered by visibility: a private profile's posts are
not searchable; a blocked user's content is excluded; messages are searched only in the searcher's own
conversations.

**3. Entry points and placement.** Search icon on Home and Discover; Discover's primary field; a deep link
`/search?q=`.

**4. Primary journey.** User types → suggestions appear as they type → results are grouped by type with counts
→ tapping a group narrows to that type → tapping a result opens it.

**5. Alternate and connected journeys.** No results → suggestions of what to try and nearby categories;
partial query → recent searches and trends; search from a product context → scoped to the shop; search while
offline → recent searches only, with a clear "search needs a connection" state.

**6. Sections, controls and actions.** Search field with clear control, recent searches (clearable), trend
list, grouped results, type filter chips, sort, empty and error states.

**7. States.** Standard eight; plus *typing* (debounced, cancellable) and *stale query* (a slower earlier
response must never overwrite a newer one).

**8. Client state vs server authority.** Server ranks and filters. The client must cancel superseded requests —
out-of-order responses showing results for an old query is a real, common defect and is called out as an
acceptance criterion.

**9. API contracts (proposed).**
`GET /v1/search?q=&type=&cursor=&scope=` → `200 {groups[{type, total, items[]}], nextCursor, queryId}`
`GET /v1/search/suggest?q=` → `200 {suggestions[{text, type}]}`
`GET /v1/search/recent` / `DELETE /v1/search/recent` → recent queries.

**10. Data entities.** `SearchQuery` (analytics, not user-facing), `RecentSearch` (userId, query, at),
`SearchIndex` (derived, rebuildable). No search result is authoritative data — it points at the entity.

**11. Auth, authorization, privacy, consent.** Every result is filtered by the viewer's authorisation at query
time. Private messages are searchable only by their participants. Search queries are personal data (CMP-002)
and are not shared across users. Blocking (SAF-001) applies to search results in both directions.

**12. Notifications, deep links, analytics, audit, moderation.** Deep link `/search?q=`. Analytics: query
success rate (a result was opened), zero-result queries — the most useful product signal in the app.
Moderation: prohibited queries are not blocked but their results are moderated; search is not a surveillance
surface and query logs are retention-limited.

**13. Idempotency, concurrency, abuse, recovery.** Queries are read-only and idempotent. Abuse: rate limits,
scraping detection, and enumeration resistance. Recovery: index unavailability degrades to a smaller result set
with a notice, not an error page.

**14. Dependencies and providers.** SRCH-002, SRCH-003, SOC-001, MKT-002, MSG-002, SAF-001, GLO-001, OBS-002.

**15. Disposition.** CORE.

**16. Acceptance criteria.** AC-SRCH001a: a blocked user's content never appears in results. AC-SRCH001b: a
private profile's content is not searchable. AC-SRCH001c: a slow response for an old query never replaces
newer results. AC-SRCH001d: messages appear only for their participants. AC-SRCH001e: zero-result queries
produce guidance, not a blank screen.

**17. Test evidence.** Unit: visibility filtering, query cancellation. Integration: cross-type search.
Security: blocked-user and private-profile leakage tests. Status: **NOT RUN**.

---

## SRCH-002 — Marketplace search, filters, sort and recommendations

**Disposition:** CORE

**1. Problem and value.** Value: a buyer finds a specific product among many, and can narrow by the attributes
that actually matter — price, condition, location, category, seller rating.

**2. Personas and permissions.** All users; sellers see their own listings in results like anyone else.

**3. Entry points and placement.** Discover → Marketplace → search field; MKT-002 filters; a category chip from
MKT-001.

**4. Primary journey.** Query or category → results grid → apply filters (price range, condition, location,
category, availability) → sort (relevance, newest, price) → open a product.

**5. Alternate and connected journeys.** Zero results → relax-a-filter suggestions rather than a dead end;
filter combination that cannot match → the count shows zero **before** applying, with a clear control to
reset; saved search (R2); results change while browsing → pagination is stable and does not duplicate items.

**6. Sections, controls and actions.** Search field, filter sheet with applied-filter chips, sort control,
results grid (MKT-003 card contract), result count, reset, pagination.

**7. States.** Standard eight; plus *applying filters* (results dimmed, not blanked) and *no results for this
combination* with the relax action.

**8. Client state vs server authority.** Server filters, sorts and paginates. Price filtering uses the
server-side numeric price, never a client-parsed string. Currency is fixed per request (GLO-001).

**9. API contracts (proposed).**
`GET /v1/market/products?q=&category=&priceMin=&priceMax=&condition=&location=&sort=&cursor=` →
`200 {items[ProductCard], total, facets[], nextCursor}`
Facets are returned so the UI can show counts before applying.

**10. Data entities.** `ProductSearchDoc` (derived index: productId, title, category, price{amount,currency},
condition, location, availability, sellerRating, mediaRefs[]), rebuildable from `Product`.

**11. Auth, authorization, privacy, consent.** Only published, available listings appear. Removed or
unpublished listings are excluded immediately (not on a delay). Seller location is shown at the granularity the
seller chose, never an exact address. Blocking applies.

**12. Notifications, deep links, analytics, audit, moderation.** Deep link `/market/search?q=`. Analytics:
filter usage, zero-result rate by filter combination, conversion to product view. Moderation: prohibited
listings are excluded from the index on removal.

**13. Idempotency, concurrency, abuse, recovery.** Read-only and idempotent. Pagination is cursor-based and
stable under insertion. Abuse: scraping detection, query rate limits. Recovery: index lag must be bounded and
monitored; a newly published listing appearing late is a monitored defect, not an accepted behaviour.

**14. Dependencies and providers.** MKT-002, MKT-003, MKT-001, MKT-010, SRCH-001, SRCH-003, SAF-001, GLO-001,
OBS-002.

**15. Disposition.** CORE.

**16. Acceptance criteria.** AC-SRCH002a: filters and sort are applied server-side and are stable across pages.
AC-SRCH002b: a removed listing disappears from search immediately. AC-SRCH002c: facet counts match the results
they filter. AC-SRCH002d: price filtering is numeric and currency-consistent. AC-SRCH002e: zero results offer a
relax path. AC-SRCH002f: pagination never duplicates or skips an item.

**17. Test evidence.** Unit: filter/sort composition, cursor stability. Integration: publish/remove → index
freshness. Status: **NOT RUN**.

---

## SRCH-003 — Trends, people, creators and category discovery

**Disposition:** CORE

**1. Problem and value.** Value: a user with no specific query still finds something worth their time — which
is the whole point of a discovery surface.

**2. Personas and permissions.** All users; trends are computed from permitted, non-sensitive signals only.

**3. Entry points and placement.** Discover's secondary sections: Trends, People to follow, Creators, Categories.

**4. Primary journey.** User opens Discover → sees trends with a short explanation of why each is trending →
taps a trend to see its posts → can follow a person or creator from a compact card.

**5. Alternate and connected journeys.** A trend has too little data → it is not shown rather than shown with
one post; a followed person's content changes ranking immediately; cold-start user sees categories instead of a
weak personalised list.

**6. Sections, controls and actions.** Trend list with rank and a one-line reason, people/creator cards with
follow, category grid, "see all" per section.

**7. States.** Standard eight; plus *insufficient data* (section hidden) and *cold start*.

**8. Client state vs server authority.** Server computes trends and ordering with a recorded window and method.
The client never derives a trend from cached counts.

**9. API contracts (proposed).**
`GET /v1/discover/trends?window=24h` → `200 {items[{topic, rank, reason, postCount, sampleMedia[]}]}`
`GET /v1/discover/people?cursor=` → `200 {items[{userId, displayName, avatar, verified, reason}]}`
`GET /v1/discover/categories` → `200 {items[{categoryId, name, media, productCount}]}`

**10. Data entities.** `Trend` (topic, window, rank, score, computedAt, method), `FollowSuggestion`
(userId, suggestedId, reason, score), `Category` (MKT-001).

**11. Auth, authorization, privacy, consent.** Trends never aggregate from private messages or private
accounts. A person appears as a suggestion only if their profile is public and they have not opted out of
discovery (a real setting, not an assumption). Blocked users never appear.

**12. Notifications, deep links, analytics, audit, moderation.** Deep link `/discover/trends/{topic}`.
Analytics: trend click-through, follow rate from suggestions. Moderation: trends must not amplify reported or
removed content; a topic dominated by policy-violating posts is suppressed.

**13. Idempotency, concurrency, abuse, recovery.** Trend computation is a scheduled job with a recorded method
and window; recomputation is idempotent per window. Abuse: trend manipulation (coordinated posting) is detected
and suppressed rather than rewarded.

**14. Dependencies and providers.** SOC-001, SOC-002, SOC-003, SRCH-001, SRCH-002, MKT-001, SAF-001, SAF-003,
AI-004 (R2, for personalisation).

**15. Disposition.** CORE (non-personalised). Personalised ranking is LATER (AI-004).

**16. Acceptance criteria.** AC-SRCH003a: a trend is never derived from private content. AC-SRCH003b: a section
with insufficient data is hidden, not shown thin. AC-SRCH003c: blocked and opted-out users never appear as
suggestions. AC-SRCH003d: the trend method and window are recorded with each computation. AC-SRCH003e: a
suppressed topic stays suppressed for its window.

**17. Test evidence.** Unit: aggregation exclusions, suggestion eligibility. Integration: scheduled recompute
idempotency. Security: private-content leakage into trends. Status: **NOT RUN**.

---

## GLO-001 — Localization, language, currency, time and number formatting

**Disposition:** CORE · **Release-gating**

**1. Problem and value.** Value: a Nigerian user reads the app in Hausa, Igbo or Yoruba, sees ₦ with correct
grouping, and sees times in their own timezone. This is a stated product requirement, not a nicety, and it is
also a **money-correctness** requirement: a misformatted amount is a financial defect.

**2. Personas and permissions.** All users; language and timezone are per-user settings, independent of each
other.

**3. Entry points and placement.** Onboarding language selection (with a visible skip and a later change in
`Me → Settings → Language`); device-language detection as the default; currency is **not** a user preference —
it follows the market/listing (P1-001 market decision).

**4. Primary journey.** First launch detects device locale → offers the supported languages → the app renders
in the chosen language → dates, numbers and money are formatted per locale → the user can change language
without losing session or draft state.

**5. Alternate and connected journeys.** A language with partial translation coverage → untranslated strings
fall back to English **visibly consistently**, never mixed mid-sentence in a way that changes meaning; RTL is
not in scope for the launch languages but the layout must not hard-code left/right where start/end is meant; a
user changes timezone → times re-render, stored timestamps are unaffected.

**6. Sections, controls and actions.** Language picker with native names (Hausa, Igbo, Yoruba, English),
timezone picker, number/date preview, currency display policy note.

**7. States.** Standard eight; plus *partial coverage* (a per-language coverage indicator in the admin view, not
shown as a broken UI to users).

**8. Client state vs server authority.** The server stores the user's locale and returns localized content
where it is server-generated (notification text, emails, error messages with user-facing copy). Money and
timestamps are always transmitted as **amount in minor units + ISO currency code** and **UTC ISO-8601**;
formatting happens at render. The client never sends a formatted money string to the server.

**9. API contracts (proposed).**
`PATCH /v1/users/me/locale` → `{language, timezone}` → `200 {locale}`
All money in payloads: `{amount: integer_minor_units, currency: "NGN"}`. All times: `"2026-12-09T14:24:07Z"`.
`GET /v1/i18n/{language}` → `200 {version, strings}` (or bundled at build; the contract is the same).

**10. Data entities.** `UserLocale` (userId, language, timezone, updatedAt), `TranslationBundle` (language,
version, coverage), `Money` (amountMinor, currency) — a value type used everywhere, never a float.

**11. Auth, authorization, privacy, consent.** Language choice is personal data in the weak sense and is not
shared. Timezone is used for quiet hours (NTF-002) and display, not for tracking.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications are rendered in the recipient's
language at send time and re-rendered on read where possible. Analytics: language distribution, coverage gaps.
Audit: n/a. Moderation: moderated text must be reviewable in the original language, with translation as an aid
— **never** as the sole basis for a moderation decision.

**13. Idempotency, concurrency, abuse, recovery.** Locale updates are idempotent. Money arithmetic is integer
minor units end-to-end; a float anywhere in the money path is a defect (testable by a lint/type rule).
Rounding follows one documented rule used everywhere (MKT-012).

**14. Dependencies and providers.** Used by every feature. Depends on the P1-001 market/currency decision
(OD-01) and on translation supply for Hausa/Igbo/Yoruba (OD-25: who translates, and is it reviewed by a native
speaker? Machine translation alone is not acceptable for legal, financial or safety copy).

**15. Disposition.** CORE and **release-gating**. R1 may not ship with money formatting that is wrong, or with
a language picker that offers a language whose critical paths (auth, payment, safety, legal) are untranslated.

**16. Acceptance criteria.** AC-GLO001a: money is integer minor units on the wire and formatted only at render.
AC-GLO001b: no floating-point arithmetic exists in any money path. AC-GLO001c: timestamps are stored and
transmitted in UTC and rendered in the user's timezone. AC-GLO001d: switching language preserves session,
draft and navigation state. AC-GLO001e: a language is only offered when its critical-path coverage meets the
agreed threshold, or the picker states coverage honestly. AC-GLO001f: ₦ grouping and decimal conventions match
the documented rule for NGN. AC-GLO001g: no layout hard-codes left/right where start/end is intended.

**17. Test evidence.** Unit: money formatting for NGN, date formatting per timezone, integer-only arithmetic
check. Integration: locale change preserves state. E2E: onboarding language → app renders → change language →
state preserved. Status: **NOT RUN**.

---

## GLO-002 — Language coverage for Hausa, Igbo, Yoruba (translation and content governance)

**Disposition:** CORE · **Release-gating** for the languages that are offered

**1. Problem and value.** Value: the three Nigerian languages are actually usable, not a marketing claim. This
ID exists separately from GLO-001 because the *technical* localization plumbing and the *content* are different
problems with different owners, and conflating them is how apps end up with a language picker that switches
five strings.

**2. Personas and permissions.** All users; translation contributors and reviewers are a content role
(ADM-002-adjacent), not engineering.

**3. Entry points and placement.** Same as GLO-001; this ID governs what is behind the picker.

**4. Primary journey.** A string is added → it enters a translation queue with context and a screenshot → a
translator translates → a native reviewer approves → it ships in a bundle version → coverage is measured per
screen and per language.

**5. Alternate and connected journeys.** A string changes in English → its translation is invalidated and the
screen shows the English string rather than a stale translation (never a silent mismatch); an urgent safety
string is translated first; a language falls below the coverage threshold → the picker marks it as partial.

**6. Sections, controls and actions.** No user-facing surface beyond the picker; internal: translation queue,
review workflow, coverage report per screen.

**7. States.** *untranslated*, *translated_unreviewed*, *reviewed*, *stale* (source changed), *partial_coverage*.

**8. Client state vs server authority.** Bundles are versioned and shipped; the app records its bundle version
so a coverage report can be tied to a release.

**9. API contracts (proposed).** Bundle delivery as in GLO-001; admin `GET /v1/admin/i18n/coverage` →
`200 {languages[{language, coveragePct, staleCount, screens[]}]}`.

**10. Data entities.** `TranslationKey` (key, screen, context, englishSource, version),
`Translation` (key, language, text, state, translatorId, reviewerId, updatedAt), `CoverageReport`.

**11. Auth, authorization, privacy, consent.** Translators see only source strings and context, not user data.
Reviewed-by-native-speaker is required for legal, financial and safety copy.

**12. Notifications, deep links, analytics, audit, moderation.** Audit: every translation state change with an
actor. Analytics: coverage per language per screen. Moderation: no user-facing moderation impact.

**13. Idempotency, concurrency, abuse, recovery.** A source change marks dependent translations stale
automatically — this is the mechanism that prevents the classic "translated text says the old thing" bug.
Concurrent edits are last-write-wins with an audit trail.

**14. Dependencies and providers.** GLO-001, ADM-002, CMP-001 (legal copy must be reviewed in every offered
language), CMP-002. External dependency: **native-speaker translators and reviewers** — not yet engaged (OD-25).

**15. Disposition.** CORE; a language is only **offered** when its critical-path coverage (auth, safety,
payment, legal, error states) meets the agreed threshold.

**16. Acceptance criteria.** AC-GLO002a: a changed English source marks its translations stale and the app shows
English rather than stale text. AC-GLO002b: legal, financial and safety copy is native-speaker reviewed before
a language is offered. AC-GLO002c: coverage is measured per screen, not per string count alone.
AC-GLO002d: a language below threshold is labelled partial in the picker, or not offered.
AC-GLO002e: no machine translation is the sole source for a legal, financial or safety string.

**17. Test evidence.** Unit: stale invalidation on source change. Integration: bundle version → coverage report.
Manual: native-speaker review records. Status: **NOT RUN** — and **cannot be run without translators**, which
is a real external dependency, not an engineering task.

---

## REL-001 — Reliability: offline behaviour, retries, idempotency, recovery

**Disposition:** CORE · **Release-gating**

**1. Problem and value.** Value: the app works on a bad connection and tells the truth when it does not. In the
target market this is not an edge case; it is the normal case. A marketplace that double-posts a listing or
silently loses a message on a dropped connection is not usable.

**2. Personas and permissions.** All users.

**3. Entry points and placement.** Cross-cutting: every mutating action, every list, every upload, every screen
that loads from the network.

**4. Primary journey.** The user acts on a weak connection → the action is queued or retried with an idempotency
key → the user sees a truthful state (pending, sent, failed) → on reconnect the app reconciles with the server
rather than assuming.

**5. Alternate and connected journeys.** Connection lost mid-upload → resumable (CRT-003); app killed mid-send
→ the draft or queued message survives (CRT-001, MSG-001); a retry succeeds after an apparent failure → the UI
must not show two results; a stale read is shown with a timestamp; a conflict (edited elsewhere) is surfaced,
not silently overwritten.

**6. Sections, controls and actions.** Offline banner (persistent, honest, with a reconnect state), per-item
pending/failed indicators with retry, conflict dialogs, a global "pending actions" indicator for queued writes.

**7. States.** *online*, *offline*, *degraded* (reachable but slow), *pending*, *failed_retryable*,
*failed_terminal*, *conflict*. The eight standard states map onto these; the point is that "unknown" is never
rendered as success.

**8. Client state vs server authority.** The server is authoritative. The client may show optimistic state but
must reconcile, and must never present an unconfirmed financial or social action as completed. Every mutating
request carries an idempotency key generated on the client and reused across retries.

**9. API contracts (proposed).** A cross-cutting convention rather than one endpoint: every `POST`/`PATCH`/`PUT`
that mutates accepts `Idempotency-Key`; the server stores the key with the response for a bounded window and
replays it. Errors use a stable machine code plus a user-safe message, and distinguish retryable from terminal.

**10. Data entities.** `IdempotencyRecord` (key, userId, endpoint, requestHash, responseRef, createdAt,
expiresAt), `OutboxItem` (client-side queue: id, type, payload, idempotencyKey, attempts, state).

**11. Auth, authorization, privacy, consent.** Queued client actions are stored encrypted at rest on the device
and cleared on sign-out — a queued message must not be readable after logout on a shared phone.

**12. Notifications, deep links, analytics, audit, moderation.** Analytics: retry rate, idempotent replay rate,
conflict rate — these are the real reliability metrics. Audit: server-side idempotent replays are logged so a
duplicate is explainable.

**13. Idempotency, concurrency, abuse, recovery.** This ID **is** the idempotency and recovery contract. Abuse:
an idempotency key is scoped to a user so it cannot be used to replay another user's request; keys expire.
Recovery: on launch after a crash, the outbox is replayed with the original keys, so a crash cannot duplicate a
post, message or order.

**14. Dependencies and providers.** Every mutating feature; CRT-003 (resumable upload), MSG-001, SOC-002,
MKT-007 (gated), WAL-002 (gated), OBS-002.

**15. Disposition.** CORE and **release-gating**: no mutating feature may ship without an idempotency key and a
defined reconciliation path.

**16. Acceptance criteria.** AC-REL001a: retrying any mutating request with the same key produces exactly one
effect. AC-REL001b: a crash mid-send never produces a duplicate on restart. AC-REL001c: offline state is shown
honestly and never as success. AC-REL001d: a queued action is cleared on sign-out. AC-REL001e: conflicts are
surfaced with a resolution path, not overwritten. AC-REL001f: every error response carries a stable code and a
retryable flag. AC-REL001g: no financial action is shown as complete before server confirmation.

**17. Test evidence.** Unit: idempotency key generation and reuse, outbox replay. Integration: same-key double
submit against real PostgreSQL with a uniqueness constraint. Chaos: connection drop mid-request. E2E: airplane
mode → action → reconnect → single result. Status: **NOT RUN**.

---

## OBS-001 — Analytics and product metrics

**Disposition:** CORE (with a privacy constraint that is part of the specification)

**1. Problem and value.** Value: the team can tell whether the product works — activation, retention, the
product-view → contact-seller funnel — instead of guessing.

**2. Personas and permissions.** Internal only. Product and engineering read aggregates; no individual user
behaviour is browsable by staff without a documented, audited purpose.

**3. Entry points and placement.** No user-facing surface; an internal dashboard.

**4. Primary journey.** An event is defined with a name, properties and a purpose → it is emitted → it is
aggregated → a metric is computed from it with a stated definition.

**5. Alternate and connected journeys.** An event is removed → historical data remains interpretable because
definitions are versioned; consent is withdrawn → future collection stops and the user is excluded from
aggregates where required; a metric definition changes → the change is versioned so a trend break is
explainable rather than hidden.

**6. Sections, controls and actions.** Internal: event catalogue with purpose and owner, metric definitions,
dashboards, consent-aware collection toggles.

**7. States.** *collected*, *excluded_by_consent*, *dropped_sampling*. Every event is either collected or
explicitly excluded — never ambiguously "maybe".

**8. Client state vs server authority.** Server-side events are authoritative for financial and order metrics.
Client events are used for UI behaviour only and are never the source of truth for money, orders or
moderation.

**9. API contracts (proposed).** `POST /v1/telemetry/events` → `{name, properties, occurredAt, sessionRef}` →
`204`. Server-side events are emitted internally, not over HTTP.

**10. Data entities.** `AnalyticsEvent` (name, version, properties, userIdRef or anonymousRef, at),
`MetricDefinition` (name, formula, version, owner), `EventCatalogue` (name, purpose, retention, consentClass).

**11. Auth, authorization, privacy, consent.** Every event has a documented purpose and a consent class;
events carrying personal data require consent (CMP-006). No event may carry message content, precise location,
payment details or health data. User identifiers are pseudonymous and joinable only server-side. Analytics data
follows the retention policy (CMP-002) and is deleted with the account.

**12. Notifications, deep links, analytics, audit, moderation.** This ID is the analytics contract. Audit:
access to individual-level data. Moderation: none.

**13. Idempotency, concurrency, abuse, recovery.** Events are append-only and may be duplicated; aggregation is
idempotent per (event id) where an id exists, and sampling is recorded so a count is never silently scaled.
Recovery: a collection outage is visible as a gap, not as zero.

**14. Dependencies and providers.** CMP-002, CMP-006, CMP-009, GLO-001, OBS-002, every feature that emits
events. Third-party analytics provider selection is **not approved** (OD-26) — self-hosted is the default.

**15. Disposition.** CORE, with a minimal event set for R1 (activation, retention, marketplace funnel,
reliability metrics). Anything not tied to a decision is not collected.

**16. Acceptance criteria.** AC-OBS001a: every event has a documented purpose and owner in the catalogue.
AC-OBS001b: no event carries message content, payment data or precise location. AC-OBS001c: a consenting-out
user is excluded from collection. AC-OBS001d: financial metrics come from server events only.
AC-OBS001e: a collection gap is visible as a gap, not as zero. AC-OBS001f: account deletion removes analytics
data per policy.

**17. Test evidence.** Unit: consent exclusion, event schema validation. Integration: server event emission.
Security: payload content audit against the prohibition list. Status: **NOT RUN**.

---

## OBS-002 — Observability: logs, metrics, traces, alerts

**Disposition:** CORE · **Release-gating** (an unobservable payment or moderation system is not shippable)

**1. Problem and value.** Value: when something breaks at 02:00 the team can see what, where and for whom, and
a security event is detectable rather than discovered by a customer.

**2. Personas and permissions.** Engineering on-call reads logs and metrics; security reads audit streams;
access to production logs is role-restricted and audited.

**3. Entry points and placement.** No user surface. Internal: dashboards, alerts, runbooks.

**4. Primary journey.** A request is handled → it emits a structured log line, a metric and a trace span with a
correlation id → an alert fires on a defined threshold → a runbook names the first diagnostic step.

**5. Alternate and connected journeys.** An error rate spike → alert with a dashboard link; a webhook signature
failure burst → security alert (MKT-016); a queue backs up → depth alert; a reconciliation delta → finance
alert; a slow query → trace shows the cause.

**6. Sections, controls and actions.** Internal: service health, error rates, latency percentiles, queue depth,
job success/failure, alert routing, runbook links.

**7. States.** *healthy*, *degraded*, *failing*, *alerting*, *silenced* (with reason and expiry — silence is
never indefinite).

**8. Client state vs server authority.** Server-side only. The client may report a crash, which is treated as a
signal, not as a truth about the server.

**9. API contracts (proposed).** `GET /health` → `200 {status, checks[]}` (unauthenticated liveness/readiness,
no sensitive detail); `GET /metrics` (internal, authenticated).

**10. Data entities.** `LogEntry` (level, service, correlationId, message, redacted fields, at), `Metric`,
`TraceSpan`, `Alert` (name, severity, state, acknowledgedBy, at), `AuditRecord` (actor, action, target, at —
append-only, separate retention from logs).

**11. Auth, authorization, privacy, consent.** **Logs must never contain** passwords, tokens, provider secrets,
card data, message content or full personal identifiers — enforced by a redaction layer plus a test that
asserts known-sensitive field names are redacted. Audit records are separate from logs and are append-only with
a longer retention (CMP-002).

**12. Notifications, deep links, analytics, audit, moderation.** Alerts route to on-call with severity; security
alerts route separately. Audit: `log.access` by staff. Analytics: error budget consumption.

**13. Idempotency, concurrency, abuse, recovery.** Correlation ids propagate across services so one user action
is traceable end-to-end. Alert deduplication prevents a storm from paging ten times. Recovery: a logging outage
must not take down the app — logging is non-blocking and bounded, with a local fallback buffer.

**14. Dependencies and providers.** Every service. Self-hosted logging/metrics by default; a third-party
provider requires the same approval as any data processor (CMP-008).

**15. Disposition.** CORE and **release-gating** for payments, moderation and auth paths.

**16. Acceptance criteria.** AC-OBS002a: a known-sensitive field set is provably redacted from logs (tested, not
assumed). AC-OBS002b: one user action is traceable end-to-end by correlation id. AC-OBS002c: every alert has an
owner and a runbook. AC-OBS002d: a silence always has an expiry. AC-OBS002e: a logging failure does not break a
request. AC-OBS002f: audit records are append-only and retained separately from logs.

**17. Test evidence.** Unit: redaction test with a fixture containing every sensitive field. Integration:
correlation propagation. Ops: alert fire drill. Status: **NOT RUN**.


## Phase 2 NTF-001 backend foundation evidence update — 2026-12-12

The Phase 2 P2-007 implementation adds a server-owned in-app notification record foundation. This advances the backend portion of NTF-001 and event-time in-app filtering under NTF-002:
- authenticated recipient-scoped list, mark-read and read-all endpoints;
- server-owned unread count and stable cursor pagination;
- fixed server-owned notification type/category/target mapping, with no message body or user-authored notification copy stored in the record;
- transactional outbox consumption with event receipts and per-recipient deduplication;
- in-app preference filtering at event processing time (muted categories are suppressed);
- recipient/actor ownership and regression coverage.

**Not accepted by this update:** native notification-centre UI, unread badge refresh on app resume, offline/cached list UX, notification deep-link routing (NTF-003), deleted/unauthorised target resolution, device-token lifecycle, APNs/FCM delivery, quiet-hours scheduling, push permissions, external push delivery receipts or mobile cold/warm notification-tap journeys. The original P1 blueprint's test-evidence snapshot remains a historical NOT RUN baseline; exact Phase 2 implementation/test evidence is tracked in `docs/phase2/P2-007_SHARED_PLATFORM_SERVICES_EVIDENCE.md`.


## Identity security sign-in producer — Phase 2 update, 2026-12-12

The P2-007 outbox notification consumer is now connected to the first real domain
producer: successful identity login. Session creation, the identity audit row and the
`notifications.record.requested` outbox event are appended through the same
identity-owned PostgreSQL unit of work, so they commit or roll back atomically.
The event uses the fixed `security.sign_in` type and carries only recipient/actor/
account references and an opaque session-scoped deduplication key. It contains no
email, bearer token, password, IP address, device fingerprint or login detail.
The notifications-owned consumer stores an in-app security notification; the type
maps to the locked security category and does not enable push delivery. FCM remains
disabled pending provider verification. Exact-head integration evidence is required
before this producer is accepted.


## Phase 2 NTF-001 native GLO-001 overlay implementation note — 2026-12-12

Draft PR #55 adds the initial native notification-centre overlay opened from Home's bell and Me → Notifications. It consumes the authenticated P2-007 list/read/read-all APIs using the existing secure identity token store; the server remains authoritative for unread count and read state. The initial screen groups by Today / This week / Earlier and supports refresh, cursor loading, mark-read and mark-all-read. This is implementation evidence, not a replacement of the original acceptance criteria or the historical Phase 1 test status. Exact-head CI is pending; NTF-003 complete target routing, offline cache/stale behavior, Firebase/APNs/FCM delivery, device-token lifecycle, quiet-hours scheduling and physical-device/accessibility acceptance remain open. See `docs/phase2/P2-007_SHARED_PLATFORM_SERVICES_EVIDENCE.md`.


## NTF-002 native preference controls — 2026-12-12

Draft PR adds the approved ME-021 settings route and a notification-preferences panel reachable from the notification centre. It uses the existing authenticated GET/PATCH preferences API; category state and locked categories remain server-owned. In-app switches roll back on failed saves; quiet-hours schedule and IANA time zone are saved only on explicit confirmation; reset restores in-app defaults and withdraws push consent. Push controls remain unavailable while the server provider is disabled; no OS permission or device token is requested. This is not full NTF-002 acceptance: offline controls are not pre-disabled, quiet-hours delivery suppression is not implemented, and FCM/device-token/OS permission lifecycle remains blocked. See P2-007 evidence.
