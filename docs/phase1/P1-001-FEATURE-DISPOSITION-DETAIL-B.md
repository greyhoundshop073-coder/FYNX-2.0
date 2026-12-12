# FYNX 2.0 — P1-001 Feature Disposition Detail (B)

> **SUPERSEDED — HISTORICAL SNAPSHOT ONLY.** This earlier P1-001 disposition detail was superseded by the canonical Feature Register and the complete P1-002 feature behaviour specifications (P1-002-A through P1-002-G). Do not use the feature labels or ID mappings in this file for implementation, route ownership, test ownership or release disposition. Use `docs/FYNX_FEATURE_REGISTER.md` for feature identity, `docs/phase1/P1-001-RELEASE-SCOPE-MATRIX.md` for approved disposition, and P1-002-A..G for canonical behaviour. Retained for historical traceability only.


**Task:** FYNX-P1-001 · **Phase:** 1 · **Status:** DONE
**Scope of this file:** Marketplace (16), Wallet (6), AI (5), Payments (2) = **29 Feature Register IDs**
**Companions:** `-DETAIL-A.md` (Identity, Social, Create, Messaging — 21), `-DETAIL-C.md` (Platform, Safety, Admin, Business, Compliance — 29)

Field set is identical across all three files. See `-DETAIL-A.md` header for the
classification vocabulary.

**Governing scope statement for this entire file:** Release 1 ships with commerce
**disabled by default**. Every GATED feature below is specified and modelled in Phase 2
but is enabled only by a server-provided capability flag after external approvals
exist. The client must never render an enabled-looking purchase, payment, transfer,
funding, withdrawal or payout action while the gate is closed. Marketplace in R1 is a
**trusted catalogue and seller back office**, not a checkout product.

---

## Domain: Marketplace

### MKT-001 — Marketplace home, curated shelves, campaigns, categories
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** A browsable entry into everything for sale, organised well enough that a buyer with no specific product in mind can still find something worth buying.
- **Personas:** Buyer, Personal member, Seller (as a shopper).
- **Dependencies:** MKT-010 (canonical product), MKT-002, MKT-003, SRCH-001.
- **Rationale:** Marketplace is a **prominent destination inside Discover**, not a bottom tab. Its home must therefore compose inside the Discover surface rather than compete with it.
- **Acceptance implications:** Shelves render from server-curated collections; categories navigable; campaign surfaces are presentational only in R1 (no paid campaign machinery — that is MKT-011, LATER); every card resolves to the canonical product route.
- **Approval:** None.
- **Old repo:** **ADAPT** — old app had a Marketplace tab; the new placement inside Discover is a deliberate change.

### MKT-002 — Search, filters, sort, recommendations
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Let a buyer narrow a large catalogue quickly — by category, price, location, condition and availability.
- **Personas:** Buyer, Seller (competitive research).
- **Dependencies:** SRCH-001, SRCH-003, MKT-010, MKT-015 (stock accuracy).
- **Rationale:** Without filters, a marketplace degrades into an infinite scroll. Sort and filter state must survive navigation or the experience resets constantly.
- **Acceptance implications:** Filter/sort state is URL/deep-link encodable and restored on Back; filters combine predictably; "in stock only" reflects real reservation state, not a stale flag; recommendation inputs documented for privacy review.
- **Approval:** Ranking policy (OD-07).
- **Old repo:** **ADAPT**.

### MKT-003 — Product details, variants, stock, specifications
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** The decision page. Everything a buyer needs to judge a product and trust the seller, in the right order.
- **Personas:** Buyer, Seller (own listing preview).
- **Dependencies:** MKT-010, MKT-015, MKT-009 (reviews), BIZ-001 (shop identity).
- **Rationale:** The assignment is explicit about ordering: gallery, title, price, variants, specifications, stock, seller trust, then next actions. This is a locked design requirement for P1-004.
- **Acceptance implications:** Variant selection drives price and stock; out-of-stock variants are disabled not hidden; the same canonical product renders identically from Marketplace, Home, shop, chat and a shared link; **no "Buy now" or "Add to cart" appears enabled while MKT-007 is gated** — the action is replaced by a contact-seller path and an honest availability notice.
- **Approval:** None for structure; gated-action wording needs Project Lead review.
- **Old repo:** **ADAPT**.

