# FYNX 2.0 — P1-002 Buildable Specifications (E): Wallet, Payments and AI

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** WAL-001..006 (6), PAY-001..002 (2), AI-001..005 (5) = **13 Feature Register IDs**
**Template:** `P1-002-TEMPLATE-AND-CONVENTIONS.md`

**The single most important statement in this file.** FYNX **never holds customer money in R1**. Wallet
balance, funding, withdrawal, transfers and payouts are all GATED. What ships in R1 is the **ledger-shaped
skeleton**: a balance view that can only ever display zero, an append-only double-entry ledger, and receipt
records. This is deliberate. Building a balance that can be funded before the custody question is settled is
how a marketplace accidentally becomes an unlicensed deposit-taker. The Project Owner's "Wallet remains in the
product plan, but regulated funding, withdrawal, custody, escrow, transfers and payouts remain gated" is
implemented literally, not softened.

---

## WAL-001 — Wallet balance and activity surface

**Disposition:** CORE (surface and read model; the balance is structurally zero in R1)

**1. Problem and value.** Value in R1: the user learns that FYNX has a wallet concept, sees a truthful zero
balance, and can read the ledger that will back it later. Value when gated features enable: one place to see
money in, money out and what is available.

**2. Personas and permissions.** PM and CR see their own wallet. BO/BY see the business wallet when the
business context is active (BIZ-002). No user sees another user's balance. Staff never see balances outside
an audited support case.

**3. Entry points and placement.** `Me → Wallet`. Not a bottom tab (five-tab rule). Reachable from a receipt
(WAL-004) and from an order's payment section when enabled.

**4. Primary journey.** User opens Wallet → sees available balance, pending balance, currency, and a short
activity list → taps an entry to open the ledger item or receipt → sees an explanation of what is currently
unavailable and why.

**5. Alternate and connected journeys.** Empty state (the R1 default) explaining that payments are not
enabled yet with a route to the help/policy page; a business wallet switch; a gated action attempted from
Wallet is not offered at all rather than offered-and-refused.

**6. Sections, controls and actions.** Balance card (available, pending, currency code, as-of timestamp),
activity list (newest first, grouped by month, with running explanation), "What is not available yet" panel
listing funding/withdrawal/transfer as not enabled, receipts link. No "Add money" or "Withdraw" button is
rendered while gated — a disabled button is still an advertisement of a capability that does not exist, so
R1 renders an explanatory panel instead (OD-20).

**7. States.** *Loading:* skeleton for balance and list, never a "0" that later becomes a real number —
the R1 zero must be labelled as such. *Empty:* explanatory, not a dead end. *Success:* balance and list.
*Validation:* n/a. *Failure:* a balance that cannot be computed must show "unavailable" rather than `0`,
because a wrong zero is a trust failure. *Offline:* last-known balance with an explicit stale marker and
timestamp. *Retry:* manual refresh. *Disabled:* the whole wallet is feature-flagged; when off, the entry point
is hidden rather than broken.

**8. Client state vs server authority.** The server computes balance from the ledger. The client never sums
transactions to derive a balance — that is a display of a server value, and any client-side arithmetic is
forbidden because it will eventually disagree with the ledger.

**9. API contracts (proposed).**
`GET /v1/wallet` → `200 {walletId, currency, available, pending, asOf, capabilities{fund:false, withdraw:false,
transfer:false, payout:false}, reasonUnavailable}` 
`GET /v1/wallet/entries?cursor=` → `200 {items[{id, type, direction, amount, currency, balanceAfter, at,
reference}], nextCursor}`

**10. Data entities.** `Wallet` (id, ownerType[user|business], ownerId, currency, createdAt),
`LedgerAccount` (walletId, accountType[available|pending]), `LedgerEntry` (id, transactionId, accountId,
direction, amount, currency, balanceAfter, at, referenceType, referenceId). Balance is **derived** from
entries, with a materialised snapshot for performance; the snapshot is rebuildable from entries (testable).

**11. Auth, authorization, privacy, consent.** A user can read only their own wallet; business wallets follow
BIZ-002 role rules. Every read of another user's wallet is a privileged, audited support action. Currency is
fixed per wallet at creation (GLO-001).

**12. Notifications, deep links, analytics, audit, moderation.** Notification on ledger entry creation
(when gated features exist). Deep link `/wallet` and `/wallet/entries/{id}`. Analytics: wallet view rate.
Audit: every privileged read. No moderation surface.

**13. Idempotency, concurrency, abuse, recovery.** Balance reads are consistent snapshots; a ledger entry is
written exactly once per transaction id. Abuse: none in R1 (no money moves). Recovery: the snapshot can be
rebuilt from entries and any mismatch is alerted (OBS-002), never silently repaired.

**14. Dependencies and providers.** WAL-004, PAY-001 (gated), GLO-001, BIZ-002, CMP-005, CMP-002.

**15. Disposition.** CORE (read-only surface + zero balance + ledger skeleton).

**16. Acceptance criteria.** AC-WAL001a: in R1 the balance is exactly zero for every user and is labelled as
not yet funded. AC-WAL001b: no funding, withdrawal, transfer or payout control is rendered while gated.
AC-WAL001c: a user cannot read another user's wallet by id manipulation. AC-WAL001d: an unavailable balance
never renders as `0`. AC-WAL001e: the derived balance equals the sum of ledger entries in a rebuild test.

**17. Test evidence.** Unit: balance derivation, snapshot rebuild. Integration: authorization on wallet read
by id. E2E: `Me → Wallet` shows zero, labelled, with the unavailable panel and no money-moving control.
Status: **NOT RUN**.

---

## WAL-002 — Wallet funding (deposit)

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + legal counsel

**Gate statement.** Funding a wallet means **accepting customer deposits**, which is a regulated activity in
most jurisdictions and specifically the question the Project Owner has left open (CMP-005, OD-21). Requires:
a written legal determination on deposit-taking in the launch market, an approved provider supporting
collection with reconciliation, a KYC/identity decision (CMP-003), and a refund/withdrawal path that is also
approved — because accepting money you cannot return is worse than not accepting it. Evidence: legal opinion,
provider approval, KYC policy, and sandbox end-to-end funding + reversal.

