# FYNX 2.0 — P1-002 Buildable Specifications (E): Wallet, Payments and AI

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** WAL-001..006 (6), PAY-001..002 (2), AI-001..005 (5) = **13 Feature Register IDs**
**Template:** `P1-002-TEMPLATE-AND-CONVENTIONS.md`

**The single most important statement in this file.** FYNX **never holds customer money in R1**.
Under DEC-046, **all six Wallet features (WAL-001..006) and both payment-provider features
(PAY-001..002) are GATED** for the initial public release. No Wallet screen, balance, ledger, receipt,
statement, funding, transfer, withdrawal or payout capability is user-enabled at launch. The specifications
and future dependency design remain in the product plan, but a zero-balance placeholder or "ledger-shaped
skeleton" must not be exposed as a live Wallet. Marketplace order receipts and order history are separate
commerce records; they must not be represented as Wallet ledger entries. This preserves the Project Owner's
direction that Wallet remains planned while regulated financial activity remains gated.

---

## WAL-001 — Wallet balance and activity surface

**Disposition:** **GATED** under DEC-046. No user-facing Wallet surface ships in R1.

**1. Problem and value.** Future value: a unified place for a user or business to view wallet
balances and activity after all legal, provider, ledger-integrity and Project Owner go-live
gates are satisfied. There is no Wallet UI or wallet balance in the initial public release.

**2. Personas and permissions.** When enabled in a later approved release, PM/CR may access
their own wallet; BO/BY may access a business wallet only under BIZ-002 role rules. Staff
never see balances outside a privileged, audited support case.

**3. Entry points and placement.** Planned placement is `Me → Wallet`, not a bottom tab.
The route and entry point remain server-disabled and hidden in R1. No placeholder tile may
imply that a live account or balance exists.

**4. Primary journey (after gate opens).** User opens Wallet → server returns the wallet
capability and authoritative balance → user views activity and any separately gated actions.
This journey is design-only until the gate opens.

**5. Alternate and connected journeys.** Funding, withdrawal, transfer, payout, custody and
escrow remain separate gated capabilities. Marketplace order history is not a Wallet journey.

**6. Sections, controls and actions.** Future design may include available/pending balance,
currency, activity and a ledger detail. None of these controls or screens is rendered in R1.
No "Add money", "Withdraw", "Transfer" or zero-balance placeholder is shown.

**7. States.** R1 state is GATED: route hidden and API capability false. Loading, empty,
success, offline and retry states are implemented only after approval; they must never be
simulated by a client-side fake balance.

**8. Client state vs server authority.** When enabled, the server computes balances from
the authoritative ledger. The client never sums transactions to derive a financial balance.

**9. API contracts (proposed, not active).** Future `GET /v1/wallet` and
`GET /v1/wallet/entries` contracts remain disabled and must not return a usable wallet
capability in R1.

**10. Data entities.** Wallet, ledger account and ledger entry are design entities only.
No user-facing wallet record or live ledger is activated before the relevant approvals.

**11. Auth, authorization, privacy, consent.** When enabled, users read only their own
wallet; business wallets follow BIZ-002 role rules. Privileged reads are audited.

**12. Notifications, deep links, analytics, audit, moderation.** Wallet notifications,
`/wallet` deep links and wallet-view analytics remain disabled in R1. Privileged reads
must be audited when the capability is approved.

**13. Idempotency, concurrency, abuse, recovery.** Future ledger writes require immutable
double-entry records, idempotency by transaction ID, consistent snapshots and replay tests.
No money movement is permitted in R1.

**14. Dependencies and providers.** WAL-004, PAY-001 (gated), GLO-001, BIZ-002, CMP-005,
CMP-002 and the legal/provider/ledger gates recorded in DEC-020.

**15. Disposition.** **GATED** — fully specified for future delivery; hidden and server-disabled
in the initial public release.

**16. Acceptance criteria.** AC-WAL001a: no Wallet route or entry point is visible in R1.
AC-WAL001b: server capability for every WAL-001 action is false. AC-WAL001c: no zero-balance
placeholder or simulated wallet record is shown. AC-WAL001d: marketplace order history is
not exposed as a Wallet ledger. AC-WAL001e: no money-moving endpoint is callable by a user.