### MKT-004 — Shops, seller onboarding, seller verification
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** Give a seller a credible storefront and give a buyer a reason to trust it.
- **Personas:** Seller, Business owner, Seller staff, Moderator (verification review).
- **Dependencies:** BIZ-001, BIZ-002, ID-002, ADM-002 (verification queue), CMP-004.
- **Rationale:** Verification is the trust primitive for a marketplace that is not yet handling money. It is also what makes gated commerce viable later.
- **Acceptance implications:** Onboarding is a resumable multi-step flow; a shop cannot publish listings before required steps complete; verification submission has explicit states (unsubmitted, pending, approved, rejected, needs-more-info) with reasons; verification decisions are audited and appealable.
- **Approval:** Verification evidence criteria (OD-04).
- **Old repo:** **INVESTIGATE** — old verification claims unverified.

### MKT-005 — Wishlist, collections, recently viewed, compare, price alerts
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Support the long consideration cycle typical of considered purchases, and let a buyer keep options open.
- **Personas:** Buyer.
- **Dependencies:** MKT-010, MKT-003, NTF-003 (alerts), SOC-002 (saves).
- **Rationale:** Saves already exist for social content; a buyer's product intent should reuse that muscle memory rather than invent a parallel concept.
- **Acceptance implications:** Wishlist and social saves are distinguishable but share UI language; recently viewed is private and locally clearable; compare is limited to a sane product count; price alerts require a notification path that works offline-first.
- **Approval:** None. Price alerts are informational, not transactional.
- **Old repo:** **INVESTIGATE**.

### MKT-006 — Product-context buyer/seller messaging
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** The bridge between browsing and trading while checkout is gated: a buyer asks a real question about a real product and the seller can answer it.
- **Personas:** Buyer, Seller, Seller staff.
- **Dependencies:** MSG-001, MKT-003, MKT-010, SAF-001.
- **Rationale:** This is the single most important CORE marketplace feature in R1, because it is what makes a no-checkout marketplace still useful. It must not be a generic chat deep link — the product context must persist in the thread.
- **Acceptance implications:** Thread carries product reference; product card renders inside the conversation and stays resolvable if the listing changes or is withdrawn (with an explicit "no longer available" state); seller reply does not require the buyer to be followed; blocked users cannot initiate.
- **Approval:** None.
- **Old repo:** **ADAPT**.

### MKT-007 — Cart, checkout, payment, order confirmation
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + OWN
- **Purpose / user value:** Complete a purchase in the app without leaving for WhatsApp or a bank transfer.
- **Personas:** Buyer, Seller, Business owner.
- **Dependencies:** PAY-001, MKT-012, MKT-015, MKT-013, WAL-001, CMP-005.
- **Rationale:** This is the centre of the gated cluster. It cannot be enabled without a payment provider contract, a legal position on holding funds, and a fee policy. Building it before those exist would produce either a fake checkout or an unlicensed money flow — both unacceptable.
- **Acceptance implications:** Full specification and data model required in P1-002/P1-005; **server-enforced disabled state** at launch; the disabled state is itself a tested requirement; no order record may be created while gated; cart may be modelled and populated but cannot transition to checkout.
- **Approval:** Payment provider contract + legal position + fee policy. **Project Owner decision required.**
- **Old repo:** **INVESTIGATE** — no verified payment integration existed.

### MKT-008 — Fulfilment, tracking, returns, refunds, disputes
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + OPS
- **Purpose / user value:** Confidence after payment: knowing where an order is, and having recourse when something goes wrong.
- **Personas:** Buyer, Seller, Support, Moderator.
- **Dependencies:** MKT-007, PAY-002, MKT-014, SAF-002.
- **Rationale:** Returns and refunds require money movement, so they inherit the payment gate. Note that **basic delivery tracking is in the product plan and must not disappear** — non-financial tracking is delivered under MKT-014 in R1; the refund/dispute half of this ID stays gated.
- **Acceptance implications:** Order state machine designed in full; dispute case creation and evidence capture designed; refund execution impossible while gated; tracking events visible without payment capability where an order exists.
- **Approval:** Provider + legal (refund mechanics).
- **Old repo:** **INVESTIGATE**.