**1. Problem and value.** Value when enabled: a buyer funds once and pays quickly; a seller receives to a
wallet.

**2. Personas and permissions.** PM, CR, BY (buyer wallets); BO for business wallets. Identity verification
required above a threshold set by policy (CMP-003).

**3. Entry points and placement.** Wallet → "Add money" (rendered only when enabled); checkout shortfall.

**4. Primary journey.** Choose amount → choose method → provider authorisation → webhook confirms →
ledger credit appears with a reference → receipt available.

**5. Alternate and connected journeys.** Authorisation abandoned; provider confirms late; provider confirms
twice; amount mismatch between request and provider record; funding then a chargeback; funding blocked
pending identity verification.

**6. Sections, controls and actions.** Amount entry with currency-locked display, method selection, provider
redirect/sheet, pending state, confirmation with reference, receipt link, limits display.

**7. States.** Standard eight; plus *pending confirmation*, *reversed*, *failed at provider*,
*verification required*.

**8. Client state vs server authority.** The provider is authoritative for whether money moved. FYNX credits
**only** on a verified provider event (MKT-016), never on a client claim of success or a redirect return.

**9. API contracts (proposed, gated).**
`POST /v1/wallet/funding-intents` (Idempotency-Key) → `{amount, currency, method}` →
`201 {intentId, providerRef, nextAction}`
`GET /v1/wallet/funding-intents/{id}` → `200 {state, credited, ledgerEntryId?}`

**10. Data entities.** `FundingIntent` (id, walletId, amount, currency, method, providerRef, state,
idempotencyKey), `LedgerEntry` (credit), `ProviderEvent` (MKT-016).

**11. Auth, authorization, privacy, consent.** Only the wallet owner funds it. Card data never touches FYNX.
Consent for stored payment methods is explicit and revocable. Identity data follows CMP-002/CMP-003.

**12. Notifications, deep links, analytics, audit, moderation.** Funding success/failure notifications.
Audit: `funding.intent.created`, `funding.credited`, `funding.reversed`. Analytics: funding success rate by
method. Moderation: velocity and card-testing detection (SAF-003).

**13. Idempotency, concurrency, abuse, recovery.** An intent is idempotent by key; crediting is idempotent by
provider event id, so a duplicate webhook cannot double-credit. Abuse: card testing, self-funding loops,
refund abuse. Recovery: an intent with unknown provider state must resolve by querying the provider, never by
guessing.

**14. Dependencies and providers.** PAY-001, MKT-016, WAL-004, CMP-003, CMP-005, SAF-003, OD-21.

**15. Disposition.** GATED.

**16. Acceptance criteria (when enabled).** AC-WAL002a: credit occurs only after a verified provider event.
AC-WAL002b: a duplicate webhook never double-credits. AC-WAL002c: a redirect return alone never credits.
AC-WAL002d: funding is impossible while the gate is closed, by API as well as UI. AC-WAL002e: every credit has
a provider reference and a receipt.

**17. Test evidence.** Provider sandbox: success, abandon, late confirm, duplicate, reversal. Integration:
webhook → ledger. Security: forged success callback rejected. Status: **NOT RUN**, gate closed.

---

## WAL-003 — Wallet withdrawal and payout

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + legal counsel

**Gate statement.** Withdrawal is a **money transmission** capability: it requires an approved payout provider
(PAY-002), verified beneficiary identity (CMP-003), sanctions/AML screening appropriate to the market, a
fraud-hold policy, and the legal determination from CMP-005. Evidence: provider approval, identity
verification flow proven, fraud-hold policy in writing, sandbox payout and reversal.

**1. Problem and value.** Value when enabled: a seller converts balance into money at their bank or mobile
money account.

**2. Personas and permissions.** Wallet owner only, with verified identity; business wallets require the
payout role (BIZ-002).

**3. Entry points and placement.** Wallet → "Withdraw" (only when enabled); Seller Centre earnings.

**4. Primary journey.** Choose amount ≤ available → choose or add a beneficiary → confirm with a second factor
→ pending → provider pays out → ledger debit and receipt.

**5. Alternate and connected journeys.** Insufficient available balance (pending vs available distinction);
beneficiary rejected by provider; payout reversed; fraud hold applied; identity verification required
mid-flow; limit exceeded.

**6. Sections, controls and actions.** Amount entry bounded by available, beneficiary management, fee display
(from MKT-012 policy), confirmation step, pending/failed state, receipt.

**7. States.** Standard eight; plus *awaiting verification*, *on hold*, *pending provider*, *paid*, *reversed*.

**8. Client state vs server authority.** Server holds the available balance and reserves it at request time
so the same funds cannot be withdrawn twice. The provider is authoritative for payout completion.

**9. API contracts (proposed, gated).**
`POST /v1/wallet/withdrawals` (Idempotency-Key) → `{amount, beneficiaryId}` →
`201 {withdrawalId, state}` | `409 insufficient_available` | `403 verification_required`
`GET /v1/wallet/withdrawals/{id}` → `200 {state, providerRef, feeLines[], completedAt?}`

**10. Data entities.** `Beneficiary` (id, walletId, type, maskedAccountRef, verifiedAt),
`Withdrawal` (id, walletId, amount, feeLines[], beneficiaryId, state, providerRef, idempotencyKey),
`LedgerEntry` (debit + fee entries).

**11. Auth, authorization, privacy, consent.** Step-up authentication required. Beneficiary data is masked in
all reads and never logged. Adding a beneficiary is a sensitive action with its own confirmation and cooling
period.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications on request, hold, completion
and reversal. Audit: every withdrawal state change with actor. Analytics: payout latency, failure reasons.

