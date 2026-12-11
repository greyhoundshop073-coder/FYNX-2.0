# FYNX 2.0 — P1-002 Buildable Specifications (C): Marketplace Core

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** MKT-001, MKT-002, MKT-003, MKT-004, MKT-005, MKT-009, MKT-010, MKT-015 = **8 Feature Register IDs**
**Template:** `P1-002-TEMPLATE-AND-CONVENTIONS.md`

**Release-1 marketplace rule (applies to every feature in this file).** R1 ships the marketplace as a
**discovery and negotiation** product. Browsing, search, product detail, shops, inventory truth, seller
tooling and messaging are live. **Cart, checkout, payment, escrow and fund movement are GATED and OFF**
(MKT-007, MKT-012, MKT-013, PAY-001/002 — see `-D` and `-E`). Therefore:

- No screen in this file may render a "Buy now", "Add to cart", "Pay" or "Checkout" control that appears
  enabled. Where a purchase action would eventually live, R1 renders an explicit, honest substitute:
  **"Contact seller"** (MSG-001 with product context) and a short statement that ordering is not yet open.
- Price is displayed as **seller-stated information**, labelled as such, and never as a quote, an offer or
  a guarantee.
- Stock is displayed as **seller-reported availability**, not as a reservation. Reservation exists only in
  MKT-015's model and is inert until ordering is enabled.

This is a scope boundary, not a design preference. Violating it produces a misleading product and is a
release blocker (AC-MKT000, tested in P1-007).

---

## MKT-001 — Marketplace home, curated shelves, campaigns, categories

**Disposition:** CORE · **Personas:** PM, CR, BY (seller view via BIZ-002) · **Domain owner:** Marketplace

**1. Problem and value.** Marketplace is the "Trade" third of the promise, reached from Discover rather
than a bottom tab. Value: a buyer with no specific intent finds credible products quickly; a seller's
listing is reachable without advertising spend.

**2. Personas and permissions.** All members may browse. Sellers see their own listing states but do not
control the marketplace surface (that is curation, ADM-002). Guests, if anonymous discovery is approved
(OD-16), see a reduced surface and are prompted to sign in on any action.

**3. Entry points and placement.** Primary: `Discover → Marketplace` (a prominent destination inside
Discover, not a bottom tab). Contextual: Home shelf, product cards elsewhere, shop pages, notifications,
shared product links, search results.

**4. Primary journey.** Open Discover → tap Marketplace → see category rail and shelves → open a category →
browse a shelf of products → tap a product → product detail (MKT-003).

**5. Alternate and connected journeys.** Jump from a shelf straight to search (MKT-002); open a shop
(MKT-004); open a seller's product from a chat; return to Marketplace preserving category and scroll
position (P1-003 state restoration); see a campaign shelf only when it is live and eligible.