### MKT-009 — Verified reviews, seller centre, inventory, promotions, analytics
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Trust through verified reviews, and the seller's operational home for listings, stock and orders.
- **Personas:** Buyer (reviews), Seller, Seller staff, Business owner.
- **Dependencies:** MKT-003, MKT-004, MKT-015, BIZ-002, ADM-002.
- **Rationale:** This register ID bundles four things of very different maturity. **Verified reviews, Seller Centre and inventory are CORE in R1.** **Promotions and advanced analytics are LATER**, consistent with the register guardrail that advanced analytics and automation wait until core marketplace journeys are reliable. The ID is not renumbered; the boundary is recorded here and enforced in P1-002.
- **Acceptance implications:** A review is only "verified" when tied to a real order — and since checkout is gated in R1, R1 must ship **no verified-purchase badge**, only ordinary reviews clearly labelled as such. Inventing verified reviews without orders would be a trust defect. Seller Centre lives inside Marketplace, never as a bottom tab.
- **Approval:** Confirm intra-ID split (OD-03); review-verification policy while checkout is gated (OD-12).
- **Old repo:** **ADAPT**.

### MKT-010 — Canonical product identity across all surfaces
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** One product has one identity and one truth, so a price, image or stock level never disagrees with itself across the app.
- **Personas:** All buyer and seller personas; Engineering; Support.
- **Dependencies:** None inbound. Outbound: MKT-001, MKT-002, MKT-003, MKT-005, MKT-006, SRCH-001, SOC-001 (product posts), NTF-003 (product notifications), MKT-015.
- **Rationale:** This is the architectural keystone of the marketplace. Every inconsistency users complain about in commerce apps — wrong price in chat, stale stock on a shared link, duplicate product records — traces back to identity not being canonical.
- **Acceptance implications:** A single product identifier resolves to the same view model everywhere; price and stock are read from one authority; a shared link to a product resolves to the same canonical entity as in-app navigation; variants belong to the product, not to the listing surface; deleted/withdrawn products degrade to an explicit state rather than a 404 or a ghost card.
- **Approval:** None.
- **Old repo:** **REJECT** — old app duplicated product data per surface.

### MKT-011 — Campaign advertising: review, budgets, targeting, payment, metrics
- **Disposition:** LATER · **Release:** R2 · **Owner:** PL
- **Purpose / user value:** Paid promotion for sellers once organic demand exists.
- **Personas:** Seller, Business owner, Marketing staff.
- **Dependencies:** MKT-007 (billing), MKT-012 (fees), ADM-002 (ad review), PAY-001.
- **Rationale:** Register guardrail defers seller advertising until the core marketplace is reliable, and it depends on payment capability that is itself gated. Advertising before liquidity is a way to take money for impressions nobody sees.
- **Acceptance implications (when built):** Ad review queue, budget caps, targeting disclosure, spend reconciliation, honest metrics definitions.
- **Approval:** Re-entry requires a Project Owner decision.
- **Old repo:** **REJECT** — old ad surfaces were unverified placeholders.

### MKT-012 — Fee breakdown, immutable order fee snapshot, seller net accounting
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + OWN
- **Purpose / user value:** A seller always knows exactly what they will receive, and the number cannot change after the fact.
- **Personas:** Seller, Business owner, Finance/Owner, Support.
- **Dependencies:** MKT-007, PAY-001, WAL-001.
- **Rationale:** Immutability of the fee snapshot is a financial-integrity requirement. Retroactive fee changes destroy seller trust and are a reconciliation nightmare.
- **Acceptance implications:** Fee policy is versioned; each order stores the fee computation inputs and the resulting amounts at creation time; later policy changes never mutate historical orders; seller net is derived, not stored loosely; every figure is reconcilable to a ledger entry.
- **Approval:** Fee policy is a Project Owner decision (OD-13).
- **Old repo:** **INVESTIGATE**.

### MKT-013 — Protected order lifecycle, escrow state machine, dispute-safe release/refund
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + SEC
- **Purpose / user value:** Buyer protection: funds are held until handover is confirmed, and disputes have a defined path.
- **Personas:** Buyer, Seller, Support, Moderator, Finance.
- **Dependencies:** MKT-007, MKT-012, MKT-014, PAY-001, PAY-002, CMP-005.
- **Rationale:** Escrow is regulated activity. Holding customer funds without a licence or a licensed partner is not a technical decision. **This is the highest-risk feature in the product and must not be enabled on engineering confidence alone.**
- **Acceptance implications:** Explicit state machine with every transition audited and idempotent; no state reachable by client assertion; release/refund require server-side authority; the disabled state prevents any order from entering the protected lifecycle.
- **Approval:** Legal position on custody + licensed partner. **Project Owner decision required.**
- **Old repo:** **INVESTIGATE**.