**13. Idempotency, concurrency, abuse, recovery.** Idempotent by key; the amount is **reserved** atomically so
concurrent requests cannot exceed available balance. Abuse: account takeover payout is the primary threat —
new beneficiary + immediate withdrawal triggers a hold and notification to the account owner. Recovery: an
ambiguous provider result is resolved by query, never by retry-with-a-new-id.

**14. Dependencies and providers.** PAY-002, WAL-002, WAL-004, CMP-003, CMP-005, SAF-003, ID-002, OD-21.

**15. Disposition.** GATED.

**16. Acceptance criteria (when enabled).** AC-WAL003a: concurrent withdrawals cannot exceed available
balance. AC-WAL003b: a payout requires verified identity and step-up auth. AC-WAL003c: a new beneficiary
triggers a hold and an owner notification. AC-WAL003d: beneficiary data is masked everywhere. AC-WAL003e:
withdrawal is impossible while the gate is closed, by API as well as UI.

**17. Test evidence.** Concurrency test on real PostgreSQL (double-spend). Provider sandbox payout/reversal.
Security: account-takeover scenario. Status: **NOT RUN**, gate closed.

---

## WAL-004 — Ledger, receipts and transaction history

**Disposition:** CORE

**1. Problem and value.** The ledger is the trust artifact of the whole financial model: it is what makes a
later wallet auditable instead of hopeful. Value in R1: every order and fee that exists is represented
truthfully and is reconstructable.

**2. Personas and permissions.** User sees their own entries and receipts; seller sees their own earnings
entries; finance/support see all with audit; nobody may edit an entry.

**3. Entry points and placement.** Wallet activity list; receipt from an order; Seller Centre earnings;
statement export.

**4. Primary journey.** User opens a receipt → sees what was charged, when, for what, and its ledger
reference → can share or download it.

**5. Alternate and connected journeys.** Correcting a mistaken entry by posting a compensating entry (never
by editing); a reversed transaction shows both entries linked; a fee change does not alter past receipts.

**6. Sections, controls and actions.** Receipt view (merchant identity, items, fees, total, reference,
timestamp), entry list with filters (type, date), running balance after each entry, export.

**7. States.** Standard eight; plus *reversed* and *corrected* (with a link to the compensating entry).

**8. Client state vs server authority.** Entries are immutable and server-owned. The client renders them and
never recomputes a total that is presented as financial fact.

**9. API contracts (proposed).**
`GET /v1/ledger/entries?type=&from=&to=&cursor=` → `200 {items[], nextCursor}`
`GET /v1/receipts/{id}` → `200 {receipt{merchant, items[], feeLines[], total, currency, reference, at}}`
`POST /v1/admin/ledger/corrections` (privileged) → `{entryId, reason}` → `201 {compensatingEntry}`

**10. Data entities.** `LedgerEntry` (append-only), `LedgerTransaction` (groups entries; double-entry balanced),
`Receipt` (id, orderId?, transactionId, rendered snapshot), `ReceiptLine`.

**11. Auth, authorization, privacy, consent.** A user can read only their own entries and receipts; a receipt
link is unguessable and authenticated, never a public URL. Corrections are privileged and audited.

**12. Notifications, deep links, analytics, audit, moderation.** Notification on new receipt. Deep link
`/receipts/{id}`. Audit: `ledger.correction.created`. Analytics: receipt access rate.

**13. Idempotency, concurrency, abuse, recovery.** Every ledger transaction must balance to zero across its
entries — enforced by a database constraint and a test, not by convention. Entries are append-only at the
database level (no UPDATE/DELETE grant for the application role). Recovery: replay from entries must
reproduce every balance.

**14. Dependencies and providers.** WAL-001, MKT-012, MKT-007 (gated), PAY-002 (gated), CMP-002, ADM-003.

**15. Disposition.** CORE (schema, invariants, receipt rendering for whatever exists in R1).

**16. Acceptance criteria.** AC-WAL004a: every ledger transaction balances to zero. AC-WAL004b: entries cannot
be updated or deleted by the application role. AC-WAL004c: a receipt is not publicly reachable. AC-WAL004d:
a correction is a new linked entry, never an edit. AC-WAL004e: replaying entries reproduces every balance.

**17. Test evidence.** Unit: double-entry balance property test. Integration: UPDATE/DELETE rejected by
database privileges. Replay: rebuild balances. Status: **NOT RUN**.

---

## WAL-005 — Peer-to-peer and business wallet transfers

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + legal counsel

**Gate statement.** Transfers are the clearest form of money transmission and the highest fraud/AML exposure
in the product. Requires everything in WAL-002/003 plus an AML programme, sanctions screening, transaction
monitoring and a legal determination (CMP-005, CMP-003). Evidence: written programme, provider approval,
monitoring thresholds defined, sandbox transfer and reversal.

**1. Problem and value.** Value when enabled: paying a seller or another user directly inside the app.

**2. Personas and permissions.** Verified users and businesses with the transfer permission. Limits by
verification tier.

**3. Entry points and placement.** Wallet → "Send"; a chat thread action; a shop payment request.

**4. Primary journey.** Choose recipient (handle or QR) → confirm identity → amount → step-up auth →
transfer executes → both parties see entries and receipts.

**5. Alternate and connected journeys.** Recipient not found; recipient blocked; limit exceeded; fraud hold;
reversal request; recipient is a business with a different permission model.

**6. Sections, controls and actions.** Recipient resolution with a confirmation of *who* (display name,
avatar, verified badge — never just a handle), amount, note (rate-limited), confirm, receipt.

**7. States.** Standard eight; plus *held for review*, *reversed*, *recipient unavailable*.

**8. Client state vs server authority.** Server moves funds atomically between two ledgers within one
balanced transaction. The client never displays a transfer as complete before the ledger transaction commits.

**9. API contracts (proposed, gated).**
`POST /v1/transfers` (Idempotency-Key) → `{recipientRef, amount, note?}` →
`201 {transfer{id, state, ledgerTransactionId}}` | `409 limit_exceeded` | `403 verification_required`
`GET /v1/transfers/{id}` → `200 {transfer}`