**17. Test evidence.** R1 tests assert the route is hidden and Wallet capabilities remain
server-disabled. Ledger derivation, snapshot rebuild, wallet authorization and provider
sandbox tests remain NOT RUN while the gate is closed.

---

## WAL-002 — Internal transfers, limits and risk controls

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + qualified legal counsel

**Gate statement.** Internal transfers move value between customer or business accounts and require an approved
legal model, verified identity, transaction monitoring, risk limits, fraud controls and a provider/ledger design.
No internal transfer is enabled in R1 (DEC-020, DEC-046).

**1. Problem and value.** Future value: safely move value between verified personal or business Wallet accounts
without leaving FYNX, after all approvals.

**2. Personas and permissions.** Verified PM/CR accounts and BO accounts with an explicit BIZ-002 transfer
permission. Staff roles cannot initiate transfers.

**3. Entry points and placement.** Planned route ME-014 under Me → Wallet → Transfer. The route and all
entry points remain hidden in R1.

**4. Primary journey (after gate opens).** Resolve recipient → confirm the recipient identity → enter amount
and optional note → server checks tier limits and risk signals → step-up authentication → atomic ledger transfer
→ both parties receive a reference and receipt.

**5. Alternate and connected journeys.** Recipient unavailable/blocked; limit exceeded; risk hold; duplicate
request; reversed transfer; business recipient requires a different permission.

**6. Sections, controls and actions.** Future recipient resolver, amount/currency, limits and fees summary,
confirmation, step-up authentication and transfer reference. No transfer control is rendered in R1.

**7. States.** R1 state is GATED and hidden. Future states include pending review, held, completed, failed,
reversed and recipient unavailable.

**8. Client state vs server authority.** The server performs debit and credit atomically in one balanced
transaction. The client never reports completion before the ledger transaction commits.

**9. API contracts (proposed, not active).** Future `POST /v1/wallet/transfers` (Idempotency-Key) and
`GET /v1/wallet/transfers/{id}` remain server-disabled in R1.

**10. Data entities.** Transfer, LedgerTransaction, LedgerEntry, TransferLimit and RiskDecision are
design entities only until the gate opens.

**11. Auth, authorization, privacy, consent.** Step-up authentication, recipient confirmation and BIZ-002
capability checks are mandatory. Notes are private user data and reportable under SAF-002.

**12. Notifications, deep links, analytics, audit, moderation.** Both parties are notified only after a
committed transfer. Risk holds and reversals are audited. Wallet deep links remain unavailable in R1.

**13. Idempotency, concurrency, abuse, recovery.** Idempotency key and transaction ID prevent duplicate
debits. Concurrency tests must prove all-or-nothing transfer. Risk rules cover velocity, mule accounts,
scams and new-device activity.

**14. Dependencies and providers.** WAL-001, WAL-004, WAL-005, ID-003, BIZ-002, CMP-003, CMP-005, SAF-003.

**15. Disposition.** **GATED** — specified for a future approved release; no R1 Wallet UI or transfer capability.

**16. Acceptance criteria.** AC-WAL002a: no R1 transfer route or UI. AC-WAL002b: server rejects transfer
requests while gated. AC-WAL002c: after approval, transfer is atomic and idempotent. AC-WAL002d: recipient
identity and tier limits are checked server-side.

**17. Test evidence.** R1 tests assert the transfer capability is unavailable. Atomicity, concurrency,
recipient-confirmation and risk-limit tests remain NOT RUN while the gate is closed.

---

## WAL-003 — External funding/payouts, disputes and reconciliation

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + qualified legal counsel

**Gate statement.** External funding and payout move customer money through a provider and require a written
legal determination, provider approval for the exact marketplace model, KYC/identity policy, sanctions/AML
controls, dispute handling and auditable reconciliation. No external funding or payout is enabled in R1.

**1. Problem and value.** Future value: safely fund an approved Wallet and pay out an approved available
balance to a verified beneficiary, with a complete dispute and reconciliation trail.

**2. Personas and permissions.** Verified PM/CR Wallet owners; BO business Wallets only with explicit
payout permissions under BIZ-002. Staff cannot initiate or approve customer payouts.

