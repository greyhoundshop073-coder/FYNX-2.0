# FYNX 2.0 — Marketplace Product Experience Specification
**Version:** 0.2  
**Updated:** 2026-12-11  
**Status:** Canonical Marketplace domain product specification; current product decisions are reconciled to DEC-017, DEC-020, DEC-030, DEC-032, DEC-033 and DEC-036. It is a planning contract, not approval for live payments or custody.  
**Legacy basis:** Old FYNX workflows are reference evidence only and must not override FYNX 2.0 decisions.

## 1. Marketplace promise
Make discovering, evaluating, buying and selling feel simple while the platform strictly protects identity, inventory, payment state, fulfillment, disputes and seller payout.

A buyer-facing promise should be understandable: pay → payment protection is confirmed → seller fulfills → buyer inspects/confirms → eligible seller payout. If a problem is reported, the financial outcome is frozen for authorized review.

## 2. One canonical product
A product/listing is one authoritative record. Marketplace detail, Home feed product card, business storefront, paid promotion, share link, seller chat context, buyer order, review, stock and analytics reference that same product ID. Do not copy price, seller, stock or transaction state into separate surface-specific product records.

Unlisting/deleting a product must prevent new purchase actions while preserving valid historical order and review records according to retention policy.

## 3. Buyer experience and screen placement
### Marketplace landing
- Search field at the top, with recent searches and suggestions.
- Clear category entry and curated shelves.
- Personalized/relevant, trending and nearby shelves only when data quality and consent support them.
- Distinguish sponsored placements visibly.
- Avoid stacking multiple competing hero banners or repeating Marketplace title inside the same page.

### Search and category results
- Filters: category-specific attributes, price range, condition, location/delivery availability, seller rating/verification and availability.
- Sorting: relevance, newest, price, rating and popularity where meaningful.
- Active filter chips, clear-all, result count, pagination/infinite loading, empty/error/retry states.
- Preserve search/filter state when opening a product and returning.

### Product detail
- Product media gallery with consistent aspect ratio and accessible zoom.
- Title, price and currency, stock/availability, condition, variants/specifications.
- Seller identity, verification state, reputation and shop link.
- Delivery/pickup choices and estimated fees only when available from authoritative services.
- Clear primary action: Add to cart/Buy (when checkout is enabled); secondary action: Ask seller.
- Save/wishlist, share and report listing.
- Transparent policies, return/dispute eligibility and item-specific warnings.
- Product-linked chat includes product ID/context; chat is not authoritative for price, stock or order state.

### Buyer tools
- Wishlist and named collections; recently viewed; product comparison using normalized category attributes.
- Optional price/stock alerts with notification controls.
- Order list and clear timeline with payment, fulfillment, delivery/pickup, inspection, dispute and refund states.
- Receipts and fee breakdown.
- Verified-purchase reviews only; review edits/moderation and abuse reporting.

### Product-list research rules
- Provide category-relevant filters rather than a generic oversized filter list.
- Support combining multiple values in a filter group where appropriate.
- Show active filters as removable chips and provide clear-all.
- Show result counts where they help users understand the effect of a filter.
- On compact mobile screens, use a filter sheet/drawer with a clear “Show results” action; do not refresh the list unpredictably while users are still choosing filters.
- Preserve selected filters, sort and scroll position when a user opens a product and returns.
- Show essential scan information in product cards: image, title/type, price, rating and rating count when trustworthy, plus meaningful variants/availability.
- Represent variants within a canonical listing where possible rather than flooding search with duplicate cards.
- Category-specific attributes must be structured so buyers can compare relevant details.

### Product-detail research rules
- Make variant availability visible before the buyer commits to a selection.
- Present key product information, seller identity, price and fulfillment clearly.
- Keep the primary action and seller-contact action visually distinct.
- Avoid hiding essential buying information behind multiple expandable sections.

## 4. Seller experience
### Seller onboarding
- Create business/shop profile; identity/business verification appropriate to risk and market.
- Seller terms, contact and fulfillment settings.
- Payout destination verification only when legally/provider supported.
- Explain verification state and required next steps.

### Seller Centre
- Overview: orders needing action, stock warnings, performance summary.
- Products: create/edit/unlist, media, variants, attributes and moderation status.
- Inventory: stock, reserved quantity, low-stock alerts and adjustment audit.
- Orders: new, paid, preparing, shipped/ready for pickup, delivered/inspection, completed, disputed/cancelled.
- Fulfillment: shipping evidence/tracking or explicit pickup handover.
- Promotions: coupons/campaigns only when supported.
- Analytics: views, conversion, sales, returns and promotion results with definitions.
- Reviews and customer messages; shop settings, policies, team permissions and support.
- Never show payout as successful until provider verification and backend ledger reconciliation confirm it.