**10. Data entities.** `Transfer` (id, fromWalletId, toWalletId, amount, state, idempotencyKey, note?),
`LedgerTransaction` (two or more balanced entries).

**11. Auth, authorization, privacy, consent.** Step-up authentication; recipient confirmation is a distinct
step to defeat misdirection and impersonation. Note content is user data (CMP-002) and is reportable (SAF-002).

**12. Notifications, deep links, analytics, audit, moderation.** Both parties notified. Deep link
`/transfers/{id}`. Audit: every transfer with actor and device. Analytics: transfer volume, hold rate.
Moderation: scam-pattern signals, mule-account detection (SAF-003).

**13. Idempotency, concurrency, abuse, recovery.** Atomic debit+credit in one transaction — a partial transfer
must be impossible (constraint + test). Idempotent by key. Abuse: mule networks, scam recipients, velocity,
new-device holds. Recovery: an interrupted transfer resolves to fully-applied or not-applied.

**14. Dependencies and providers.** WAL-002, WAL-003, WAL-004, PAY-002, CMP-003, CMP-005, SAF-003, SAF-001.

**15. Disposition.** GATED.

**16. Acceptance criteria (when enabled).** AC-WAL005a: a transfer either fully applies or not at all.
AC-WAL005b: the recipient identity is confirmed before the amount step. AC-WAL005c: limits are enforced
server-side by tier. AC-WAL005d: transfers are impossible while the gate is closed, by API as well as UI.

**17. Test evidence.** Concurrency: simultaneous transfers from one wallet. Integration: forced failure
mid-transaction leaves no partial state. Security: impersonation/misdirection scenario. Status: **NOT RUN**,
gate closed.

---

## WAL-006 — Statements, reconciliation and export

**Disposition:** **GATED** (the export capability is gated with the money movement it describes; the schema is
CORE-adjacent and specified here)

**Gate statement.** A statement is only meaningful when there is money movement. It becomes available with
WAL-002/003/005 and requires a reconciliation process agreed with finance (PAY-002) plus a data-retention and
export format decision (CMP-002, CMP-009). Evidence: reconciliation procedure, export format specification,
retention period approved.

**1. Problem and value.** Value when enabled: a seller or business can reconcile FYNX activity against their
own books; finance can prove the platform's totals.

**2. Personas and permissions.** Wallet owner for their own statement; business roles for business
statements; finance for platform-level reconciliation.

**3. Entry points and placement.** Wallet → Statements; Seller Centre → Earnings → Export; admin
reconciliation (ADM-003).

**4. Primary journey.** Choose period → preview totals → export → receive a file with every entry, its
reference and running balance → totals match the wallet.

**5. Alternate and connected journeys.** A period with no activity produces an empty statement, not an error;
a corrected entry appears with its compensating pair; a large export is generated asynchronously and
delivered as a link.

**6. Sections, controls and actions.** Period selector, totals summary, line-item table, export format
choice, download/expiry.

**7. States.** Standard eight; plus *generating* (async), *expired link*, *empty period*.

**8. Client state vs server authority.** Totals are computed server-side from the ledger and must reconcile to
the wallet balance; the client never sums an exported file and presents it as authoritative.

**9. API contracts (proposed, gated).**
`POST /v1/statements` → `{from, to, format}` → `202 {statementId, state}`
`GET /v1/statements/{id}` → `200 {state, downloadUrl?, expiresAt, totals}`

**10. Data entities.** `Statement` (id, walletId, from, to, format, state, totals, generatedAt, expiresAt),
`StatementLine` (statementId, ledgerEntryId, description, amount, balanceAfter).

**11. Auth, authorization, privacy, consent.** Download links are short-lived, authenticated and scoped to one
statement. Statements contain personal financial data and follow CMP-002 retention.

**12. Notifications, deep links, analytics, audit, moderation.** Notification when a statement is ready.
Audit: `statement.generated`, `statement.downloaded`. Analytics: export usage.

**13. Idempotency, concurrency, abuse, recovery.** Generation is idempotent per (wallet, period, format) within
a window; a failed generation retries without duplicating a notification. Abuse: bulk export rate limits.

**14. Dependencies and providers.** WAL-004, WAL-002, WAL-003, WAL-005, PAY-002, CMP-002, CMP-009, ADM-003.

**15. Disposition.** GATED.

**16. Acceptance criteria (when enabled).** AC-WAL006a: statement totals reconcile exactly to the wallet
balance for the period. AC-WAL006b: download links expire and are authenticated. AC-WAL006c: an empty period
produces an empty statement, not an error.

**17. Test evidence.** Unit: totals reconciliation. Integration: async generation and expiry. Status:
**NOT RUN**, gate closed.

---

## PAY-001 — Payment provider integration (authorisation, capture, refund API)

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security

**Gate statement.** Requires a **signed provider agreement**, provider-side approval of the marketplace use
case, sandbox credentials provisioned through managed environment configuration, and a security review of the
integration. No provider is approved and no credentials exist. Evidence: provider approval letter or
dashboard confirmation, sandbox transaction log, security review sign-off.

**1. Problem and value.** Value when enabled: one integration boundary through which all money movement
occurs, so that provider change is a swap rather than a rewrite.

**2. Personas and permissions.** Machine integration; staff with finance permission may view provider state.
No user interacts with the provider object directly.

**3. Entry points and placement.** Behind MKT-007, WAL-002/003/005, PAY-002. No user-facing surface of its own.

**4. Primary journey.** FYNX creates an intent → provider authorises → webhook confirms → FYNX records the
provider reference → capture or refund follows the same boundary.

**5. Alternate and connected journeys.** Declined authorisation; 3-D Secure/step-up challenge; partial
capture; refund after capture; provider outage with queued retries; provider API version change.

**6. Sections, controls and actions.** Admin: provider health, recent provider operations with outcome,
manual re-query. No creative control over amounts.

**7. States.** *intent_created → authorised → captured | voided | refunded*; *failed*, *unknown* (must be
resolved by query).

