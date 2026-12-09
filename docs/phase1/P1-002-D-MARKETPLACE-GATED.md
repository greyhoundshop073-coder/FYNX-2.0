# FYNX 2.0 — P1-002 Buildable Specifications (D): Marketplace Ordering and Financial Gates

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** MKT-006, MKT-007, MKT-008, MKT-011, MKT-012, MKT-013, MKT-014, MKT-016 = **8 Feature Register IDs**
**Template:** `P1-002-TEMPLATE-AND-CONVENTIONS.md`

**Reading rule for this file.** Two features here are live in R1 (MKT-006 product-context messaging,
MKT-014 handover/inspection *model*). The rest are **GATED**: specified fully so Phase 2 can build them
without redesign, but shipped behind a server-side flag that is **off by default**, with no enabled-looking
control in the client. A gated specification is not an approval. Each gated ID names its approval trigger,
owner and required evidence, and none of those approvals exists today.

---

## MKT-006 — Product-context buyer/seller messaging

**Disposition:** CORE · **Personas:** PM, CR, BY, SL · **Domain owner:** Marketplace / Messaging

**1. Problem and value.** In an R1 with no checkout, the product-context conversation **is** the transaction.
Value: a buyer asks about a specific variant and the seller answers with the product in front of them, with
no phone numbers exchanged.

**2. Personas and permissions.** Buyer and seller participants. Seller staff with the messaging permission
(BIZ-001) may answer as the shop, visibly labelled. Blocked parties cannot initiate (SAF-001).

**3. Entry points and placement.** "Contact seller" on product detail (MKT-003) — the primary R1 action;
"Message buyer" from a notification; a product chip inside an existing thread (MSG-001).

**4. Primary journey.** Buyer taps "Contact seller" → a thread opens with a product context card (image,
title, seller-stated price, selected variant) and a suggested opening message → buyer sends → seller sees
the product card and replies.

**5. Alternate and connected journeys.** The same buyer contacts the seller about a second product → a
**new thread with its own context** is created rather than hijacking the first, or the existing thread gains
a second product card (R1 rule below); seller opens the product from the card; buyer saves the product
(MKT-005); buyer blocks or reports (SAF-001); the product is later removed → the card shows a removal notice
in the thread.

**6. Sections, controls and actions.** Thread header with shop identity and verification badge; pinned
product context card (tap to open MKT-003); composer with text, image attach (MSG-005), send; overflow
(open shop, view product, block, report). Suggested openers are static text the user may edit or ignore —
never auto-sent.

**7. States.** *Loading:* thread skeleton with the product card resolved first, since it is the reason the
user is here. *Empty:* the thread always starts with the context card, so "empty" means "no messages yet"
plus the card. *Success:* message sent with delivery state (MSG-004). *Validation:* empty message blocked;
context card missing (product removed before thread creation) blocks thread creation with a clear message.
*Failure:* thread creation failure keeps the user on product detail with retry, never on a blank chat.
*Offline:* thread creation blocked with a clear message (a context-less thread is worse than none); reading
cached threads allowed. *Retry:* thread creation is idempotent per (buyer, shop, product) so a retry never
creates duplicates. *Disabled:* messaging disabled when the seller is suspended or the buyer is blocked,
with the reason.

**8. Client state vs server authority.** Server owns thread identity, product context, participants and
delivery. Client never fabricates a context card from cached product data without marking it stale.

**9. API contracts (proposed).**
`POST /v1/conversations/product` (Idempotency-Key) → `{productId, variantId?, openingMessage?}` →
`200 {conversation, context}` (existing thread for the same buyer+shop+product is returned, not duplicated)
`GET /v1/conversations/{id}/context` → `200 {product{...card projection}, availabilityState}`
Message send reuses `MSG-001`.

**10. Data entities.** `Conversation` (+ `contextType=product`, `contextProductId`),
`ConversationContext` (conversationId, productId, variantId, createdAt), `ProductRef` reuse (MKT-010).
Lifecycle: the context card survives product removal as a notice; the conversation itself is never deleted
because the product was deleted.

**11. Auth, authorization, privacy, consent.** The seller receives the buyer's display identity only, never
a phone number or email. Product context is a reference (MKT-010), so the buyer sees the seller-stated price
at read time, marked as such. Business inbox access follows OD-17/OD-18.

**12. Notifications, deep links, analytics, audit, moderation.** Seller notified once per new thread, not per
message (NTF-003 dedupe). Deep link `/m/{conversationId}`. Analytics: **product view → contact-seller
conversion** is the R1 marketplace north-star metric. Audit: `conversation.created` with context. Moderation:
reported threads enter SAF-002; product removal does not delete the conversation.