**3. Entry points and placement.** Planned routes ME-012 (fund) and ME-013 (withdraw/payout), plus
Seller Centre earnings only after provider/legal approval. All remain hidden in R1.

**4. Primary journey (after gate opens).** Create a funding or payout intent → provider authorises the
transaction → signed webhook confirms the provider result → ledger records the event → reconciliation
matches provider and FYNX references → receipt/status is available.

**5. Alternate and connected journeys.** Abandoned authorisation; late/duplicate webhook; amount mismatch;
provider reversal; payout rejection; beneficiary verification; dispute or reconciliation exception.

**6. Sections, controls and actions.** Future amount, provider method, verified beneficiary, fee/limit
disclosure, confirmation, pending/completed/failed state and reference. No Wallet controls are rendered in R1.

**7. States.** R1 state is GATED and hidden. Future states include pending provider, completed, failed,
reversed, disputed, held for review and reconciliation exception.

**8. Client state vs server authority.** Provider-signed events establish provider outcomes. FYNX records
only verified events; a client redirect or success message never credits or pays out money.

**9. API contracts (proposed, not active).** Future funding-intent, withdrawal, provider-webhook,
dispute and reconciliation endpoints remain disabled in R1.

**10. Data entities.** FundingIntent, PayoutIntent, Beneficiary, ProviderEvent, DisputeCase,
ReconciliationRun and LedgerEntry are design entities only.

**11. Auth, authorization, privacy, consent.** Beneficiary details are masked. Step-up authentication,
identity verification and scoped business permissions are mandatory after approval.

**12. Notifications, deep links, analytics, audit, moderation.** Provider result, dispute and reconciliation
events are audited. Wallet notifications and deep links remain disabled in R1.

**13. Idempotency, concurrency, abuse, recovery.** Provider event IDs and idempotency keys prevent duplicate
credits/debits. Ambiguous provider outcomes are resolved by provider query and reconciliation, never by
guessing or retrying with a new transaction ID.

**14. Dependencies and providers.** PAY-001, PAY-002, WAL-004, WAL-005, CMP-003, CMP-005, SAF-003, ID-003.

**15. Disposition.** **GATED** — external funding, payouts, disputes and reconciliation remain unavailable
until every legal/provider/owner gate is satisfied.

**16. Acceptance criteria.** AC-WAL003a: no R1 funding/payout route or UI. AC-WAL003b: APIs reject all
requests while gated. AC-WAL003c: provider events are authenticated and idempotent after approval.
AC-WAL003d: every transaction reconciles to provider references.

**17. Test evidence.** R1 tests assert funding and payout capabilities are unavailable. Provider sandbox,
webhook, dispute, reversal and reconciliation tests remain NOT RUN while the gate is closed.

---

## WAL-004 — Wallet onboarding, balance, currency, transaction detail, receipts and statements

**Disposition:** **GATED** under DEC-046. No Wallet onboarding, balance or ledger surface is user-enabled in R1.

**1. Problem and value.** Future value: present an accurate, understandable Wallet profile and authoritative
financial information after the legal, provider, ledger-integrity and Project Owner gates open.

**2. Personas and permissions.** When enabled, PM/CR users access only their own Wallet. BO users access
a business Wallet only under explicit BIZ-002 capabilities. Privileged reads are audited.

**3. Entry points and placement.** Planned Wallet home ME-009, transaction detail ME-010 and receipt ME-011.
All routes and entry points remain hidden in R1.

**4. Primary journey (after gate opens).** Complete approved onboarding → confirm currency and account
ownership → view authoritative balance → open a transaction → view/download its receipt or statement.

**5. Alternate and connected journeys.** Identity verification required; unsupported currency; no activity;
pending/reversed transaction; statement export pending or expired.

**6. Sections, controls and actions.** Future onboarding, currency, available/pending balance, transaction
detail, receipt and statement controls. No such Wallet UI or zero-balance placeholder is rendered in R1.

**7. States.** R1 state is GATED and hidden. Future states include onboarding required, verification pending,
active, empty activity, pending transaction, reversed and statement generating.