**8. Client state vs server authority.** The provider is authoritative. FYNX stores only the provider
reference and its own interpretation, and reconciles the two (MKT-016).

**9. API contracts (proposed, internal adapter).**
`POST /internal/payments/intents` → `{amount, currency, orderRef, idempotencyKey}` → `{providerRef, nextAction}`
`POST /internal/payments/{ref}/capture` → `{amount?}` → `{state}`
`POST /internal/payments/{ref}/refund` → `{amount?, reason}` → `{state}`
`GET /internal/payments/{ref}` → `{state, providerRaw(redacted)}`
The adapter is the **only** place provider-specific code exists; no module outside it may call the provider.

**10. Data entities.** `PaymentIntent` (id, orderRef, amount, currency, providerRef, state, idempotencyKey),
`PaymentOperation` (intentId, type[capture|refund|void], amount, providerRef, state, attempts).

**11. Auth, authorization, privacy, consent.** Provider API keys come from managed environment configuration
and are never in source, logs or client bundles. No card data is stored, logged or transmitted through FYNX
servers; only provider tokens/references. Least-privilege provider keys (no payout scope for the payment key).

**12. Notifications, deep links, analytics, audit, moderation.** Alerts on provider error-rate spikes and on
`unknown` states older than a threshold. Audit: every provider operation with request id. Analytics:
authorisation success rate, latency.

**13. Idempotency, concurrency, abuse, recovery.** Every provider call carries an idempotency key derived from
the FYNX operation, so a retry cannot double-charge. Circuit breaker and bounded retry with backoff. A
provider timeout yields `unknown` and is resolved by query, never by assuming success or failure.

**14. Dependencies and providers.** MKT-007, MKT-016, PAY-002, MKT-012, CMP-005, CMP-008, OBS-002.

**15. Disposition.** GATED.

**16. Acceptance criteria (when enabled).** AC-PAY001a: no provider secret appears in the repository, logs or a
client bundle. AC-PAY001b: a retried operation never double-charges. AC-PAY001c: a timeout is resolved by
query and never assumed. AC-PAY001d: provider-specific code exists only in the adapter. AC-PAY001e: with no
credentials configured, the app starts and reports the integration as unavailable rather than crashing.

**17. Test evidence.** Provider sandbox: authorise, decline, 3DS, capture, refund, timeout. Security: secret
scan, adapter boundary check. Status: **NOT RUN**, gate closed.

---

## PAY-002 — Payouts, transfers and refunds with reconciliation

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + finance

**Gate statement.** Requires PAY-001, WAL-003, MKT-008 and MKT-013 enabled, a reconciliation schedule with a
named finance owner, and provider support for the payout mechanism. Evidence: sandbox payout + refund +
reversal, reconciliation procedure signed off, and a documented handling of negative balances and chargebacks.

**1. Problem and value.** Value when enabled: sellers actually receive money, and the platform can prove its
totals match the provider's.

**2. Personas and permissions.** Seller receives; finance reconciles; support views with audit. No user may
trigger a payout to an arbitrary account.

**3. Entry points and placement.** Seller Centre earnings; admin reconciliation; automated schedule.

**4. Primary journey.** Order completes → seller earning becomes available after a hold period → payout is
scheduled → provider pays → both the ledger and the provider record agree.

**5. Alternate and connected journeys.** Payout fails at provider (retry with backoff); seller changes
beneficiary mid-hold (hold extends); chargeback after payout creates a negative balance that is offset against
future earnings; refund before payout cancels the payout.

**6. Sections, controls and actions.** Earnings summary (gross, fees, net, available, on hold), payout
schedule, payout history, failed-payout retry state, beneficiary management.

**7. States.** *pending → available → scheduled → paid*; *failed*, *reversed*, *offset*.

**8. Client state vs server authority.** Server computes availability from the ledger with a policy-defined
hold; the provider confirms payment. The client never displays "paid" before provider confirmation.

**9. API contracts (proposed, gated).**
`GET /v1/seller/earnings?cursor=` → `200 {items[], totals{gross, fees, net, available, onHold}}`
`POST /v1/seller/payouts` (Idempotency-Key) → `{amount?}` → `201 {payout{state}}`
`GET /v1/admin/payouts/reconciliation?status=` → `200 {items[], totals}`

**10. Data entities.** `SellerEarning` (orderId, gross, feeSnapshotId, net, availableAt, state),
`Payout` (id, sellerId, amount, feeLines[], beneficiaryId, state, providerRef, idempotencyKey),
`PayoutBatch` (scheduledFor, payouts[]), `ReconciliationRecord` (MKT-016).

**11. Auth, authorization, privacy, consent.** Only the seller's payout role may request a payout; finance
permissions are separate and audited. Beneficiary data is masked. No staff user may redirect a payout.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications on scheduled, paid, failed and
reversed payouts. Audit: every payout state change. Analytics: payout success rate, time-to-payout.

**13. Idempotency, concurrency, abuse, recovery.** Payout requests are idempotent and reserve the amount
atomically so a seller cannot be paid twice. Reconciliation is a scheduled job that compares FYNX and provider
totals and raises a delta, never auto-correcting silently. Chargebacks are handled as new ledger transactions.

**14. Dependencies and providers.** PAY-001, MKT-008, MKT-013, MKT-016, WAL-003, WAL-004, WAL-006, CMP-005,
ADM-003, OBS-002.

**15. Disposition.** GATED.

**16. Acceptance criteria (when enabled).** AC-PAY002a: a seller is never paid twice for one earning.
AC-PAY002b: a payout is never reported paid before provider confirmation. AC-PAY002c: a reconciliation delta
is raised, never absorbed. AC-PAY002d: a chargeback produces a correct negative-balance offset. AC-PAY002e:
no staff action can redirect funds to a different beneficiary.

**17. Test evidence.** Concurrency: double payout attempt. Provider sandbox: payout, fail, retry, reverse.
Reconciliation: seeded delta detection. Status: **NOT RUN**, gate closed.

---