**13. Idempotency, concurrency, abuse, recovery.** Thread creation is idempotent per (buyer, shop, product)
and transactional, so double-tapping "Contact seller" yields one thread. Abuse: contact-seller rate limits
per buyer per shop per day, with a stated limit; spam velocity signals (SAF-003); a seller cannot message a
buyer first without an existing thread in R1.

**14. Dependencies and providers.** MKT-003, MKT-004, MSG-001, MSG-004, MSG-005, MKT-010, SAF-001, SAF-003,
BIZ-001, NTF-003.

**15. Disposition.** CORE (R1). **This is the R1 substitute for checkout** and must be reliable before any
gated ordering work begins.

**16. Acceptance criteria.** AC-MKT006a: tapping "Contact seller" twice creates exactly one thread.
AC-MKT006b: the thread always shows the correct product context, including the selected variant.
AC-MKT006c: no phone number or email is ever exposed to either party. AC-MKT006d: a removed product shows a
removal notice in the thread, not a broken card. AC-MKT006e: a blocked party cannot create a thread.
AC-MKT006f: per-buyer contact limits are enforced server-side and stated in the UI when hit.

**17. Test evidence.** Unit: idempotent thread creation, context projection. Integration: product removal →
thread context notice. E2E: product detail → contact → seller reply → open product from card. Security:
contacting a blocked seller, phone-number leakage scan on payloads. Status: **NOT RUN**.

---

## MKT-007 — Cart, checkout, payment and order confirmation

**Disposition:** **GATED** · **Personas:** PM, CR, BY · **Domain owner:** Marketplace / Payments

**Gate statement.** Requires, in order: (1) an approved payment provider contract (PAY-001), (2) legal
determination of the checkout/consumer-protection position in the launch market (CMP-005, CMP-001), (3)
MKT-012 fee policy decided by the Project Owner, (4) MKT-015 reservation concurrency evidence passing on
real PostgreSQL, (5) MKT-013 order state machine reviewed by Security. **None of these exist.** Owner:
Project Owner + Project Lead. Evidence required: written provider approval, a signed-off fee policy, and
passing concurrency/contract tests.

**1. Problem and value.** Checkout converts intent into an order. Value when enabled: a buyer completes a
purchase in a few taps with a clear, final total and a confirmed order.

**2. Personas and permissions.** Buyer purchases; seller fulfils; support may view and assist with an audit
record; nobody may silently alter a placed order's financial terms.

**3. Entry points and placement.** Cart entry from product detail and shop; checkout is a linear flow, never
a tab. Reached only when the ordering flag is on.

**4. Primary journey.** Add to cart → review cart (items, quantities, seller-stated prices, fees shown
separately) → checkout: delivery or pickup, address, order summary with an itemised total → authorise
payment → order confirmed with a stable order number and a receipt.

**5. Alternate and connected journeys.** Payment authorisation declined with a recoverable path; payment
pending with an honest "confirming" state; cart item becomes unavailable between add and checkout; partial
multi-seller cart split into sub-orders; buyer abandons and returns to a preserved cart; buyer contacts the
seller about a cart item (MKT-006).

**6. Sections, controls and actions.** Cart (line items, quantity stepper, remove, per-seller grouping,
subtotal), checkout steps (delivery/pickup, address, review, pay), order summary (items, fees itemised,
total), payment method selection, place-order button with a single-submit guard, confirmation screen.

**7. States.** *Loading:* summary recomputed with a visible "recalculating" state, place-order disabled
during it. *Empty:* empty cart explains itself and routes to Marketplace. *Success:* order number, total
paid, next-step expectation, receipt access. *Validation:* quantity bounds, address completeness, unsupported
region. *Failure:* authorisation failure states the reason category and preserves the cart; a timeout is
shown as **unknown** with a "check your orders" path, never as success or plain failure. *Offline:* checkout
blocked entirely (never queued) with an explicit message. *Retry:* place-order is idempotent by key and a
retry returns the same order. *Disabled:* place-order disabled with a reason when any line is unavailable or
the flag is off.

**8. Client state vs server authority.** Server owns prices at checkout, fees, totals, stock reservation and
order creation. The client may display a cart but must never compute a total that it then submits. Any
client-computed total is illustrative only and is re-rendered from the server before payment.