**8. Client state vs server authority.** Balance and transaction state are server-authoritative and derived
from the approved ledger. The client never calculates or fabricates a financial balance.

**9. API contracts (proposed, not active).** Future `GET /v1/wallet`, `GET /v1/wallet/entries`,
`GET /v1/wallet/receipts/{id}` and `GET /v1/wallet/statements` remain disabled in R1.

**10. Data entities.** WalletProfile, WalletAccount, LedgerEntry, WalletReceipt and WalletStatement
are design entities only until the relevant gates open.

**11. Auth, authorization, privacy, consent.** Wallet data is private financial information, scoped to
the owner and business capabilities. No public receipt links or staff-wide balance access.

**12. Notifications, deep links, analytics, audit, moderation.** Wallet deep links and notifications remain
disabled in R1. Privileged Wallet reads are audited after approval.

**13. Idempotency, concurrency, abuse, recovery.** Balance snapshots must reconcile to immutable ledger
entries; statement generation is idempotent and export links expire. No financial data is simulated in R1.

**14. Dependencies and providers.** WAL-001, WAL-006, ID-003, BIZ-002, CMP-002, CMP-003, CMP-009, PAY-002.

**15. Disposition.** **GATED** — all onboarding, balance, currency, transaction, receipt and statement
capabilities are hidden in R1.

**16. Acceptance criteria.** AC-WAL004a: no R1 Wallet entry point or screen. AC-WAL004b: all Wallet APIs
are server-disabled. AC-WAL004c: no balance, currency, transaction detail, receipt or statement is shown.
AC-WAL004d: Marketplace order receipts remain separate from Wallet receipts.

**17. Test evidence.** R1 tests assert ME-009..011 and Wallet APIs are unavailable. Balance reconciliation,
authorization, receipt privacy and statement export tests remain NOT RUN while the gate is closed.

---

## WAL-005 — Deposits/funding, withdrawals/payouts, internal transfers, bill payments, limits and fees

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + qualified legal counsel

**Gate statement.** This feature groups the Wallet's money-movement actions and commercial terms:
deposits/funding, withdrawals/payouts, internal transfers and supported bill payments, with limits and fees.
Every action requires the applicable provider, legal, AML/KYC, fraud and Project Owner approvals. No such
action is enabled in R1.

**1. Problem and value.** Future value: one controlled action layer for approved Wallet money movement,
with transparent fees, limits and eligibility.

**2. Personas and permissions.** Verified PM/CR and BO users with the relevant Wallet capability.
Business staff cannot move money unless a specifically scoped capability is approved.

**3. Entry points and placement.** Planned actions under ME-012 (fund), ME-013 (withdraw/payout) and
ME-014 (transfer); supported bill payments may appear only after provider approval. All are hidden in R1.

**4. Primary journey (after gate opens).** Select an approved action → server checks wallet eligibility,
limits, fees, identity and risk → confirm → provider/ledger executes → status and receipt are recorded.

**5. Alternate and connected journeys.** Limit exceeded; unsupported biller; insufficient available balance;
fee changed; provider unavailable; risk hold; reversal; dispute.

**6. Sections, controls and actions.** Future action selector, amount, beneficiary/biller, fee and limit
disclosure, confirmation and status. No action control is rendered in R1.

**7. States.** R1 state is GATED and hidden. Future states include eligible, unavailable, pending, completed,
failed, held, reversed and disputed.

**8. Client state vs server authority.** The server enforces limits, fees, eligibility and transaction state.
The client cannot override fees or claim a transaction completed.

**9. API contracts (proposed, not active).** Future action-intent and transaction-status endpoints remain
disabled in R1; each action requires an idempotency key and server-side capability check.

**10. Data entities.** WalletActionIntent, FeeSchedule, LimitProfile, Biller, ProviderEvent and LedgerEntry
are design entities only.

**11. Auth, authorization, privacy, consent.** Step-up authentication for sensitive actions; beneficiary and
biller details are protected; business actions follow BIZ-002.

**12. Notifications, deep links, analytics, audit, moderation.** Action status, risk hold and reversal events
are audited. No Wallet action notification or deep link is active in R1.