## AI-001 — FYNX AI Assistant (conversational)

**Disposition:** CORE

**1. Problem and value.** Value: a user can ask for help in natural language — "find a phone under ₦150,000
with a good camera", "how do I list an item", "why was my post removed" — and get a useful, in-product answer
without leaving FYNX or guessing where to look.

**2. Personas and permissions.** Any signed-in user. The assistant acts **as the user** for reads and never
performs a state-changing action without explicit confirmation (AI-005).

**3. Entry points and placement.** A dedicated assistant surface reachable from Home and `Me`; contextual
entry from search (SRCH-001), a product (MKT-003) and Create (CRT-001). Not a sixth tab.

**4. Primary journey.** User opens the assistant → asks a question → receives a grounded answer with sources
(products, help articles, screens) → taps a source to continue in the normal product surface.

**5. Alternate and connected journeys.** Ambiguous request → the assistant asks one clarifying question rather
than guessing; request requires an action (e.g. "list this item") → it proposes the action and routes the user
into the real flow with prefilled fields, which the user still confirms; the assistant cannot answer → it says
so and offers the relevant screen or help article; the user asks something out of scope → a clear refusal with
an alternative.

**6. Sections, controls and actions.** Conversation view, suggestion chips (bounded set), source citations on
every factual claim about products or policy, "continue in app" action, feedback control (helpful / not),
clear-conversation control, disclosure that responses are AI-generated.

**7. States.** *Loading:* streaming with a visible generating state and a cancel control. *Empty:* an opening
state with three example questions, not a blank box. *Success:* answer with sources. *Validation:* input length
and rate limits. *Failure:* provider error → an honest message with retry, never a fabricated answer. *Offline:*
the assistant is unavailable and says so; it does not answer from a stale cache. *Retry:* resend the last
message. *Disabled:* if the AI flag is off, the entry point is hidden and contextual AI actions do not appear.

**8. Client state vs server authority.** The server owns prompt construction, model invocation, grounding,
moderation and logging policy. The client sends a message and renders a response; it never constructs prompts
locally and never holds provider credentials. **The model never has database credentials** — it receives a
bounded, already-authorised context payload.

**9. API contracts (proposed).**
`POST /v1/ai/conversations` → `201 {conversationId}`
`POST /v1/ai/conversations/{id}/messages` → `{text, contextRef?}` → `200 (stream) {delta..., citations[],
usageRef}` | `429 rate_limited` | `503 provider_unavailable`
`POST /v1/ai/messages/{id}/feedback` → `{helpful:boolean}` → `204`
`GET /v1/ai/conversations/{id}` → `200 {messages[], citations[]}`

**10. Data entities.** `AiConversation` (id, userId, createdAt, retentionClass), `AiMessage` (id,
conversationId, role, contentRef, citations[], modelRef, at), `AiCitation` (type[product|article|screen], ref),
`AiFeedback` (messageId, helpful). Provider raw prompts are not stored as user data by default; a redacted
audit record is kept per CMP-006.

**11. Auth, authorization, privacy, consent.** The assistant's reads are **the user's own permissions** — it
cannot retrieve another user's orders, messages or wallet. Personal data sent to the model is minimised to
what the request needs. Users are told when a request leaves FYNX to a third-party provider, and the disclosure
names the data categories, not a vague "partners". Consent and opt-out follow CMP-006; AI processing of
children's data is refused (CMP-003).

**12. Notifications, deep links, analytics, audit, moderation.** No push notifications. Deep link
`/ai/{conversationId}`. Analytics: task completion, citation click-through, refusal rate. Audit:
`ai.request` with model ref and token counts (no prompt content by default). Moderation: both user input and
model output are screened; a policy-violating output is withheld rather than shown.

**13. Idempotency, concurrency, abuse, recovery.** Rate limits per user and per IP; token budget per request
and per day; streaming failures are resumable by message id, not by replaying a chargeable call. Abuse: prompt
injection attempts are contained by never granting the model tool authority over state changes; cost abuse is
bounded by budgets and alerted. Recovery: a provider outage degrades to "assistant unavailable", never to
fabricated content.

**14. Dependencies and providers.** An AI provider (not yet selected or approved — OD-22), AI-002, AI-005,
SRCH-001, MKT-003, MKT-010, NTF-003, CMP-006, OBS-002.

**15. Disposition.** CORE, **conditional on provider selection and data-processing terms** (OD-22). If no
provider is approved by the start of Phase 2, AI-001 must be deferred as a whole rather than shipped against
an unapproved provider.

**16. Acceptance criteria.** AC-AI001a: every factual claim about a product or policy carries a citation to a
real entity or document. AC-AI001b: the assistant cannot read data the user cannot read. AC-AI001c: a
state-changing request always ends in a user confirmation inside the real flow. AC-AI001d: a provider failure
produces an honest error, never a fabricated answer. AC-AI001e: the disclosure of third-party processing is
visible before the first message is sent. AC-AI001f: a rate-limited user sees a clear message, not a hang.
AC-AI001g: no provider credential is reachable from the client.

**17. Test evidence.** Unit: prompt/context construction with an authorisation-scoped context, citation
attaching, refusal paths. Integration: provider adapter with a fixture provider for deterministic tests, plus
one real-provider check marked `reject_fallback`. Security: cross-user data retrieval attempt, prompt
injection to force an action, secret leakage. E2E: ask a product question → citation → open product. Status:
**NOT RUN**.

---

## AI-002 — Contextual AI (shopping and seller assistance)

**Disposition:** CORE (assistance), with every **transactional** suggestion GATED

**1. Problem and value.** Value: help where the user already is — summarise a product's key facts, compare two
products the user is viewing, suggest a fair price band from comparable listings, draft a listing description
from photos, suggest a reply to a buyer's question.

**2. Personas and permissions.** Buyer assistance on their own browsing; seller assistance only for their own
shop. AI never sees another seller's drafts or private buyer messages.