**9. API contracts (proposed, gated).**
`POST /v1/cart/items` → `{productId, variantId, quantity}` → `201 {cart}`
`PATCH /v1/cart/items/{id}` → `{quantity}` → `200 {cart}` | `409 unavailable`
`GET /v1/cart` → `200 {cart{sellers[], subtotal, fees[], total, currency}}`
`POST /v1/checkout/sessions` → `{cartId, fulfilment, addressId, idempotencyKey}` → `201 {session, quote}`
`POST /v1/orders` (Idempotency-Key) → `{sessionId, paymentMethodId}` → `201 {order}` |
`402 payment_declined {reason}` | `409 price_changed {quote}` | `409 unavailable`
`GET /v1/orders/{id}` → `200 {order}`

**10. Data entities.** `Cart` (id, buyerId, currency, updatedAt), `CartItem` (cartId, productId, variantId,
quantity, sellerStatedPriceAtAdd), `CheckoutSession` (id, cartId, quote, expiresAt, state),
`Order` (id, buyerId, sellerId, currency, totals{fees[]}, state, createdAt, idempotencyKey),
`OrderLine` (orderId, productId, variantId, quantity, unitPrice, lineTotal),
`FeeSnapshot` (see MKT-012), `Payment` (see PAY-001).

**11. Auth, authorization, privacy, consent.** A buyer sees only their own cart and orders. Seller sees only
order lines addressed to them, with the delivery details required to fulfil — nothing more. Address and
contact data are minimised and retained per CMP-002. Payment credentials never touch FYNX servers; only a
provider token is stored.

**12. Notifications, deep links, analytics, audit, moderation.** Order confirmation to buyer and seller,
payment failure notice, price-change notice before payment. Deep link `/orders/{id}`. Analytics: cart
abandonment, checkout completion. Audit: `order.created`, `payment.authorised`, `price_changed_at_checkout`
— immutable financial audit. Moderation: prohibited-item checks at checkout as well as at listing.

**13. Idempotency, concurrency, abuse, recovery.** Place-order is idempotent by key and atomic: stock
reservation, order creation and payment intent must not half-succeed. Price change between cart and payment
must abort with a re-quote rather than charging a different amount. Abuse: purchase rate limits, velocity
and card-testing signals (SAF-003), bot resistance on the pay step. Recovery: a crash mid-checkout must
resolve to either no order or one order with a known payment state — never an ambiguous charge.

**14. Dependencies and providers.** PAY-001, PAY-002, MKT-012, MKT-013, MKT-015, MKT-008, MKT-003, MKT-004,
MKT-009, CMP-001, CMP-004, CMP-005, GLO-001, SAF-003.

**15. Disposition.** GATED (R1-gated, off).

**16. Acceptance criteria (when enabled).** AC-MKT007a: the total displayed at confirmation equals the total
charged. AC-MKT007b: a duplicate place-order request yields one order. AC-MKT007c: a price change between
cart and pay aborts with a re-quote and charges nothing. AC-MKT007d: a payment timeout shows an unknown
state with an order-check path. AC-MKT007e: no line can be ordered beyond available stock under concurrency.
AC-MKT007f: fees are itemised and sum exactly to the total. AC-MKT007g: with the flag off, no cart or
checkout control is reachable or rendered as enabled.

**17. Test evidence.** Unit: total arithmetic, fee itemisation, idempotency key handling. Integration:
concurrent checkout against real PostgreSQL (no in-memory substitute). Contract: six endpoints including
`402`/`409`. Provider: sandbox authorisation, decline, timeout. Status: **NOT RUN** and **NOT AUTHORISED** —
the gate is closed.

---

## MKT-008 — Fulfilment, tracking, returns, refunds and disputes

**Disposition:** **GATED** · **Personas:** PM, CR, BY, SL, SU, MO · **Domain owner:** Marketplace / Ops

**Gate statement.** Requires MKT-007 enabled, MKT-014 handover evidence live, a refund policy decided by the
Project Owner with legal input (CMP-001), and provider refund capability proven in sandbox (PAY-002). Owner:
Project Owner + Ops. Evidence: written refund policy, sandbox refund evidence, dispute SLA defined.

**1. Problem and value.** Value when enabled: a buyer knows where their order is and can raise a problem
without leaving the app; a seller has a defensible process.

**2. Personas and permissions.** Seller fulfils and marks dispatch; buyer confirms receipt and raises
issues; support and moderators act on disputes under SAF-002 with audit; nobody may alter an order's
financial history.

**3. Entry points and placement.** Order detail; `Me → Orders`; seller order queue in Seller Centre;
notification deep links.

**4. Primary journey.** Seller marks dispatched with optional tracking reference → buyer sees status →
buyer receives and confirms → order completes. If something is wrong: buyer opens an issue → seller
responds → resolution (replace, refund, return) → closed.