### MKT-014 — Delivery vs pickup handover, evidence, inspection, completion
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** Agree how an item changes hands, record that it happened, and let the buyer inspect before calling it done.
- **Personas:** Buyer, Seller, Seller staff, Support.
- **Dependencies:** MKT-003, MKT-006, MKT-015, SAF-002, CRT-004 (evidence media).
- **Rationale:** Handover is logistics and evidence, not money. It can ship in R1 without payment capability and is genuinely useful for offline/arranged transactions. Only the *fund release* consequence is gated.
- **Acceptance implications:** Delivery or pickup chosen per listing/order; evidence capture (photo, note, timestamp) attached to the handover record; inspection window defined; completion is a recorded event; **completion triggers no fund movement while gated** — the UI states this plainly rather than implying a release.
- **Approval:** Inspection window length (OD-14).
- **Old repo:** **ADAPT** — old app mentioned handover without evidence trail.

### MKT-015 — Inventory reservation, expiry, cancellation, concurrency protection
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Stock numbers that are actually true, even when several people act at once.
- **Personas:** Seller, Buyer, Seller staff.
- **Dependencies:** MKT-003, MKT-010, database transactions.
- **Rationale:** Overselling is the most common marketplace data-integrity failure, and Phase 0 identified inventory consistency under concurrency as a specific risk area. It must be solved at the data layer, not with client-side checks.
- **Acceptance implications:** Reservation with explicit expiry; cancellation releases stock; concurrent decrements cannot drive stock negative (database-level constraint or serialised transaction, proven by test); reserved vs available stock distinguished in the UI; expired reservations reconciled by a worker that is safe to retry.
- **Approval:** None.
- **Old repo:** **INVESTIGATE** — concurrency safety unverified in old code.

### MKT-016 — Provider webhook, verification, refund, transfer, reconciliation
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + SEC
- **Purpose / user value:** Trustworthy, tamper-resistant confirmation that a payment event really happened, and that the books reconcile.
- **Personas:** Finance, Engineering, Support.
- **Dependencies:** PAY-001, PAY-002, MKT-007.
- **Rationale:** Webhook handling is where money bugs hide: duplicate events, out-of-order delivery and forged callbacks. Phase 0 flagged exactly these. It is gated because it has no meaning without a provider.
- **Acceptance implications:** Signature verification mandatory; duplicate event suppression by provider event ID; out-of-order events tolerated by state-based rather than sequence-based processing; every webhook stored with raw payload and processing outcome; reconciliation job compares provider settlement to internal ledger.
- **Approval:** Provider contract.
- **Old repo:** **INVESTIGATE**.

---

## Domain: Wallet

### WAL-001 — Wallet home, ledger history, receipts
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** One honest place to see what the platform recorded about money — including, in R1, that nothing has moved.
- **Personas:** Buyer, Seller, Personal member, Finance.
- **Dependencies:** MKT-012 (ledger), GLO-001 (currency), OBS-001.
- **Rationale:** Keeping the Wallet in the product plan is a settled decision, and the ledger is the part that can ship safely without custody: it displays recorded entries and receipts without enabling movement. **R1 Wallet is read-only and will legitimately show a zero balance.**
- **Acceptance implications:** Ledger entries are append-only and never edited; each entry has a type, timestamp, currency and reference; receipts are viewable and stable; the empty state explains that funding is not yet available rather than looking broken; no button implies money can be added.
- **Approval:** None.
- **Old repo:** **ADAPT** — old wallet UI implied capability that did not exist.

### WAL-002 — Internal transfers, limits, risk controls
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + SEC
- **Purpose / user value:** Move value between FYNX users.
- **Personas:** Personal member, Buyer, Seller.
- **Dependencies:** WAL-001, WAL-005, PAY-001, CMP-005, SAF-003.
- **Rationale:** Internal transfers still constitute stored value and money transmission. Gated for legal reasons, not technical ones.
- **Acceptance implications:** Limits, velocity checks, and fraud controls specified; double-entry ledger design mandatory; disabled state enforced server-side.
- **Approval:** Provider + legal. **Project Owner decision required.**
- **Old repo:** **INVESTIGATE**.