The governing security, privacy and financial controls are in FYNX_SECURITY_PRIVACY_AI_RULES.md; engineering verification gates are in FYNX_ENGINEERING_AND_DELIVERY_RULES.md.

## 5. Trust, protected transactions and financial correctness
Keep separate state machines for order, payment/provider, protected funds/custody, inventory reservation, fulfillment/inspection, refund/dispute and seller payout.

Core invariants: no payout during active dispute/conflicting refund; no successful refund and payout for same order; no duplicate payment/refund/payout; mobile callbacks are not authoritative; verify provider signature/reference/amount/currency/order ownership; reconcile delayed/out-of-order events idempotently; use transactional state changes; never trust client totals or identities; expire/release inventory reservations safely; seller cannot manufacture buyer receipt; scope evidence and explicit admin roles; audit every financial transition.

Paystack is the preferred first Nigeria payment-integration candidate under DEC-017, subject to FYNX account eligibility, current provider terms and written approval for the exact marketplace flow. A provider's general payment acceptance or split-settlement capability is not escrow or protected custody. Protected-funds/escrow, delayed settlement, custody, seller payout and Wallet money movement must not launch until qualified legal review and written provider approval confirm the exact custody, settlement, refund and payout structure for Nigeria under DEC-020.

## 6. Pricing and fee transparency
Checkout displays product subtotal, delivery/pickup cost, marketplace fee (if any), payment fee treatment, discount/credit and final total. Server calculates amounts and snapshots the applied fee policy when payment commits. Provider fee, platform fee and seller net proceeds remain distinct.

## 7. Fulfillment
Delivery and pickup are separate flows. The initial FYNX model is seller-arranged local delivery or seller/customer pickup; FYNX does not own a delivery fleet and does not require a carrier API. Sellers define delivery coverage and fees, and buyers see the applicable amount before checkout. Delivery may capture seller-arranged rider details, dispatch status and evidence. A rider/seller delivery report is not buyer receipt confirmation. Pickup requires explicit handover confirmation. Both feed the buyer order timeline and inspection eligibility. Automatic completion stops when an active dispute exists.

## 8. Advertising and discovery
Campaigns may promote canonical products, businesses or posts. Campaigns need separate approval, budget, targeting, payment, status, metrics and audit records. Ads link to existing products; they do not create duplicate stock or checkout systems. Paid placements are labeled and cannot override seller eligibility, privacy or relevance safeguards.

## 9. AI inside Marketplace
- Buyer: natural-language search, compare options, explain product differences and provide a buyer checklist from available listing facts.
- Seller: draft descriptions, suggest missing attributes, improve photo checklist and draft customer replies.
- Trust: explain warning signals carefully; never assert fraud as fact without evidence.
- Generated claims must be checked against actual listing data; seller confirms generated listing content before publishing.
- AI cannot alter price, stock, payment, order or payout state without explicit confirmation and server authorization.

## 10. Navigation and visual hierarchy
Marketplace needs a first-class, easy-to-find entry. Marketplace is a prominent first-class destination inside Discover and is also reachable from Home product cards, product tags and shop/business profiles; it is not a sixth bottom tab under DEC-030. Do not bury Marketplace behind multiple menus. Seller Centre is a role-aware workspace inside Marketplace, not another consumer bottom tab.

Mirror-glass visual language is restrained: product photos remain clear, text contrast stays high, filter chips/cards align to a grid, and surfaces do not compete with product information. One screen title only; no repeated Marketplace heading in nested sections. Primary action position remains consistent.

## 11. Release staging proposal
- MVP foundation: catalogue, categories, search/filter, product detail, seller shops, seller onboarding, product-linked chat, wishlist, moderation/reporting.
- Transaction release gate: cart/checkout, payment-provider integration, protected funds/custody, orders, fulfillment, inspection, disputes, refunds, payouts and reconciliation only after provider/legal/security sign-off and adversarial testing.
- Growth capabilities: promotions, ads, advanced analytics, compare/price alerts, richer seller tools and AI shopping/seller assistance.

These are proposals; final release boundaries must be approved after market/provider decisions.