**5. Alternate and connected journeys.** Buyer does not receive → non-delivery claim after a stated window;
buyer rejects on inspection (MKT-014); seller cancels with a reason; refund issued in full or partial;
dispute escalated to support; chargeback arrives later (PAY-002).

**6. Sections, controls and actions.** Order timeline (placed, paid, dispatched, delivered, completed),
tracking reference (a plain reference in R1 — no third-party courier integration is assumed), "Confirm
receipt", "Report a problem", issue thread with attachments, resolution selector (seller), escalate,
refund status.

**7. States.** Standard eight; plus *awaiting dispatch*, *in transit (seller-reported)*, *delivered
unconfirmed*, *auto-complete window*, *disputed*, *refund pending*, *refunded*, *cancelled*.

**8. Client state vs server authority.** Server owns the order state machine; every transition is a recorded
event with an actor. Client never advances a state locally.

**9. API contracts (proposed, gated).**
`POST /v1/orders/{id}/dispatch` → `{trackingRef?, evidenceMediaIds[]}` → `200 {order}`
`POST /v1/orders/{id}/confirm-receipt` → `200 {order}`
`POST /v1/orders/{id}/issues` → `{type[not_received|damaged|wrong_item|other], description, mediaIds[]}` →
`201 {issue}`
`POST /v1/issues/{id}/resolution` → `{type[replace|refund_full|refund_partial|return|reject], amount?}` →
`200 {issue}`
`POST /v1/orders/{id}/cancel` → `{reason}` → `200 {order}` | `409 not_cancellable`

**10. Data entities.** `Order` (+ state, timestamps per state), `OrderEvent` (orderId, fromState, toState,
actorId, at, metadata), `Shipment` (orderId, trackingRef, dispatchedAt, evidenceMediaIds[]),
`Issue` (id, orderId, type, state, openedBy, description, mediaIds[]), `Resolution` (issueId, type, amount?,
decidedBy, at), `Refund` (orderId, amount, state — PAY-002).

**11. Auth, authorization, privacy, consent.** Buyer and seller see only their side plus what fulfilment
requires. Dispute evidence is visible to both parties and to support, not to the public. Address data is
retained only as long as fulfilment and legal obligations require (CMP-002).

**12. Notifications, deep links, analytics, audit, moderation.** Notifications on each state change relevant
to the recipient, deduplicated. Deep link `/orders/{id}` and `/issues/{id}`. Analytics: time-to-dispatch,
dispute rate. Audit: every transition, immutably. Moderation: repeat-offender sellers and buyers feed SAF-003.

**13. Idempotency, concurrency, abuse, recovery.** Each transition is idempotent and guarded by the current
state (a stale client cannot double-advance). Refund and resolution are idempotent and reconciled against
the provider. Abuse: false-claim patterns, serial refunders, review manipulation links (MKT-009).

**14. Dependencies and providers.** MKT-007, MKT-014, PAY-002, SAF-002, SAF-003, NTF-003, CMP-002, CMP-004,
ADM-002, REL-001.

**15. Disposition.** GATED (R1-gated, off).

**16. Acceptance criteria (when enabled).** AC-MKT008a: no state transition can be skipped or repeated by a
stale client. AC-MKT008b: every transition is present in the audit trail with an actor. AC-MKT008c: a refund
is reconciled against the provider and cannot be issued twice. AC-MKT008d: dispute evidence is not publicly
reachable. AC-MKT008e: with the flag off, order and issue surfaces are unreachable.

**17. Test evidence.** Unit: state machine guards. Integration: transition concurrency. Provider: sandbox
refund and partial refund. Status: **NOT RUN**, gate closed.

---

## MKT-011 — Campaign advertising (review, budgets, targeting, payment, metrics)

**Disposition:** **LATER (R2)** · **Personas:** BY, BO, AD · **Domain owner:** Project Lead

**1. Problem and value.** Value when built: sellers can pay for reach with measurable results. Explicitly
deferred: advertising before a reliable marketplace is a revenue trap that damages buyer trust.

**2. Personas and permissions.** Seller creates a campaign within a budget; admin reviews and can reject;
billing follows CMP-005. Requires a functioning MKT-007/PAY-001.

**3. Entry points and placement.** Seller Centre → Promotions (R2); admin review queue in ADM-002.

**4. Primary journey (R2).** Create campaign → choose placement and budget → submit for review → approved →
runs within budget → report on impressions and conversions.

**5. Alternate and connected journeys.** Rejected with reason; paused mid-flight; budget exhausted; refund
of unused budget; campaign tied to a product that is later removed.