**13. Idempotency, concurrency, abuse, recovery.** Idempotency keys, atomic balance reservation, velocity
limits, biller verification and reversal/reconciliation controls are mandatory after approval.

**14. Dependencies and providers.** WAL-002, WAL-003, WAL-004, WAL-006, PAY-001, PAY-002, CMP-003,
CMP-005, SAF-003.

**15. Disposition.** **GATED** — no deposit, withdrawal, transfer, bill payment, fee or limit action is
user-enabled in R1.

**16. Acceptance criteria.** AC-WAL005a: all R1 action endpoints reject requests while gated. AC-WAL005b:
fees and limits are server-derived after approval. AC-WAL005c: every action is idempotent and auditable.
AC-WAL005d: no Wallet action is shown in R1.

**17. Test evidence.** R1 tests assert all money-movement actions are unavailable. Limit, fee, biller,
concurrency, idempotency and reversal tests remain NOT RUN while the gate is closed.

---

## WAL-006 — Payment status, reversals, failed/pending states, reconciliation, fraud checks, disputes and support cases

**Disposition:** **GATED** under DEC-046. Wallet payment status and exception handling are not user-enabled in R1.

**1. Problem and value.** Future value: give users and support staff accurate status and safe resolution for
Wallet transactions, including provider failures, reversals, disputes and fraud holds.

**2. Personas and permissions.** Wallet owner sees only their own status and case updates. Support and finance
roles receive narrowly scoped, audited access; no staff role can move customer funds.

**3. Entry points and placement.** Future status appears in Wallet transaction detail ME-010/receipt ME-011.
Support cases use the general support/report routes only after the Wallet capability is approved. No Wallet
entry or status screen is shown in R1.

**4. Primary journey (after gate opens).** A provider or ledger event updates transaction state → server
validates and reconciles it → user sees the status and any required next step → a dispute/support case is
created where appropriate.

**5. Alternate and connected journeys.** Pending provider result; failed transaction; reversal; suspected fraud;
dispute opened; evidence requested; reconciliation mismatch; support escalation.

**6. Sections, controls and actions.** Future transaction status, reversal reference, dispute state, support
case link and safe next-step guidance. No Wallet-specific status or dispute controls are rendered in R1.

**7. States.** R1 state is GATED and hidden. Future states include pending, failed, reversed, disputed,
held for review, reconciliation exception and resolved.

**8. Client state vs server authority.** Provider-signed events and the server ledger are authoritative.
Client-side callbacks cannot mark payment complete, reverse a transaction or resolve a dispute.

**9. API contracts (proposed, not active).** Future payment-status, reversal, dispute and reconciliation
contracts remain disabled in R1; all state transitions are server-controlled and audited.

**10. Data entities.** WalletPaymentStatus, Reversal, FraudDecision, DisputeCase, SupportCase and
ReconciliationException are design entities only.

**11. Auth, authorization, privacy, consent.** Financial status is owner-scoped. Fraud and dispute evidence
is restricted to authorised reviewers and retained under CMP-002.

**12. Notifications, deep links, analytics, audit, moderation.** Pending, failed, reversed and dispute
notifications are sent only after the gate opens. Every state transition and privileged read is audited.

**13. Idempotency, concurrency, abuse, recovery.** Provider event deduplication, reconciliation replay,
fraud velocity controls and compensating entries prevent duplicate or unauthorised changes.

**14. Dependencies and providers.** WAL-003, WAL-004, WAL-005, PAY-002, CMP-002, CMP-003, CMP-005,
SAF-001, SAF-003, ADM-003.

**15. Disposition.** **GATED** — payment status, reversals, reconciliation, fraud, disputes and Wallet
support cases remain unavailable in R1.

**16. Acceptance criteria.** AC-WAL006a: no Wallet status or dispute screen is exposed in R1. AC-WAL006b:
client events cannot change payment state. AC-WAL006c: provider events are deduplicated and reconciled
after approval. AC-WAL006d: privileged evidence access is scoped and audited.

**17. Test evidence.** R1 tests assert Wallet status and dispute capabilities are unavailable. Provider
event, reversal, fraud, dispute, reconciliation and support-case tests remain NOT RUN while the gate is closed.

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