### WAL-003 — External funding/payouts, disputes, reconciliation
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + SEC
- **Purpose / user value:** Get money in and out via external rails.
- **Personas:** Seller, Personal member, Finance.
- **Dependencies:** WAL-002, PAY-001, PAY-002, CMP-005.
- **Rationale:** Highest regulatory exposure in the wallet. Gated.
- **Acceptance implications:** KYC hooks, payout scheduling, reversal handling, reconciliation to provider settlement.
- **Approval:** Provider + regulator. **Project Owner decision required.**
- **Old repo:** **INVESTIGATE**.

### WAL-004 — Wallet onboarding, balance display, currency, transaction detail, statements
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Understand the wallet without being misled about what it can do.
- **Personas:** Personal member, Seller, Buyer.
- **Dependencies:** WAL-001, GLO-001, CMP-002 (export).
- **Rationale:** Presentation, currency formatting and statement export are safe in R1 and required for later reconciliation. Statement export is the one part with cost/privacy implications.
- **Acceptance implications:** Currency formatting follows GLO-001 decision; transaction detail is complete and immutable; statement export produces a real file with a defined retention window; onboarding copy states capability honestly.
- **Approval:** Statement export availability and retention (OD-10).
- **Old repo:** **INVESTIGATE**.

### WAL-005 — Deposits/funding, withdrawals/payouts, transfers, bill payments, limits, fees
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + OWN
- **Purpose / user value:** Full wallet utility, including bill payments where a provider supports them.
- **Personas:** Personal member, Seller, Buyer.
- **Dependencies:** PAY-001, PAY-002, CMP-005, WAL-002, WAL-003.
- **Rationale:** Every capability here moves real money. Gated as a block; do not enable partially.
- **Acceptance implications:** Provider abstraction, idempotent operations, fee disclosure, limit enforcement server-side.
- **Approval:** Provider + regulator. **Project Owner decision required.**
- **Old repo:** **INVESTIGATE**.

### WAL-006 — Payment status, reversals, failed/pending, reconciliation, fraud, disputes, support
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + SEC
- **Purpose / user value:** When something goes wrong with money, the user gets a truthful status and a route to resolution.
- **Personas:** Buyer, Seller, Support, Finance.
- **Dependencies:** PAY-002, SAF-002, SAF-003.
- **Rationale:** Depends on real payment events existing.
- **Acceptance implications:** Status derived from provider truth, never optimistic client state; reversals audited; support case linkage.
- **Approval:** Provider.
- **Old repo:** **INVESTIGATE**.

---

## Domain: AI

### AI-001 — FYNX Assistant, persistent conversations, attachments
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** An assistant that helps inside the product — drafting, explaining, summarising — without leaving the app.
- **Personas:** Personal member, Seller, Business owner, Creator.
- **Dependencies:** CMP-006 (provider governance), ID-001, CRT-004 (attachments), OBS-001.
- **Rationale:** AI Assistant remains part of the product direction. It is CORE, but it must ship with governance from day one: provider terms, data-use consent, model registry and audit are not later additions.
- **Acceptance implications:** Conversations persist and are user-deletable; attachments respect the same privacy rules as other media; every response is attributable to a configured provider and model version; usage limits exist; failures degrade to an honest error, never a fabricated answer; no AI output is presented as professional advice.
- **Approval:** Provider selection and terms (OD-15). **No provider is approved by this document.**
- **Old repo:** **INVESTIGATE** — old AI surfaces unverified.

### AI-002 — Contextual writing, captions, product descriptions
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Remove the blank-page problem when posting or listing a product.
- **Personas:** Creator, Seller, Business owner, Personal member.
- **Dependencies:** AI-001, CRT-001, MKT-003.
- **Rationale:** Highest-value, lowest-risk AI capability: it drafts text the user reviews before publishing. It makes seller onboarding materially easier in R1.
- **Acceptance implications:** Suggestion is explicitly a draft the user accepts or edits; nothing auto-publishes; context is limited to what the user is currently writing; generated text is never treated as a factual product specification without user confirmation.
- **Approval:** None beyond AI-001 governance.
- **Old repo:** **INVESTIGATE**.

### AI-003 — Shopping and seller assistant
- **Disposition:** LATER · **Release:** R2 · **Owner:** PL
- **Purpose / user value:** Guided product discovery and seller operational advice.
- **Personas:** Buyer, Seller.
- **Dependencies:** AI-001, MKT-002, MKT-003, MKT-010, SRCH-001.
- **Rationale:** Requires catalogue depth and search quality that R1 will not yet have. Deferred deliberately.
- **Acceptance implications (when built):** Product recommendations must be grounded in real catalogue data, with no invented products or prices.
- **Approval:** Re-entry requires a Project Owner decision.
- **Old repo:** **INVESTIGATE**.