**6. Sections, controls and actions.** Campaign form, budget and schedule, creative selection, review status,
performance report, pause/end.

**7. States.** Standard eight; plus *pending review*, *active*, *paused*, *exhausted*, *ended*.

**8. Client state vs server authority.** Server owns spend, pacing and delivery; the client never estimates
billing.

**9. API contracts (proposed, R2).** `POST /v1/campaigns`, `PATCH /v1/campaigns/{id}`,
`GET /v1/campaigns/{id}/report`, `POST /v1/campaigns/{id}/pause`.

**10. Data entities.** `Campaign` (id, shopId, placement, budget, schedule, state, reviewState),
`CampaignSpend` (campaignId, day, amount), `CampaignMetric` (campaignId, impressions, clicks, conversions).

**11. Auth, authorization, privacy, consent.** Only the owning shop manages its campaign. Targeting may not
use protected attributes; audience data is aggregated. Spend is billed through the approved provider only.

**12. Notifications, deep links, analytics, audit, moderation.** Review outcome and budget-exhausted
notifications. Audit for every spend-affecting action. Moderation review of creative before delivery.

**13. Idempotency, concurrency, abuse, recovery.** Spend updates are transactional and idempotent per day
bucket; delivery stops exactly at budget. Abuse: fraudulent click detection.

**14. Dependencies and providers.** MKT-007, PAY-001, CMP-005, ADM-002, OBS-001.

**15. Disposition.** LATER (R2). Not built, not partially built, in R1.

**16. Acceptance criteria (R2).** Spend never exceeds budget; every billed impression is attributable; a
removed product's campaign stops delivering.

**17. Test evidence.** Deferred. R1 asserts no advertising surface, placeholder or "promote" control exists.

---

## MKT-012 — Fee breakdown, immutable order fee snapshot, seller net accounting

**Disposition:** **GATED** · **Personas:** BY, BO, AD, SU · **Domain owner:** Marketplace / Finance

**Gate statement.** Requires a **fee policy decision by the Project Owner** (commission, who pays, rounding,
currency, tax treatment) plus legal review of consumer-facing fee disclosure (CMP-001). Owner: Project
Owner. Evidence: written fee policy, legal sign-off on disclosure, and a rounding specification with worked
examples. **No fee policy exists**, so this specification deliberately contains no numbers.

**1. Problem and value.** Value when enabled: a buyer sees exactly what they pay and why; a seller can
reconcile net proceeds without contacting support; finance can audit any historical order.

**2. Personas and permissions.** Buyer sees their own fee breakdown; seller sees fees on their own orders;
finance/support see all with audit; nobody may edit a snapshot after the order is placed.

**3. Entry points and placement.** Checkout summary; order detail (buyer and seller views); Seller Centre
earnings; statement/receipt.

**4. Primary journey.** At checkout the buyer sees items, each fee as a named line, and the total → the order
stores an immutable snapshot → the seller's view shows gross, each fee, and net → a later fee-policy change
never alters that order.

**5. Alternate and connected journeys.** Partial refund recalculates against the original snapshot, not
current policy; a policy change is announced and applies only to new orders; a seller disputes a fee through
support with the snapshot as evidence.

**6. Sections, controls and actions.** Itemised fee list (name, basis, amount), total, seller net summary,
snapshot reference (version, created time), statement export.

**7. States.** Standard eight; plus *policy version mismatch* (surfaced to support, never to the buyer as an
error). Rounding must be deterministic and displayed consistently.

**8. Client state vs server authority.** The server computes and stores the snapshot; the client only
renders it. The client never recomputes fees for display.

**9. API contracts (proposed, gated).**
`GET /v1/orders/{id}/fees` → `200 {snapshotVersion, currency, lines[{code, name, basis, amount}], total}`
`GET /v1/seller/earnings?cursor=` → `200 {items[{orderId, gross, fees[], net}], totals}`
Fee policy administration: `POST /v1/admin/fee-policies` (privileged, audited, effective-dated).

**10. Data entities.** `FeePolicy` (version, effectiveFrom, rules, createdBy), `FeeSnapshot` (orderId,
policyVersion, lines[], total, createdAt — **append-only**), `SellerEarning` (orderId, gross, fees, net,
state). Invariant: `sum(line.amount) == total` and `gross - sum(fees) == net`, enforced by test.

**11. Auth, authorization, privacy, consent.** Fee data is visible only to the parties of that order and to
audited staff roles. Snapshots are immutable; corrections are new compensating records, never edits.

**12. Notifications, deep links, analytics, audit, moderation.** Notification on fee-policy change affecting
future orders. Audit: `fee_policy.created`, `fee_snapshot.created`, `fee_snapshot.corrected`. Analytics:
effective take rate.