**6. Sections, controls and actions.** Search entry; category rail (horizontally scrollable, with an "All
categories" list); curated shelves (title, subtitle, see-all, horizontal product cards); campaign banner
(only when active); recently viewed strip (MKT-005); seller entry ("Sell on FYNX" → BIZ-002); filter entry.

**7. States.** *Loading:* shelf skeletons in the final layout, category rail rendered from cache immediately.
*Empty:* a category with no eligible products shows "Nothing listed here yet" plus adjacent categories —
never a blank page. *Success:* shelves render with product cards. *Validation:* N/A. *Failure:* one shelf
failing renders the rest and marks the failed shelf with an inline retry. *Offline:* cached surface is shown
with a "saved content" label and prices marked as possibly out of date. *Retry:* per-shelf retry.
*Disabled:* a campaign shelf past its end time disappears; it never shows stale campaign copy.

**8. Client state vs server authority.** Client caches the last surface for offline reading and keeps scroll
and category selection. Server decides which shelves exist, which products are eligible (visibility,
moderation, seller state, region) and the order within a shelf.

**9. API contracts (proposed).**
`GET /v1/marketplace/home?region=&cursor=` → `200 {categories[], shelves[{id, title, subtitle, items[], nextCursor}], campaign?}`
`GET /v1/marketplace/categories` → `200 {categories[{id, name, parentId?, productCount}]}`
`GET /v1/marketplace/shelves/{id}?cursor=` → `200 {items[], nextCursor}`
Errors: `404 shelf_not_found`, `503 dependency_unavailable` (falls back to cached surface).

**10. Data entities.** `Category` (id, name, slug, parentId, sortOrder, active),
`Shelf` (id, title, subtitle, type[curated|algorithmic|campaign], rules, activeFrom, activeUntil, region),
`ShelfItem` (shelfId, productId, position), `Campaign` (id, name, startsAt, endsAt, region, status).
Product data itself belongs to MKT-010; shelves reference products, never copy their fields.

**11. Auth, authorization, privacy, consent.** Browsing is read-only and requires no consent beyond
essential processing. Personalisation of shelves requires the personalisation consent from CMP-002; without
it shelves are non-personalised. Region filtering follows GLO-001. Seller-facing visibility rules are
enforced server-side (a suspended seller's products do not appear, regardless of shelf membership).

**12. Notifications, deep links, analytics, audit, moderation.** Deep links `/market`, `/market/c/{slug}`,
`/market/shelf/{id}`. Analytics: shelf impressions and category CTR. Audit: `shelf.published`,
`shelf.retired`, `campaign.changed` (privileged, ADM-002). Moderation: a removed product is excluded from
shelves on the next read; no cached shelf may outlive a moderation removal beyond the freshness budget.

**13. Idempotency, concurrency, abuse, recovery.** Read-only; all endpoints are safe to retry. Cursors are
stable under shelf edits. Abuse: scraping rate limits on category and shelf enumeration. Recovery: shelf
service failure degrades to category + search rather than an empty marketplace.

**14. Dependencies and providers.** MKT-002, MKT-003, MKT-004, MKT-005, MKT-010, GLO-001, ADM-002, CMP-002,
SRCH-001.

**15. Disposition.** CORE (R1). Curated shelves are the R1 mechanism; algorithmic ranking is limited and
explainable (OD-07). Campaign advertising with budgets and billing is MKT-011 (LATER, R2).

**16. Acceptance criteria.** AC-MKT001a: a product removed by moderation is absent from every shelf on the
next read. AC-MKT001b: one failing shelf does not blank the page. AC-MKT001c: no purchase control appears
anywhere on the surface (MKT000 rule). AC-MKT001d: offline surface is labelled and prices are marked as
possibly out of date. AC-MKT001e: returning from product detail restores category and scroll position.

**17. Test evidence.** Unit: eligibility filter, shelf ordering. Contract: three endpoints plus fallback.
Integration: moderation removal propagation to shelves. E2E: Discover → Marketplace → category → product →
back with restored state. Status: **NOT RUN**.

---

## MKT-002 — Marketplace search, filters, sort and recommendations

**Disposition:** CORE · **Personas:** PM, CR, BY · **Domain owner:** Marketplace / Search

**1. Problem and value.** Browsing fails when the user knows what they want. Value: a buyer finds a
credible listing in a few words, on a slow connection, with filters that actually narrow.

**2. Personas and permissions.** All members. Sellers cannot boost their own ranking (no paid placement in
R1 — MKT-011 is LATER).

**3. Entry points and placement.** Marketplace search field; universal search tab (SRCH-001) scoped to
products; category "Search in this category"; a query carried from a failed shelf browse.

**4. Primary journey.** Type a query → see suggestions → submit → see results with a result count and
applied filters → apply a filter (category, price range, condition, location, seller type) → open a product.

**5. Alternate and connected journeys.** Zero results with a spelling correction offered; filter to a range
with no matches → the UI explains which filter removed everything and offers to clear it; save the search
(R2); open a shop from results; switch to people or posts (SRCH-002).

**6. Sections, controls and actions.** Query field with clear, suggestion list, filter sheet (chips showing
active filters), sort control (relevance, newest, price ascending/descending), result grid with compact
product cards, "clear all", pagination, "no results" panel.

**7. States.** *Loading:* grid skeleton preserving card size to avoid layout jump. *Empty:* zero results
panel naming the query and the restrictive filter, with corrections and clear actions. *Success:* results
with count and applied filters visible. *Validation:* query length limits, invalid price range (min > max)
blocked with a fix. *Failure:* search unavailable → explicit error with retry and a route to categories,
never a silent empty grid. *Offline:* recent searches and cached results shown, labelled, filters disabled.
*Retry:* retry re-runs the same query and filters. *Disabled:* filters unavailable when the result set is
already empty (they cannot help), stated inline.

**8. Client state vs server authority.** Client holds query text, filter selection, sort choice and recent
searches. Server owns matching, ranking, filtering and eligibility. The client never filters server results
locally in a way that could reveal an ineligible item.

**9. API contracts (proposed).**
`GET /v1/marketplace/search?q=&categoryId=&minPrice=&maxPrice=&condition=&region=&sellerType=&sort=&cursor=`
→ `200 {total, items[], appliedFilters[], nextCursor, correction?}`
`GET /v1/marketplace/search/suggestions?q=` → `200 {suggestions[]}`
Errors: `422 invalid_filter {field, reason}`, `429 rate_limited`.

**10. Data entities.** Search index over `Product` (MKT-010); `SearchQueryLog` (hashed query, region,
resultCount, at — no user identifier beyond a rotating session bucket); `SavedSearch` (R2).

**11. Auth, authorization, privacy, consent.** Only eligible products are indexed: unlisted, suspended,
moderated or region-excluded items must be absent from the index, not filtered at render time. Query logs
are aggregated; no query history is exposed to sellers in R1.

**12. Notifications, deep links, analytics, audit, moderation.** Deep link `/market/search?q=`. Analytics:
zero-result rate and top zero-result queries (a product quality signal). Audit: N/A. Moderation: index
removal is part of the moderation action, verified by test.

**13. Idempotency, concurrency, abuse, recovery.** Reads are safe to retry. Index updates are eventual;
the acceptance criterion bounds the lag. Abuse: query rate limits, no wildcard enumeration, suggestions
capped. Recovery: search outage degrades to category browsing with an honest message.

**14. Dependencies and providers.** MKT-010, MKT-003, SRCH-001, SRCH-003, GLO-001, CMP-003.

**15. Disposition.** CORE (R1). Ranking must be explainable and must never be purchasable in R1.

**16. Acceptance criteria.** AC-MKT002a: a moderated or unlisted product never appears in any result page.
AC-MKT002b: zero results always names the query and offers a recovery action. AC-MKT002c: applying a filter
that empties the set explains which filter caused it. AC-MKT002d: index removal after moderation completes
within the stated lag. AC-MKT002e: search outage never presents an empty grid as "no results".

**17. Test evidence.** Unit: filter validation, sort stability. Contract: search and suggestions.
Integration: moderation → index removal within lag. E2E: query → filter → open product → back with filters
retained. Status: **NOT RUN**.

---

## MKT-003 — Product details, variants, stock and specifications

**Disposition:** CORE · **Personas:** PM, CR, BY · **Domain owner:** Marketplace

**1. Problem and value.** This is the decision screen. Value: a buyer can judge fit, condition, price,
seller credibility and next step without leaving the app, and is never misled about availability.

**2. Personas and permissions.** All members. The owning seller sees additional edit entry points (BIZ-002).

**3. Entry points and placement.** Any product card (Marketplace, Home, Discover, shop, search, chat
attachment, shared link, notification).

**4. Primary journey.** Tap a product → gallery loads with the first image → title, seller-stated price,
condition, variants and stock are visible without scrolling past the fold → read specifications → tap
"Contact seller" → a chat opens with product context (MKT-006).

**5. Alternate and connected journeys.** Select a variant (changes images, availability, and the
seller-stated price); share the product; save it (MKT-005); open the shop (MKT-004); read reviews
(MKT-009); report the listing (SAF-001); a deleted or unlisted product resolves to a fallback (P1-003).

**6. Sections, controls and actions.** **Order is fixed and deliberate:**
1. Gallery (swipeable, with position indicator, zoom on tap)
2. Title
3. Seller-stated price and condition
4. Variant selector (only when variants exist; each option shows availability)
5. Availability statement (seller-reported)
6. Seller trust block (shop name, verification badge from MKT-004, response signal)
7. Primary action: **Contact seller**; secondary: Save, Share
8. Specification list (labelled key/value)
9. Description
10. Reviews summary (MKT-009)
11. Similar products
12. Report listing

**7. States.** *Loading:* gallery placeholder with correct aspect ratio plus text skeleton, so nothing jumps.
*Empty:* N/A (a product either exists or 404s). *Success:* full detail with a selected variant. *Validation:*
selecting an unavailable variant disables the primary action with a reason. *Failure:* partial failure (e.g.
reviews fail) still renders the product; only the failed block shows a retry. *Offline:* cached detail is
shown with a prominent "may be out of date" label and price/availability marked as last known. *Retry:*
per-block retry. *Disabled:* a suspended seller's product shows a clear unavailable state and no contact
action; a moderated product shows a removal notice with an appeal entry.

**8. Client state vs server authority.** Client holds selected variant and gallery position. Server owns
price, availability, eligibility and moderation state. The client must never present a cached price as
current while online — a stale price is a trust failure.

**9. API contracts (proposed).**
`GET /v1/products/{id}` → `200 {product{id, title, description, condition, price{amount, currency},
variants[], availability, seller{shopId, name, verified}, specifications[], media[], reviewSummary,
status}}` | `404 not_found_or_hidden` | `410 removed`
`GET /v1/products/{id}/similar` → `200 {items[]}`
Errors: `404` also covers unlisted/hidden to avoid enumeration of private listings.

**10. Data entities.** `Product` (canonical identity, see MKT-010), `ProductVariant` (productId, optionValues,
sellerStatedPrice, availabilityState), `ProductMedia` (productId, mediaId, order),
`ProductSpecification` (productId, label, value, order), `Shop` (MKT-004). Price fields are
**seller-stated**; there is no server-authoritative price until ordering exists (MKT-012).

**11. Auth, authorization, privacy, consent.** Unlisted products are visible only to their seller and staff.
Seller contact details are not exposed on the page — contact happens in-app (MSG-001), protecting both
parties' phone numbers. Reviews shown are only verified reviews (MKT-009).

**12. Notifications, deep links, analytics, audit, moderation.** Deep link `/p/{productId}` (canonical,
shared everywhere). Notification types: price change (MKT-005 alerts, gated until alerting exists), seller
reply. Analytics: view → contact-seller conversion (the R1 north-star metric, since checkout does not
exist). Audit: `product.viewed` is not audited (volume); `product.removed` is. Moderation: removal replaces
the page with a notice.

**13. Idempotency, concurrency, abuse, recovery.** Reads are safe. Variant availability can change between
view and contact — the UI states availability as of the last fetch with a timestamp on the cached view.
Abuse: view rate limits per session, gallery hotlink protection via signed URLs.

**14. Dependencies and providers.** MKT-010, MKT-004, MKT-005, MKT-006, MKT-009, MSG-001, CRT-004, SAF-001,
SRCH-001, GLO-001.

**15. Disposition.** CORE (R1), with the purchase action deliberately absent (GATED downstream).

**16. Acceptance criteria.** AC-MKT003a: the first viewport contains gallery, title, price, condition and the
primary action without scrolling. AC-MKT003b: no enabled purchase control exists; the primary action is
"Contact seller". AC-MKT003c: selecting an unavailable variant blocks the primary action with a stated
reason. AC-MKT003d: an offline view is labelled and price is marked as last known. AC-MKT003e: a moderated
product renders a removal notice, not a broken page. AC-MKT003f: the same product renders consistently from
every entry point (MKT-010).

**17. Test evidence.** Unit: variant availability logic, stale-price guard. Contract: detail and similar.
Integration: seller suspension → product unavailable. E2E: open from five different entry points and compare
the rendered identity. Accessibility: gallery and variant controls labelled. Status: **NOT RUN**.

---

## MKT-004 — Shops, seller onboarding and seller verification

**Disposition:** CORE · **Personas:** BY, BO, SL, PM, CR · **Domain owner:** Marketplace / Business

**1. Problem and value.** Buyers need a credible counterparty; sellers need a place to be found. Value: a
shop page that a buyer can trust and a seller can run without a second account.

**2. Personas and permissions.** Shop owner (creates and configures), seller staff (permissions from
BIZ-001), moderators and support (verify, restrict — never edit content silently), buyers (view only).

**3. Entry points and placement.** "Sell on FYNX" from Marketplace; profile → "Open a shop"; product detail
seller block; chat header; `Me → Business` for an existing shop.

**4. Primary journey.** Tap "Sell on FYNX" → read requirements → submit shop name, category, contact channel
and verification evidence → submit → shop created in `pending_verification` → verification decision →
shop becomes publicly visible with a verification badge.

**5. Alternate and connected journeys.** Rejected verification with a named reason and a resubmission path;
shop settings changes; staff invited and granted a role; shop suspended by moderation (products hidden);
buyer follows a shop (NTF-003); seller switches between personal and business identity (ID-002).

**6. Sections, controls and actions.** Onboarding: requirements summary, shop details form, evidence upload,
review and submit, status tracker. Shop page: header (name, badge, category, location), follow, contact,
product grid with filters, policies block (returns/delivery **as stated by the seller**, clearly labelled as
not yet enforceable), reviews summary.

**7. States.** *Loading:* onboarding form renders immediately; evidence upload shows per-file progress.
*Empty:* a new shop with no products shows "This shop has no listings yet". *Success:* explicit submission
confirmation with what happens next and expected timing. *Validation:* shop name rules, required evidence
type and size, contact channel format. *Failure:* submission failure preserves the form and evidence.
*Offline:* onboarding blocked (never queued — verification is a compliance action). *Retry:* resubmission
after rejection is a new submission with the previous one retained for audit. *Disabled:* a seller cannot
open a second shop in the same category under R1 policy (stated with the reason).

**8. Client state vs server authority.** Server owns shop state, verification status and staff permissions.
Client never displays a verified badge from cached data if the server has since changed it — badge state is
revalidated on shop view.

**9. API contracts (proposed).**
`POST /v1/shops` → `{name, categoryId, contactChannel, evidenceMediaIds[]}` → `201 {shop, verificationState}`
`GET /v1/shops/{slug}` → `200 {shop, products{items[], nextCursor}, policies, reviewSummary}`
`PATCH /v1/shops/{id}` → `200 {shop}` | `403 not_owner_or_staff`
`POST /v1/shops/{id}/staff` → `{userId, role}` → `204`
`GET /v1/shops/{id}/verification` → `200 {state, reason?, submittedAt, decidedAt}`

**10. Data entities.** `Shop` (id, ownerUserId, name, slug, categoryId, location?, contactChannel,
verificationState[pending|verified|rejected|suspended], createdAt, suspendedAt),
`ShopStaff` (shopId, userId, role), `VerificationSubmission` (shopId, evidenceMediaIds[], submittedAt,
decidedAt, decidedBy, reason). Lifecycle: pending → verified | rejected → (re-apply) ; verified → suspended
on moderation. Suspension hides products but does not delete data.

**11. Auth, authorization, privacy, consent.** Verification evidence is sensitive: stored privately, visible
only to the verification queue (ADM-002), retained per CMP-002 retention rules, and never served to buyers.
Buyer-facing contact is an in-app channel only. Staff permissions are enforced per action, not per screen.

**12. Notifications, deep links, analytics, audit, moderation.** Verification decision notification (not
mutable). Deep link `/s/{slug}`. Analytics: onboarding completion funnel and time-to-verification. Audit:
`shop.created`, `shop.verification_submitted`, `shop.verified`, `shop.verification_rejected`,
`shop.suspended`, `shop.staff_changed`. Moderation: shop suspension cascades to product visibility.

**13. Idempotency, concurrency, abuse, recovery.** Shop creation idempotent by key so a retried submit does
not create two shops. Verification decisions are single-shot and transactional (a decided submission cannot
be re-decided; a new decision requires a new submission). Abuse: name squatting controls, evidence reuse
detection, rate limits on resubmission (a rejected seller cannot resubmit infinitely).

**14. Dependencies and providers.** BIZ-001, BIZ-002, ID-002, MKT-003, MKT-009, ADM-002, CMP-004, CRT-004,
NTF-003, GLO-001.

**15. Disposition.** CORE (R1). Verification criteria are a Project Lead/Ops decision (`P1-001` owner column;
recorded as a decision requiring Ops input, not invented here).

**16. Acceptance criteria.** AC-MKT004a: a shop cannot appear publicly before verification is decided.
AC-MKT004b: verification evidence is unreachable by any buyer-facing endpoint or signed URL. AC-MKT004c: a
decided submission cannot be re-decided. AC-MKT004d: shop suspension hides all its products within the
stated lag. AC-MKT004e: staff permissions are enforced server-side per action. AC-MKT004f: a rejected seller
sees the reason and a working resubmission path.

**17. Test evidence.** Unit: state machine, permission matrix. Contract: five endpoints. Integration:
suspension cascade to product visibility. Security: evidence access as a buyer; staff privilege escalation.
Status: **NOT RUN**.

---

## MKT-005 — Wishlist, collections, recently viewed, compare, price alerts

**Disposition:** CORE · **Personas:** PM, CR · **Domain owner:** Marketplace

**1. Problem and value.** Without checkout, intent must be captured some other way or the visit is lost.
Value: a buyer can keep what they are considering and return to it, which is also the honest R1 substitute
for a cart.

**2. Personas and permissions.** Signed-in members. Wishlists are private by default.

**3. Entry points and placement.** Product card save control; product detail Save; `Me → Saved → Products`;
Marketplace "Recently viewed" strip; compare bar on search results.

**4. Primary journey.** Save a product → it appears in the default wishlist → add it to a named collection
(optional) → reopen later from `Me → Saved`.

**5. Alternate and connected journeys.** Remove; move between collections; compare two to four products from
search; view recently viewed; create a price alert (see disposition note); share a collection (R2).

**6. Sections, controls and actions.** Save toggle with collection picker, collections list with counts,
recently viewed strip with clear-history, compare tray (add/remove, side-by-side table of attributes and
seller-stated price), alert creation (disabled in R1 with a stated reason unless alerting ships).

**7. States.** *Loading:* toggle disabled during the request; lists show skeletons. *Empty:* "Nothing saved
yet" with a route to Marketplace; recently viewed empty shows nothing (not an empty box). *Success:* save
confirmed; collection counts update. *Validation:* collection name rules and duplicate names. *Failure:*
toggle reverts with a brief message; list load failure offers retry. *Offline:* lists readable from cache
labelled stale; save/remove disabled with explanation (a save that silently fails is worse than a disabled
control). *Retry:* idempotent save. *Disabled:* price alerts disabled in R1 with "not yet available"; a
product that has since been removed appears in the list as removed with a "remove" action, not a dead card.

**8. Client state vs server authority.** Server owns saved state and collection membership. Client may
optimistically toggle but must revert. Recently viewed is server-backed (for cross-device) with a bounded
window.

**9. API contracts (proposed).**
`PUT /v1/wishlist/items` → `{productId, collectionId?}` → `204`
`DELETE /v1/wishlist/items/{productId}` → `204`
`GET /v1/wishlist?collectionId=&cursor=` → `200 {items[], nextCursor, collections[]}`
`POST /v1/wishlist/collections` → `{name}` → `201 {collection}` | `409 duplicate_name`
`GET /v1/recently-viewed?cursor=` → `200 {items[], nextCursor}`
`DELETE /v1/recently-viewed` → `204`
`POST /v1/price-alerts` → `501 not_available` in R1 (explicitly unimplemented, not silently ignored)

**10. Data entities.** `WishlistItem` (userId, productId, collectionId?, addedAt), `Collection` (id, userId,
name, createdAt), `RecentlyViewed` (userId, productId, viewedAt — bounded, e.g. last 50),
`PriceAlert` (deferred; entity defined, unused in R1).

**11. Auth, authorization, privacy, consent. W**ishlists and recently viewed are private to the user and never
shown on a profile without an explicit choice. Recently viewed is deletable in one action. Compare is
client-session state only and is not persisted server-side.

**12. Notifications, deep links, analytics, audit, moderation.** Alerts are the only notification in this
area and are deferred. Deep link `/me/saved`. Analytics: save rate per product (a demand signal for sellers,
but not exposed to sellers in R1). Audit: `wishlist.item_added`/`removed` (low-volume, retention-bounded).

**13. Idempotency, concurrency, abuse, recovery.** Save is put-semantics and idempotent. Collection creation
is unique per user per name. Abuse: wishlist size caps, recently-viewed write throttling.

**14. Dependencies and providers.** MKT-003, MKT-010, ID-002, CMP-002, NTF-003 (alerts, deferred).

**15. Disposition.** CORE for wishlist, collections, recently viewed and compare. **Price alerts are deferred**
within this ID (recorded, not silently dropped — OD-03 covers the intra-ID split).

**16. Acceptance criteria.** AC-MKT005a: a saved product survives restart and is visible only to its owner.
AC-MKT005b: offline save never reports success. AC-MKT005c: a removed product appears as removed with a
clear action, not a broken card. AC-MKT005d: compare shows at most four products and no more. AC-MKT005e:
price alerts are explicitly unavailable rather than silently non-functional.

**17. Test evidence.** Unit: idempotent save, collection uniqueness, compare limits. Contract: wishlist
endpoints. E2E: save → collection → remove → reopen. Security: another user's wishlist is unreachable.
Status: **NOT RUN**.

---

## MKT-009 — Verified reviews, Seller Centre, inventory, promotions, analytics

**Disposition:** CORE for **verified reviews, Seller Centre and inventory operations**. **Promotions and
seller analytics are LATER (R2)** within this ID (intra-ID split, OD-03).

**1. Problem and value.** Reviews only matter if they are real; sellers need a place to run their catalogue
without a desktop. Value: buyers see trustworthy feedback; sellers can list, edit and manage stock on a
phone.

**2. Personas and permissions.** Buyers may review only purchases they actually completed (which, in R1,
means reviews are **not yet obtainable** because orders are gated — see the honesty rule below). Sellers
manage their own catalogue and inventory. Staff moderate reviews and listings.

**3. Entry points and placement.** Reviews: product detail reviews block, shop page. Seller Centre:
`Me → Business → Seller Centre` and from Marketplace ("your listings"), never a bottom tab.

**4. Primary journey (seller).** Open Seller Centre → see listing list with status and stock → create a
listing → add photos, title, category, condition, seller-stated price, variants, specifications, stock →
publish → listing appears in Marketplace after review/eligibility checks.

**5. Alternate and connected journeys.** Edit a listing; unpublish; duplicate; adjust stock; a listing
rejected by moderation with a reason; bulk stock update; low-stock warning; reviews list with reply (R2).

**6. Sections, controls and actions.** Seller Centre: summary (active, out of stock, needs attention),
listing list with search and filters, create/edit form (media, identity, price, variants, specifications,
stock, category), publish/unpublish, duplicate, stock edit. Reviews block: rating distribution, recent
reviews with buyer label "Verified purchase", report a review.

**7. States.** *Loading:* list skeletons; form sections load progressively with the media tray first.
*Empty:* "No listings yet" with a create action; reviews empty state says "No reviews yet" and does not
imply a rating. *Success:* publish confirmation naming the listing and its state. *Validation:* required
fields, at least one photo, category required, price format and bounds, stock integer ≥ 0, variant
combinations unique. *Failure:* save failure preserves the form; publish failure keeps the draft state.
*Offline:* Seller Centre list readable from cache; edits blocked or explicitly queued per the mutation
rules — publishing is never silently queued. *Retry:* idempotent create. *Disabled:* publishing blocked
while verification is pending, with the reason and the status.

**8. Client state vs server authority.** Server owns listing state, eligibility, stock truth and review
eligibility. Client never computes "in stock" from a cached number without marking it stale.

**9. API contracts (proposed).**
`POST /v1/seller/products` (Idempotency-Key) → `{title, categoryId, condition, sellerStatedPrice, variants[],
specifications[], mediaIds[], stock}` → `201 {product}` | `403 shop_not_verified`
`PATCH /v1/seller/products/{id}` → `200 {product}` | `409 variant_conflict`
`POST /v1/seller/products/{id}/publish` / `/unpublish` → `200 {product}`
`PATCH /v1/seller/products/{id}/stock` → `{variantId, quantity}` → `200 {variant}`
`GET /v1/seller/products?status=&cursor=` → `200 {items[], nextCursor}`
`GET /v1/products/{id}/reviews?cursor=` → `200 {summary, items[], nextCursor}`
`POST /v1/reviews` → `403 review_requires_completed_order` (R1 behaviour, explicit)

**10. Data entities.** `Product`, `ProductVariant`, `ProductMedia`, `ProductSpecification`,
`ProductListingState` (productId, state[draft|published|rejected|unpublished], reason),
`Review` (id, productId, authorId, orderId, rating, body, state[published|removed], createdAt),
`ReviewReply` (R2), `StockLevel` (variantId, quantity, updatedAt).

**11. Auth, authorization, privacy, consent.** Sellers edit only their own products; staff moderation is
audited and cannot silently rewrite a seller's title (a change is a moderation action with a reason).
Reviews require a completed order, which is why R1 has none — this is stated rather than faked. Reviewer
identity is shown as a first name and initial plus "Verified purchase", never full identity.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications: listing rejected, out of
stock, verification decided. Deep link `/seller/products/{id}`. Analytics: listing views (aggregate, R2 for
seller-facing dashboards). Audit: `product.created`, `product.published`, `product.unpublished`,
`product.moderated`, `stock.changed`, `review.removed`. Moderation: listings enter the CMP-003 pipeline
before public visibility; reviews are reportable.

**13. Idempotency, concurrency, abuse, recovery.** Create is idempotent by key. Stock edits use an expected
version to prevent lost updates. Publishing is transactional with eligibility checks. Abuse: listing caps per
shop, duplicate-listing detection, prohibited-item taxonomy (CMP-004). Recovery: a failed publish leaves a
draft, never a half-published listing.

**14. Dependencies and providers.** MKT-004, MKT-010, MKT-015, MKT-003, CMP-003, CMP-004, ADM-002, CRT-004,
GLO-001, NTF-003.

**15. Disposition.** CORE: verified reviews (mechanism), Seller Centre, inventory operations. LATER (R2):
promotions and seller analytics dashboards, review replies.

**16. Acceptance criteria.** AC-MKT009a: an unverified shop cannot publish a listing. AC-MKT009b: a review
cannot be created without a completed order, and the API says so explicitly. AC-MKT009c: concurrent stock
edits do not lose an update. AC-MKT009d: a moderated listing leaves a draft with a reason, not a deleted
record. AC-MKT009e: the reviews block never displays a fabricated rating when there are no reviews.
AC-MKT009f: Seller Centre is reachable from `Me` and is not a bottom tab.

**17. Test evidence.** Unit: variant conflict, stock versioning, review eligibility. Contract: seller and
review endpoints. Integration: publish → eligibility → visibility. E2E: create listing → publish → appear in
Marketplace → edit → unpublish. Security: cross-shop edit attempt. Status: **NOT RUN**.

---

## MKT-010 — Canonical product identity across all surfaces

**Disposition:** CORE · **Personas:** all · **Domain owner:** Marketplace / Data

**1. Problem and value.** The same product appears in Marketplace, Home, Discover, shops, chat and shared
links. If those render differently, trust collapses. Value: one product, one identity, one truth, everywhere.

**2. Personas and permissions.** All members read. Only the owning seller edits (MKT-009). Staff may
moderate with an audited action.

**3. Entry points and placement.** Not a screen. A contract enforced across every surface that shows a
product: `ProductCard`, `ProductDetail`, `ChatProductChip`, `SharedLinkPreview`, `NotificationProductRef`,
`OrderLineItem` (when orders exist).

**4. Primary journey.** A buyer sees a product in a chat chip, taps it, and lands on the canonical product
detail with identical identity, media and seller — no duplicate listing, no divergent price.

**5. Alternate and connected journeys.** A seller edits a title; every surface reflects it after the
freshness budget; a product is unpublished and every surface shows the fallback rather than a stale card;
a shared link resolves to the canonical id, not a copy.

**6. Sections, controls and actions.** Not applicable as a screen. Contract rules:
- One `productId` is the only identifier in any payload or deep link.
- Surfaces reference the product; they never embed a price or availability as a stored copy.
- Card fields are a strict subset of detail fields and must agree.
- Displayed price is always labelled seller-stated.

**7. States.** Every surface must handle: loading (card-shaped skeleton), removed (card replaced by a
removal notice), unavailable (seller suspended), and stale (cached, labelled). These are the four states a
product reference can be in, and no surface may invent a fifth by rendering an empty card.

**8. Client state vs server authority.** Server is the single source for product identity and status. Any
client cache is bounded and labelled. No surface computes derived truth (e.g. "in stock") independently.

**9. API contracts (proposed).** A single projection is used by all surfaces:
`GET /v1/products/{id}?projection=card|detail|chip` → consistent `product` object with the fields permitted
for that projection. Batch resolution for lists: `POST /v1/products:batch` → `200 {products[], missingIds[]}`
so a chat or feed with many references resolves in one request and handles deletions explicitly.

**10. Data entities.** `Product` is the canonical entity; all other representations are projections. No
surface-specific product table exists. `ProductRef` (in posts and messages) stores only `productId`.

**11. Auth, authorization, privacy, consent.** Visibility is resolved per viewer at read time by one shared
policy function, so a product cannot be visible on one surface and hidden on another for the same viewer.

**12. Notifications, deep links, analytics, audit, moderation.** Deep link is always `/p/{productId}`. Any
notification referencing a product uses the same id. Analytics de-duplicates by `productId`. Moderation
state is read from the same source, so a removal propagates everywhere at once.

**13. Idempotency, concurrency, abuse, recovery.** Batch resolution is safe to retry and returns `missingIds`
rather than failing the whole list. Abuse: batch size caps.

**14. Dependencies and providers.** MKT-003, MKT-001, MKT-002, MKT-004, MKT-009, SOC-001 (product refs in
posts), MSG-001 (product chips), SRCH-001, P1-003 (deep links), P1-005 (projection contract).

**15. Disposition.** CORE (R1). This is an architectural invariant, and P1-005 must ratify it as an ADR.

**16. Acceptance criteria.** AC-MKT010a: the same `productId` renders identical title, seller and
seller-stated price across all six surfaces. AC-MKT010b: no surface stores a copied price that can diverge.
AC-MKT010c: a removed product yields a removal notice on every surface, never an empty card. AC-MKT010d:
batch resolution reports missing ids explicitly. AC-MKT010e: one shared visibility policy is used by all
surfaces (verified by a single-policy unit test plus a surface matrix test).

**17. Test evidence.** Unit: projection consistency, shared visibility policy. Integration: surface matrix
test (six surfaces × four states). Contract: projection and batch endpoints. Status: **NOT RUN**. This test
is a required R1 release gate in P1-007.

---

## MKT-015 — Inventory, reservation, expiry and concurrency protection

**Disposition:** CORE for **inventory truth and concurrency-safe stock handling**. Reservation, expiry and
cancellation-release are **modelled and inert** in R1 because they only matter once ordering exists
(MKT-007, GATED). The concurrency machinery is CORE because a seller editing stock from two devices must
never lose an update.

**1. Problem and value.** Overselling destroys trust, and sellers manage stock from phones. Value: stock is
correct under concurrent edits, and the model is ready for reservations without redesign when ordering
opens.

**2. Personas and permissions.** Sellers set stock (MKT-009). Buyers observe availability. The system
reserves only when ordering is enabled.

**3. Entry points and placement.** Seller Centre stock editor; product detail availability statement;
search/listing "out of stock" state.

**4. Primary journey (R1).** A seller sets stock to 5 for a variant → the product detail shows availability
consistent with that value → another seller device sets it to 3 → the final value is 3 and both edits are
recorded, with no lost update.

**5. Alternate and connected journeys.** Stock reaches zero → listing shows out of stock and the primary
action is disabled with a reason; seller restocks; a stale cached availability is corrected on refresh;
duplicate variants cannot share stock; when ordering opens, a reservation decrements available quantity and
expires back.

**6. Sections, controls and actions.** Numeric stock field with explicit save and a version guard, low-stock
warning, bulk update, "out of stock" toggle, per-variant stock when variants exist.

**7. States.** *Loading:* field disabled with the current known value. *Empty:* N/A. *Success:* confirmed
value with a timestamp. *Validation:* integer ≥ 0, upper bound per listing, cannot set stock for a variant
that does not exist. *Failure:* conflict detected → the UI shows the server value and asks the seller to
re-apply, never silently overwriting. *Offline:* stock edits blocked (a wrong stock number is a trust
failure) with a clear message. *Retry:* retry uses the latest version. *Disabled:* stock editing disabled
while the shop is suspended.

**8. Client state vs server authority.** Server owns quantity and version. The client must send the version
it read; a mismatch is a conflict, not a silent overwrite.

**9. API contracts (proposed).**
`GET /v1/seller/products/{id}/stock` → `200 {variants[{variantId, quantity, version, updatedAt}]}`
`PUT /v1/seller/products/{id}/stock` → `{variants:[{variantId, quantity, expectedVersion}]}` →
`200 {variants[]}` | `409 stock_conflict {current[]}`
Reservation (inert in R1, defined for MKT-013):
`POST /v1/inventory/reservations` → `{variantId, quantity, ttlSeconds}` → `201 {reservationId, expiresAt}`
`DELETE /v1/inventory/reservations/{id}` → `204`
Reservations return `409 insufficient_stock` and expire automatically.

**10. Data entities.** `StockLevel` (variantId, quantity, version, updatedAt),
`StockLedgerEntry` (variantId, delta, reason, at, actorId) — an append-only record so any quantity can be
explained, `Reservation` (id, variantId, quantity, state[held|released|expired|consumed], expiresAt).

**11. Auth, authorization, privacy, consent.** Only the owning shop edits stock. The ledger is internal and
never exposed to buyers. Availability shown to buyers is derived, never the raw quantity (showing exact
stock invites scraping and is unnecessary).

**12. Notifications, deep links, analytics, audit, moderation.** Notifications: out of stock and low stock
to the seller. Analytics: stock-out frequency. Audit: `stock.changed` with actor and before/after. No buyer
notification in R1 (back-in-stock alerts are MKT-005 deferred).

**13. Idempotency, concurrency, abuse, recovery.** **This is the core of the ID.** Optimistic concurrency
with a version on every stock write; a conflicting write is rejected with the current state rather than
merged. Reservation creation is atomic and must never oversell under concurrent requests (the acceptance
test uses parallel requests against real PostgreSQL — in-memory tests are explicitly not accepted, per the
Phase 0 governance position). Expiry is handled by a worker (REL-001) that must be idempotent and must
survive restart without double-releasing. Abuse: stock write rate limits.

**14. Dependencies and providers.** MKT-009, MKT-010, MKT-003, REL-001, MKT-013 (gated consumer), OBS-001.

**15. Disposition.** CORE (inventory truth, concurrency safety, ledger) with reservations modelled and
inert; reservation consumption belongs to MKT-013 (GATED).

**16. Acceptance criteria.** AC-MKT015a: two concurrent stock writes with the same version result in one
success and one `409` with current state. AC-MKT015b: every quantity change has a ledger entry explaining
it. AC-MKT015c: no lost update is possible under parallel writes against real PostgreSQL. AC-MKT015d:
reservation endpoints reject overselling under parallel requests (tested when ordering is enabled).
AC-MKT015e: buyer-facing availability never exposes raw quantity. AC-MKT015f: offline stock edits are
blocked, not queued.

**17. Test evidence.** Unit: version guard, ledger append. Integration: parallel stock writes and parallel
reservations against real PostgreSQL (SQLite/in-memory substitutes are not accepted evidence). Worker:
idempotent expiry across restart. Status: **NOT RUN**; the parallel-concurrency integration test is a
required gate before ordering is ever enabled.
