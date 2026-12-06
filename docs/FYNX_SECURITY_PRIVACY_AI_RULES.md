# FYNX 2.0 — Security, Privacy, AI and Trust Rules
Status: Governing requirements; detailed threat model, data map and compliance review remain required before launch.

## 1. Authority and identity
- Backend authorization is the final authority. Client-side hiding is not access control.
- Every private resource query must be scoped to the authenticated user and authorized relationships/roles.
- Validate user-controlled text, files, metadata, identifiers and tool arguments server-side.
- Use authenticated transport and HTTPS/TLS. Do not weaken certificate/security defaults.
- Tokens, credentials, secrets, SQL, stack traces and internal server details must never appear in logs visible to users, UI errors or mobile binaries.
- Store sensitive local data using platform-protected storage. Keep production builds free of debug-only tools and secrets.
- Maintain explicit roles and permissions. Never grant admin rights based on account age, database position or accidental properties.

## 2. Privacy and data handling
- Private messages, private profiles, private media, contacts and other sensitive personal data are not sent to AI unless a specific user-authorized feature requires it and clearly discloses the use.
- Collect only data needed for the feature. Define purpose, access, retention, deletion/export and audit behavior for each data category.
- Media access must enforce server-side ownership, audience and sharing permissions; client-side hiding is insufficient.
- Privacy settings must affect real backend visibility and access, not merely the appearance of the UI.
- Provide clear controls for AI history, attachments, consent, connected tools and deletion; disclose provider processing and retention.
- Avoid exposing raw contact details or private identifiers unnecessarily.
- Define abuse reporting, blocking, muting, appeals and moderation access with explicit role boundaries.

## 3. AI capability boundary
- AI UI is presentation only; all provider traffic uses authenticated FYNX backend transport.
- Provider credentials stay server-side. No direct provider networking or provider key in Android/iOS clients.
- One central capability/tool registry is the only route for AI to access FYNX data/actions. Every capability has a declared category: READ, DISCOVER, PREPARE, EXECUTE, MEDIA or REALTIME.
- READ/DISCOVER must enforce authenticated user scope, object-level authorization and privacy.
- PREPARE may create a proposed action but must not execute it.
- EXECUTE is allowed only after a separately reviewed server-authoritative confirmation contract; consequential actions require explicit confirmation and fresh authorization.
- AI cannot silently send messages, publish posts, create listings, change settings, move money, refund, withdraw or change account permissions.
- AI-generated claims about products, sellers, people, orders or analytics must be grounded in authorized real data; disclose uncertainty and never fabricate records.
- Validate tool schemas and model output; enforce quotas, rate limits, abuse controls, audit and privacy-aware observability.
- Provider/model changes require review, mocked tests for text/images/tools/secret handling, regression tests and security gate.

## 4. Financial and marketplace safety
- Mobile callbacks are never authoritative for payments.
- Verify signed provider webhooks, references, amount, currency, order ownership and idempotency.
- Order, provider payment, protected-funds, inventory, fulfillment, dispute/refund and payout are separate state machines.
- No seller payout while an active dispute or conflicting refund exists; no duplicate payment/refund/payout; no refund and successful payout for the same order.
- Use server-calculated totals and immutable fee-policy snapshots. Maintain auditable ledger/operation records and reconciliation.
- Protected custody/escrow, payment flows, wallet deposits/withdrawals/transfers and bill payment require legal, regulatory and licensed-provider approval for the launch market before real-money activation.
- Do not imply FYNX itself holds customer funds or offers regulated financial services until the legal and provider structure is confirmed.

## 5. Compliance integration
- Apply `FYNX_COMPLIANCE_AND_PLATFORM_RULES.md` to every data flow, provider, SDK, AI integration, marketplace category and financial capability.
- Privacy notices, consent, data-subject requests, deletion/retention, processor contracts and international transfers must match actual system behavior.
- UGC safety requires report/block/moderation/appeal controls and an operational response process, not only automated filtering.
- Age, country, store billing and prohibited-category restrictions must be enforced server-side where applicable.
- No live regulated payment, wallet custody, escrow, remittance, lending or payout feature without jurisdiction-specific legal review and required provider/regulatory approval.

## 6. Security verification
Test authentication/session expiry, authorization boundaries, private messages/media, privacy settings, AI scope/tool permissions, malicious inputs/uploads, rate limits, webhook signature/replay, duplicate/delayed provider events, concurrent inventory, payout/refund races, audit logs, deletion/retention, failure and recovery. Review dependencies and known vulnerabilities before release.