**13. Idempotency, concurrency, abuse, recovery.** Snapshot creation is atomic with order creation — an order
without a snapshot must be impossible (enforced by a constraint and a test). Rounding is specified to the
minor unit with a documented rule (half-up vs banker's) chosen once and tested.

**14. Dependencies and providers.** MKT-007, PAY-001, PAY-002, ADM-001, CMP-001, GLO-001.

**15. Disposition.** GATED (R1-gated, off). No fee value is invented here.

**16. Acceptance criteria (when enabled).** AC-MKT012a: fee lines sum exactly to the total for every order.
AC-MKT012b: `gross - fees = net` for every seller earning record. AC-MKT012c: changing the fee policy never
alters an existing snapshot. AC-MKT012d: a refund uses the original snapshot. AC-MKT012e: no order exists
without a snapshot.

**17. Test evidence.** Unit: arithmetic invariants with property-based cases including rounding edges.
Integration: atomic order+snapshot creation. Status: **NOT RUN**, gate closed.

---

## MKT-013 — Protected order lifecycle, escrow state machine, dispute-safe release/refund

**Disposition:** **GATED** · **Personas:** PM, CR, BY, SU, MO, AD · **Domain owner:** Marketplace / Security

**Gate statement.** Requires a **legal determination on fund custody/escrow** in the launch market
(CMP-005) — this is a licensing question, not an engineering preference — plus MKT-012 fee policy, PAY-001
provider capability for delayed capture or split settlement, and a Security review of the state machine.
Owner: Project Owner + Security. Evidence: written legal opinion on custody, provider confirmation that the
chosen mechanism is supported, and a passing state-machine test suite. **No legal determination exists.**

**1. Problem and value.** Value when enabled: a buyer's money is not released to a seller before delivery is
confirmed, and a dispute has a defined outcome rather than an argument.

**2. Personas and permissions.** Buyer confirms or disputes; seller fulfils; the system releases on a defined
trigger; support resolves disputes; moderators handle abuse. No human may unilaterally move funds outside a
documented, audited process (OD-19).

**3. Entry points and placement.** Order detail timeline; dispute flow; support case view (SAF-002);
admin reconciliation (ADM-003).

**4. Primary journey.** Payment authorised → funds held → seller dispatches → buyer confirms receipt or the
auto-confirm window elapses → release to seller → order completed.

**5. Alternate and connected journeys.** Buyer disputes before confirmation → release frozen → evidence →
resolution → refund or release; seller never dispatches → auto-refund; buyer unresponsive → auto-confirm
after a stated window with a notice in advance; chargeback after release → recovery process (PAY-002).

**6. Sections, controls and actions.** Timeline with explicit fund state (authorised, held, released,
refunded), dispute entry with evidence, resolution controls for support, release/refund status.

**7. States.** `authorised → held → (released | refunded | partially_refunded)`; `disputed` freezes
transitions. Every state must be reachable and none skippable; the state machine is the specification.

**8. Client state vs server authority.** The server is the only authority on fund state; every transition is
an event with an actor and a reason. The client displays, never infers.

**9. API contracts (proposed, gated).**
`POST /v1/orders/{id}/disputes` → `{reason, description, evidenceMediaIds[]}` → `201 {dispute}`
`POST /v1/disputes/{id}/resolve` → `{outcome[release|refund_full|refund_partial], amount?, note}` →
`200 {dispute}` | `409 not_permitted`
`GET /v1/orders/{id}/fund-state` → `200 {state, events[]}`

**10. Data entities.** `Order` (+ fundState), `FundEvent` (orderId, from, to, amount, actorId, reason, at —
append-only), `Dispute` (id, orderId, state, openedBy, evidence), `DisputeResolution` (disputeId, outcome,
amount?, decidedBy, at). Invariant: fund events replay to the current state (testable by replay).

**11. Auth, authorization, privacy, consent.** Only support roles with the dispute permission may resolve,
and every resolution is audited with the actor and reason. Evidence is visible to both parties. No staff
member can move funds without a linked dispute or documented process.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications at each fund-state change to
the affected party. Audit is immutable and reconciled with the provider ledger (MKT-016). Analytics: release
latency, dispute rate.

**13. Idempotency, concurrency, abuse, recovery.** Every transition is idempotent and state-guarded;
concurrent dispute and confirm requests resolve deterministically (dispute wins, release is blocked).
Provider operations are reconciled, never assumed. Recovery: a crash mid-release must be resolvable from the
provider's record, not from local memory alone.

**14. Dependencies and providers.** MKT-007, MKT-008, MKT-012, MKT-014, MKT-016, PAY-001, PAY-002, CMP-005,
SAF-002, ADM-003, OD-19.

**15. Disposition.** GATED (R1-gated, off).

**16. Acceptance criteria (when enabled).** AC-MKT013a: funds cannot be released before a valid trigger.
AC-MKT013b: an open dispute always blocks release. AC-MKT013c: replaying fund events reproduces the current
state exactly. AC-MKT013d: every fund movement has an actor, reason and provider reference. AC-MKT013e: no
API path allows a staff user to move funds without a dispute or documented process.

**17. Test evidence.** Unit: state machine exhaustiveness (every illegal transition rejected). Integration:
concurrent dispute/confirm. Replay: event-sourced reconstruction. Provider: sandbox hold/capture/refund.
Status: **NOT RUN**, gate closed.

---

## MKT-014 — Delivery vs pickup handover, evidence, inspection, completion

**Disposition:** CORE for the **handover model and inspection/completion definitions**; the *fund release*
consequence is GATED under MKT-013.

**1. Problem and value.** Even before payments exist, buyers and sellers need a shared understanding of how a
handover happens and what "complete" means. Value: R1 defines the model so ordering can be built on it
without redesign, and sellers can state delivery/pickup terms truthfully today.

**2. Personas and permissions.** Seller states fulfilment options; buyer selects at checkout (when enabled);
both can record handover evidence; support adjudicates disputes.

**3. Entry points and placement.** Product detail (fulfilment options the seller offers); shop policies;
checkout (when enabled); order detail timeline.

**4. Primary journey.** Seller declares delivery and/or pickup with terms → buyer chooses at checkout →
handover occurs → evidence recorded (photo, code, signature) → buyer inspects → completion.

**5. Alternate and connected journeys.** Pickup with a handover code; delivery with a courier reference;
buyer rejects on inspection with a reason and photos; no-show; partial handover of a multi-item order.

**6. Sections, controls and actions.** Fulfilment option selector (seller settings), handover method, code
entry, evidence capture (camera), inspection checklist, "Accept" and "Report a problem".

**7. States.** Standard eight; plus *awaiting handover*, *handed over*, *inspection window*, *accepted*,
*rejected on inspection*.

**8. Client state vs server authority.** Server owns the handover record, codes and inspection window. Codes
are generated server-side and never displayed to the other party.

**9. API contracts (proposed).**
`PUT /v1/seller/shops/{id}/fulfilment` → `{options[{type[delivery|pickup], terms, feeNote?}]}` → `200 {options}`
`POST /v1/orders/{id}/handover` (gated) → `{method, evidenceMediaIds[], code?}` → `200 {handover}`
`POST /v1/orders/{id}/inspection` (gated) → `{outcome[accepted|rejected], reason?, mediaIds[]}` → `200 {order}`

**10. Data entities.** `FulfilmentOption` (shopId, type, terms), `Handover` (orderId, method, evidenceMediaIds[],
codeHash, at, actorId), `Inspection` (orderId, outcome, reason?, mediaIds[], at, actorId).

**11. Auth, authorization, privacy, consent.** Handover codes are hashed and single-use. Evidence photos are
visible to the parties and to support, never public. Pickup addresses are shared only with the counterparty
for an active order.

**12. Notifications, deep links, analytics, audit, moderation.** Handover and inspection notifications;
advance notice before any auto-complete window. Audit for every handover and inspection event. Moderation:
repeated rejected handovers feed SAF-003.

**13. Idempotency, concurrency, abuse, recovery.** Handover is idempotent; a code can be redeemed once.
Inspection is single-shot per order. Abuse: evidence reuse detection, code brute-force limits.

**14. Dependencies and providers.** MKT-007 (gated), MKT-013 (gated), MKT-004, MKT-009, CRT-004, SAF-002.

**15. Disposition.** CORE (model, seller-stated fulfilment terms, inspection definitions). Fund release on
completion is GATED under MKT-013. In R1, seller fulfilment terms are displayed and labelled as seller-stated
and not yet enforceable.

**16. Acceptance criteria.** AC-MKT014a: a handover code can be redeemed exactly once. AC-MKT014b: a rejected
inspection records a reason and blocks automatic completion. AC-MKT014c: fulfilment terms are labelled
seller-stated in R1 and are never presented as a guarantee. AC-MKT014d: evidence is unreachable publicly.
AC-MKT014e: the auto-complete window always notifies in advance.

**17. Test evidence.** Unit: code hashing and single use, inspection guards. Integration: handover →
inspection → completion chain. Status: **NOT RUN**.

---

## MKT-016 — Provider webhook, verification, refund, transfer and reconciliation

**Disposition:** **GATED** · **Personas:** system, AD, SU, finance · **Domain owner:** Payments / Security

**Gate statement.** Requires an approved provider contract with signed webhooks (PAY-001), a webhook secret
provisioned through managed environment configuration, and a reconciliation schedule agreed with finance
(PAY-002). Owner: Security + Project Owner. Evidence: provider sandbox webhook signature verification
passing, replay/out-of-order tests passing, and a documented reconciliation procedure. Phase 0 investigated
this area; **no production provider is approved.**

**1. Problem and value.** Value when enabled: the platform's financial state matches the provider's, even
under duplicate, delayed or out-of-order delivery, and a mismatch is detected rather than discovered by a
customer.

**2. Personas and permissions.** The webhook endpoint is machine-to-machine and authenticates by signature.
Staff with finance permission may view reconciliation; nobody may fabricate a provider event.

**3. Entry points and placement.** Server-to-server endpoint; reconciliation reports in ADM-003; alerts in
OBS-002.

**4. Primary journey.** Provider sends a signed event → signature verified → event deduplicated by provider
event id → state transition applied idempotently → out-of-order events reconciled against the provider's
authoritative object → mismatch recorded for review.

**5. Alternate and connected journeys.** Duplicate delivery; out-of-order delivery (refund before capture);
invalid signature rejected and alerted; unknown event type stored and flagged rather than dropped; provider
outage then burst delivery; a refund initiated by FYNX confirmed by webhook.

**6. Sections, controls and actions.** No user-facing screen. Admin: reconciliation view (matched,
unmatched, resolved), event log with signature outcome, manual re-drive for a failed event with audit.

**7. States.** *Received*, *verified*, *duplicate*, *rejected_invalid_signature*, *applied*, *unmatched*,
*resolved*. Every event has exactly one terminal disposition.

**8. Client state vs server authority.** Not applicable to a client. The provider is authoritative for
payment objects; FYNX is authoritative for its own order state; reconciliation reconciles the two and never
assumes one from the other.

**9. API contracts (proposed, gated).**
`POST /v1/webhooks/payments` → raw body + signature header → `200` on accepted/duplicate, `400` on invalid
signature, `5xx` only when the event should be retried by the provider.
`GET /v1/admin/reconciliation?status=&cursor=` → `200 {items[], totals}`

**10. Data entities.** `ProviderEvent` (id, providerEventId unique, type, receivedAt, signatureValid,
appliedAt, disposition), `ReconciliationRecord` (id, providerRef, localRef, status, delta, resolvedBy),
`Refund`, `Transfer` (PAY-002).

**11. Auth, authorization, privacy, consent.** Webhook authentication is signature-based over the raw body
with a timestamp tolerance to prevent replay; the secret comes from managed environment configuration and is
never logged. Stored payloads are minimised and redacted of sensitive fields.

**12. Notifications, deep links, analytics, audit, moderation.** Alerts on invalid signature, on repeated
failures, and on any reconciliation delta above zero. Audit: `webhook.received`, `webhook.rejected`,
`webhook.applied`, `reconciliation.resolved`. Analytics: event lag and failure rate.

**13. Idempotency, concurrency, abuse, recovery.** **This is the core of the ID.** Dedupe by provider event
id with a uniqueness constraint; apply transitions under a transaction with state guards; tolerate
out-of-order arrival by re-reading the provider object before applying a contradictory transition; retry-safe
for provider redelivery. Abuse: signature failure bursts are alerted and rate-limited; the endpoint never
returns detailed errors that help an attacker.

**14. Dependencies and providers.** PAY-001, PAY-002, MKT-007, MKT-008, MKT-013, ADM-003, OBS-002, CMP-008.

**15. Disposition.** GATED (R1-gated, off).

**16. Acceptance criteria (when enabled).** AC-MKT016a: a duplicate webhook produces exactly one state
transition. AC-MKT016b: an out-of-order event does not corrupt state. AC-MKT016c: an invalid signature is
rejected and alerted, and never applied. AC-MKT016d: every provider event has exactly one terminal
disposition. AC-MKT016e: a reconciliation delta is surfaced, never silently absorbed. AC-MKT016f: the webhook
secret never appears in logs.

**17. Test evidence.** Unit: signature verification, dedupe, timestamp tolerance. Integration: duplicate,
out-of-order and burst delivery against a real datastore with a uniqueness constraint. Security: forged
signature, replay outside tolerance, secret leakage scan. Status: **NOT RUN**, gate closed.