**3. Entry points and placement.** Product detail ("Ask about this product"), search results ("compare these"),
Create ("draft a description"), Messages ("suggest a reply" — seller side, requires MSG-001 and BIZ-001
permission), Seller Centre ("price guidance").

**4. Primary journey.** User taps a contextual AI action → a bounded panel opens with the specific context
already loaded → user gets a short, scoped answer → can insert the suggestion into the field or discard it.

**5. Alternate and connected journeys.** Insufficient context (a product with no description) → the assistant
says what is missing rather than inventing specifications; a suggested reply is edited before sending; price
guidance has too few comparables → it declines to give a number; the user asks something outside the panel's
scope → route to the full assistant (AI-001).

**6. Sections, controls and actions.** A bottom sheet with the scoped question, the answer, "Use this" /
"Discard", a citation to the product or comparables used, and a clear label that the content is AI-generated
and must be reviewed.

**7. States.** As AI-001, plus *insufficient context* and *no comparable data* — both of which must produce an
honest decline rather than a plausible guess.

**8. Client state vs server authority.** Context is assembled server-side from already-authorised entities.
The suggestion is **text in a field**, never an applied change: the user must save/send it themselves.

**9. API contracts (proposed).**
`POST /v1/ai/contextual` → `{task[summarise_product|compare|price_guidance|draft_listing|draft_reply],
contextRefs[], locale}` → `200 {output, citations[], confidenceBand?, refusalReason?}`

**10. Data entities.** Reuses `AiMessage`/`AiCitation` with `surface` recorded; `AiSuggestion`
(task, surface, contextRefs[], outputRef, accepted:boolean).

**11. Auth, authorization, privacy, consent.** Strict per-surface authorisation: a seller's price guidance uses
only public listing data; drafting a reply uses only that conversation. Buyer messages are never used to train
or improve models without explicit consent (CMP-006).

**12. Notifications, deep links, analytics, audit, moderation.** Analytics: suggestion acceptance rate by task
— the honest measure of usefulness. Audit: `ai.contextual.request` with surface. Moderation: generated text is
screened before insertion (AI-005).

**13. Idempotency, concurrency, abuse, recovery.** Per-user and per-surface rate limits; a repeated identical
request within a short window returns the cached result rather than re-billing the provider. Abuse: using
drafting to generate prohibited listing content is blocked by output screening plus listing moderation.

**14. Dependencies and providers.** AI-001, AI-005, MKT-003, MKT-010, CRT-001, MSG-001, BIZ-001, MKT-012
(gated, for fee-aware guidance), CMP-006.

**15. Disposition.** CORE for summarise/compare/draft. **Price guidance is GATED** on having enough comparable
listings — with a thin catalogue it would be misleading, so it stays off until a minimum comparable count is
defined (OD-23).

**16. Acceptance criteria.** AC-AI002a: every contextual output cites the entities it used. AC-AI002b: a
suggestion is never auto-applied; the user must accept it. AC-AI002c: insufficient context yields a refusal,
not an invention. AC-AI002d: a seller cannot obtain guidance from another shop's private data. AC-AI002e:
price guidance stays disabled until the comparable threshold is defined and met.

**17. Test evidence.** Unit: per-surface authorisation, refusal paths, citation completeness. Integration:
fixture provider for each task. Security: cross-shop data attempt. Status: **NOT RUN**.

---

## AI-003 — AI Studio (generative media and content tools)

**Disposition:** **LATER (R2)** · **Owner:** Project Lead

**1. Problem and value.** Value when built: sellers generate listing imagery and copy variants; creators get
editing help. Deferred because generative media introduces provenance, rights and cost questions that R1
cannot absorb, and because it is not required for the R1 promise.

**2. Personas and permissions.** Sellers and creators, with explicit consent to generative processing.

**3. Entry points and placement.** Create Studio (CRT-001) advanced tools; Seller Centre listing tools (R2).

**4. Primary journey (R2).** Choose a tool → provide input → review generated variants → accept or discard →
provenance recorded.

**5. Alternate and connected journeys.** Provider refusal; content-policy rejection; generated media flagged
by moderation; cost limit reached.

**6. Sections, controls and actions.** Tool picker, input controls, variant grid, accept/discard, provenance
notice on accepted media.

**7. States.** Standard eight; plus *generating*, *policy_rejected*, *quota_reached*.

**8. Client state vs server authority.** Generation is server-side; accepted media enters the normal media
pipeline with provenance metadata (CRT-004, MKT-010).

**9. API contracts (proposed, R2).** `POST /v1/ai/studio/jobs` → `{tool, inputs}` → `202 {jobId}`;
`GET /v1/ai/studio/jobs/{id}` → `{state, outputs[]}`.

**10. Data entities.** `AiStudioJob` (id, userId, tool, inputsRef, state, cost), `GeneratedMedia` (mediaId,
jobId, provenance, accepted).

**11. Auth, authorization, privacy, consent.** Explicit consent per generation; no generation from another
person's photos; rights and likeness policy defined before launch (CMP-001).

**12. Notifications, deep links, analytics, audit, moderation.** Job completion notification. Audit:
`ai.studio.generated` with provenance. Moderation: generated media scanned before publish.

**13. Idempotency, concurrency, abuse, recovery.** Jobs are idempotent per input hash; quota enforced per user;
cost alerts per day. Abuse: bulk generation, policy-evading prompts.

**14. Dependencies and providers.** AI-001, AI-005, CRT-001, CRT-004, MKT-010, CMP-001, CMP-006.

**15. Disposition.** LATER (R2). R1 contains no AI Studio entry point.

**16. Acceptance criteria (R2).** Provenance is recorded on every generated asset; policy-violating output
cannot be published; quota is enforced.

**17. Test evidence.** Deferred. R1 asserts no AI Studio surface exists.

---

## AI-004 — Personalisation and ranking AI

**Disposition:** **LATER (R2)** · **Owner:** Project Lead

**1. Problem and value.** Value when built: better feed and discovery relevance from behaviour. Deferred
because R1 has insufficient behavioural data for personalisation to be better than honest chronological and
popularity ranking, and because personalised ranking requires a transparency and opt-out design that is not
yet specified (CMP-006).