## 12. Acceptance journeys
1. Buyer discovers product, filters, opens detail, saves, returns to search with filters retained.
2. Buyer opens seller chat from product; both parties see correct product context.
3. Seller creates listing; validation, media upload, moderation, stock and publish state are correct.
4. Seller unlists item; new purchase is blocked while old order history remains intact.
5. Checkout computes server total and fee snapshot; duplicate taps/retries do not create duplicate charges.
6. Delayed/duplicate/out-of-order payment webhooks reconcile idempotently.
7. Seller fulfills using delivery or pickup-specific confirmation.
8. Buyer confirms correct item or opens dispute; dispute freezes conflicting payout/refund.
9. Authorized resolution creates exactly one valid financial outcome.
10. Provider payout/refund failure or reversal is reconciled and shown accurately.
11. Ad points to canonical product; expired/unlisted product cannot be purchased from stale ad/feed card.
12. AI-generated description is reviewed by seller; AI cannot publish or change price/stock without confirmation.

## 13. Evidence and status
This spec is a product proposal informed by FYNX_MARKETPLACE_MASTER_ARCHITECTURE.md in the old repository. The old source contains substantial marketplace code and verifier scripts, but none of the above is certified for FYNX 2.0 until independently implemented and tested.

## 14. Old FYNX buyer-protection and local-delivery workflow — ADAPT

The old FYNX repository's Marketplace architecture and backend implement the following product behavior. Preserve the user outcome while independently validating the new architecture and provider arrangement.

### Protected order lifecycle
1. Buyer checkout creates a canonical protected order before payment and reserves inventory.
2. Payment is confirmed server-side through provider verification/webhook reconciliation; client redirects are not authoritative.
3. A paid order creates/maintains a protected-funds state. Seller payout is not eligible merely because payment succeeded.
4. Seller prepares and dispatches the item or completes pickup handover.
5. Seller/local rider may record dispatch and delivery evidence. The seller/rider cannot confirm receipt for the buyer.
6. Buyer independently confirms receipt. Only then does the inspection window begin.
7. FYNX 2.0's proposed default inspection window is 24 hours after buyer-confirmed receipt under DEC-033. Seller/rider delivery evidence does not start the timer. An active dispute pauses automatic completion and conflicting payout/refund. The 24-hour policy requires category-aware consumer-policy/legal validation before activation; do not display it as a guaranteed legal right until that review is complete.
8. If the buyer reports a problem, the order and protected funds are disputed/frozen. Automatic completion and payout are blocked.
9. Authorized resolution results in exactly one valid outcome: refund or seller release/payout eligibility. Refund and payout are mutually exclusive and idempotent.
10. Payout is only reported successful after provider transfer verification/webhook and ledger reconciliation.

### Seller-arranged delivery settings
- Seller configures delivery availability, coverage (country/state/city or approved local zones), base delivery fee, optional additional-item fee and optional fee cap.
- Pickup is an independent method and is not presented as delivery.
- Seller arranges the local rider/courier and records the appropriate delivery contact/evidence.
- Delivery evidence may include recipient name, delivery note and photo reference, with data minimization and retention controls.
- Buyer sees delivery fee and coverage before paying.
- No carrier API is required for the initial launch model. Future carrier integrations are optional adapters.
- Old code also contained a FYNX-account driver type; do not interpret that as an approved FYNX fleet.

### Multi-seller checkout
A single cart can group products from several sellers, but the backend creates seller-specific child orders under a checkout group. Each child order retains its seller, item/variant/quantity, price snapshot, delivery/pickup choice, fee, inventory reservation, fulfillment, dispute and payout state. Whether a single provider charge can safely cover multiple sellers and how the provider supports split/settlement must be confirmed before live activation.

### Provider boundary
The old repository's Paystack integration is historical evidence only. The current DEC-020 rule controls: no live custody/escrow, protected-funds holding, delayed settlement, split settlement, seller payout or Wallet money movement until legal review and written provider approval for FYNX's exact marketplace model. Paystack's general payment acceptance approval does not establish those permissions.

### Commercial fee
The selected product direction under DEC-036 is a seller-paid FYNX platform service fee, disclosed before seller activation and deducted from seller proceeds under an approved settlement model. No percentage is selected. The old repository's historical 5% default is not a current candidate or approved rate and must not appear in UI, code, sample calculations or seller terms. The exact rate, category exceptions, tax treatment, provider-fee bearer, refund/chargeback treatment and settlement calculation require a separate financial model and Project Owner approval.