### AI-004 — Voice, AI search, recommendations
- **Disposition:** LATER · **Release:** R2 · **Owner:** PL
- **Purpose / user value:** Natural-language and spoken interaction with the platform.
- **Personas:** Personal member, Buyer, Seller.
- **Dependencies:** SRCH-001..003, AI-001, provider capability, accessibility review.
- **Rationale:** Deferred. **Must not be confused with MSG-003 voice/video calling** — this is assistant voice, not person-to-person calling. Text-based AI search is available in R1 through AI-001 plus SRCH-001; this ID covers voice and recommendation surfaces.
- **Acceptance implications (when built):** Voice data handling, consent, locale coverage for Hausa/Igbo/Yoruba, accessibility conformance.
- **Approval:** Re-entry requires a Project Owner decision.
- **Old repo:** **INVESTIGATE**.

### AI-005 — AI Studio, history, privacy, usage controls and safety
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** User control over AI: what is stored, what is used, and what the assistant may do.
- **Personas:** All users; Privacy/Compliance.
- **Dependencies:** AI-001, CMP-002, CMP-006.
- **Rationale:** The governance half of this ID is **mandatory in R1** because AI ships in R1 — history management, deletion, usage visibility, safety policy and data-use consent. The AI **Studio authoring surface** is a richer creation tool and is deferred to R2. Intra-ID split recorded, not renumbered.
- **Acceptance implications:** Conversation history viewable and deletable; data-use consent recorded with version; usage limits visible; safety refusals are explicit; model/provider registry auditable; deleting a conversation removes its attachments.
- **Approval:** Confirm intra-ID split (OD-03); AI data-use consent wording needs legal review.
- **Old repo:** **INVESTIGATE**.

---

## Domain: Payments

### PAY-001 — Payment-provider abstraction, checkout authorization, signed webhooks, idempotency, settlement
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + SEC
- **Purpose / user value:** A single internal payment boundary so the product is not welded to one provider, with correct idempotency and verification.
- **Personas:** Engineering, Finance, Buyer, Seller.
- **Dependencies:** MKT-007, MKT-016, CMP-005.
- **Rationale:** Gated, but the abstraction should be *designed* in P1-005 so that when a provider is approved the integration is a bounded piece of work rather than an architectural change.
- **Acceptance implications:** Provider-agnostic interface; idempotency keys on every mutating call; signature verification on every inbound event; settlement reconciliation designed; no provider named as approved.
- **Approval:** Provider contract. **Project Owner decision required.**
- **Old repo:** **INVESTIGATE**.

### PAY-002 — Refunds, chargebacks/disputes, transfer reversals, payout reconciliation, financial audit
- **Disposition:** GATED · **Release:** R1-gated · **Owner:** ENG + SEC
- **Purpose / user value:** Correct accounting when things unwind.
- **Personas:** Finance, Support, Buyer, Seller.
- **Dependencies:** PAY-001, MKT-008, MKT-013, WAL-006.
- **Rationale:** Gated; depends entirely on real payment events.
- **Acceptance implications:** Every reversal traceable to an original transaction; audit trail immutable; chargeback evidence capture.
- **Approval:** Provider + legal.
- **Old repo:** **INVESTIGATE**.

---

## Consistency notes for this file

- 29 IDs covered: MKT-001..016, WAL-001..006, AI-001..005, PAY-001..002. Matches the register.
- GATED in this file: MKT-007, MKT-008, MKT-012, MKT-013, MKT-016, WAL-002, WAL-003, WAL-005, WAL-006, PAY-001, PAY-002 (11). LATER: MKT-011, AI-003, AI-004 (3). Remaining 15 CORE.
- Three intra-ID scope boundaries recorded: MKT-008 (tracking CORE via MKT-014, refunds gated), MKT-009 (reviews/Seller Centre/inventory CORE, promotions/analytics LATER), AI-005 (governance CORE, Studio LATER). Register IDs preserved; no new IDs invented.
- **Trust-integrity rule derived here and binding on P1-002:** because checkout is gated in R1, R1 must not display a "verified purchase" review badge. A verification badge without a verifiable order would be a fabricated trust signal.