**2. Personas and permissions.** All users, with an opt-out. No personalised ranking for minors (CMP-003).

**3. Entry points and placement.** Home feed ordering, Discover ordering, search re-ranking. Invisible by
nature, so it needs an explanation surface.

**4. Primary journey (R2).** Behaviour → ranking signal → reordered surfaces → user can inspect "why am I
seeing this" and opt out.

**5. Alternate and connected journeys.** Opt-out → chronological ordering; cold start → popularity/recency;
sensitive-topic exclusion.

**6. Sections, controls and actions.** "Why this?" explanation, personalisation toggle, interest controls.

**7. States.** Standard eight; plus *cold start*, *opted out*.

**8. Client state vs server authority.** Ranking is server-side and versioned so a ranking change is auditable.

**9. API contracts (proposed, R2).** `GET /v1/feed?rankingVersion=` → `200 {items[], rankingVersion,
explanationRefs[]}`.

**10. Data entities.** `RankingModel` (version, trainedAt, features[], approvedBy), `RankingDecision`
(requestId, modelVersion, itemIds[], reasons).

**11. Auth, authorization, privacy, consent.** Opt-out is honoured server-side and survives reinstall. No
protected-attribute targeting. Behavioural data retention per CMP-002.

**12. Notifications, deep links, analytics, audit, moderation.** No notifications. Audit: model version per
served page. Analytics: relevance metrics with a defined measurement method.

**13. Idempotency, concurrency, abuse, recovery.** Model rollback path; A/B assignment sticky per user.
Abuse: engagement farming detection.

**14. Dependencies and providers.** SOC-001, SOC-003, MKT-002, SRCH-002, CMP-006, OBS-001.

**15. Disposition.** LATER (R2).

**16. Acceptance criteria (R2).** Opt-out fully reverts ordering; every page records its model version; no
protected-attribute feature is used.

**17. Test evidence.** Deferred. R1 uses non-personalised ordering and says so in the product.

---

## AI-005 — AI safety, moderation, privacy and provider governance

**Disposition:** CORE (this is the control set that makes AI-001/002 permissible)

**1. Problem and value.** Value: AI is only shippable if its outputs are screened, its inputs are minimised,
its provider is governed, and a user can understand and contest what happened.

**2. Personas and permissions.** Applies to all AI surfaces. Moderators handle escalated AI-generated abuse
(SAF-002); admins manage provider configuration (ADM-002); the DPO-equivalent owner handles data questions
(CMP-002).

**3. Entry points and placement.** Cross-cutting: input screening before the provider call, output screening
before display, a user-visible report control on every AI output, and an admin provider register.

**4. Primary journey.** User input → policy screen → provider call with a minimised context → output screen →
display with disclosure → user can report → report enters SAF-002 with the AI context attached.

**5. Alternate and connected journeys.** Input rejected with a clear reason; output withheld (shown as "this
response could not be shown" rather than silently empty); provider returns an error; provider terms change;
user requests deletion of their AI history.

**6. Sections, controls and actions.** Disclosure banner, report control, AI history and deletion control,
admin provider register (name, purpose, data categories, retention, region, contract status, approval).

**7. States.** *screened_pass*, *screened_block*, *withheld_output*, *provider_unavailable*,
*consent_required*. Every AI response has a recorded screening outcome.

**8. Client state vs server authority.** Screening, context assembly, retention and logging policy are
server-side and not client-configurable. The client displays disclosure and offers deletion.

**9. API contracts (proposed).**
`GET /v1/ai/disclosure` → `200 {providerCategories[], dataCategories[], retention, optOutAvailable}`
`DELETE /v1/ai/conversations` → `202 {deletionRequestId}`
`GET /v1/admin/ai/providers` (privileged) → `200 {providers[]}`

**10. Data entities.** `AiProvider` (id, name, purpose, dataCategories[], region, contractStatus,
approvedBy, approvedAt), `AiScreeningResult` (messageId, direction[in|out], outcome, categories[]),
`AiDeletionRequest` (userId, requestedAt, completedAt).

**11. Auth, authorization, privacy, consent.** Provider data-processing terms must be recorded before a
provider is used; no provider may be enabled without an entry in the register with an approver. Personal data
sent to a provider is minimised and documented per data category. Deletion of AI history is honoured within a
stated window. No AI processing of children's data (CMP-003). Model training on user content requires
explicit, separate consent.

**12. Notifications, deep links, analytics, audit, moderation.** Notification on completed deletion. Audit:
`ai.provider.enabled`, `ai.provider.disabled`, `ai.output.withheld`, `ai.history.deleted`. Analytics: block
rate, withhold rate, report rate. Moderation: AI-related reports are tagged so patterns are visible.

**13. Idempotency, concurrency, abuse, recovery.** Screening failure must **fail closed** — if the screening
service is down, the output is withheld rather than shown unscreened. Deletion requests are idempotent and
verifiable. Abuse: users attempting to extract prohibited content are rate-limited and reported.

**14. Dependencies and providers.** AI-001, AI-002, SAF-002, SAF-003, CMP-002, CMP-003, CMP-006, CMP-008,
ADM-002, OBS-002.

**15. Disposition.** CORE and a **precondition for AI-001/AI-002**. Shipping conversational AI without this
control set is not authorised.

**16. Acceptance criteria.** AC-AI005a: no AI provider can be enabled without a register entry and an approver.
AC-AI005b: every AI response has a recorded screening outcome. AC-AI005c: screening unavailability withholds
output. AC-AI005d: disclosure is visible before the first message. AC-AI005e: a user can delete their AI
history and the deletion is verified. AC-AI005f: no AI feature processes children's data. AC-AI005g: user
content is not used for model training without separate explicit consent.

**17. Test evidence.** Unit: fail-closed screening, deletion idempotency. Integration: provider register gate.
Security: disclosure accuracy, consent enforcement. Status: **NOT RUN**.
