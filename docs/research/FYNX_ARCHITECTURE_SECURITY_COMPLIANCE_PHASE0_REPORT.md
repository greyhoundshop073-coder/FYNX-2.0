# FYNX 2.0 — Architecture, Security and Compliance Phase 0 Investigation

- Workstream: Architecture, Security and Compliance
- Task: ARCH-001
- Status: YELLOW — investigation report prepared; comparative POCs and approvals remain outstanding
- Date: 2026-12-06
- Scope: Investigation and recommendations only. No production application implementation.
- Ownership: Specialist findings for Project Lead review. This report does not amend canonical decisions, master specification, roadmap or decision log.

## 1. Executive recommendation

Proposed technical direction for POC validation:

- Mobile: React Native + Expo, compared fairly against Flutter before approval.
- Backend: NestJS modular monolith, with API and worker processes deployed separately from one codebase. Compare PostgreSQL-backed jobs with Redis/BullMQ before choosing a queue.
- Data: Neon PostgreSQL as authoritative relational store.
- Media: Cloudflare R2, private by default.
- Runtime: Railway for API and worker hosting, subject to region, plan, availability, security and recovery review.
- Source control and CI: GitHub.
- API: versioned REST initially; authenticated WebSockets for realtime where justified.
- Architecture: explicit domain modules, contracts, transactional outbox, idempotent consumers and separate financial state machines.

These are recommendations, not approved decisions or evidence of tested performance. No POC, penetration test, provider approval, legal opinion, production deployment or recovery exercise was performed for this report.

## 2. Governing repository and evidence reviewed

Read the nine governing documents in the FYNX 2.0 repository:

1. docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md
2. docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md
3. docs/FYNX_2.0_MASTER_SPECIFICATION.md
4. docs/FYNX_ARCHITECTURE_DECISIONS.md
5. docs/FYNX_SECURITY_PRIVACY_AI_RULES.md
6. docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md
7. docs/FYNX_ROADMAP.md
8. docs/FYNX_OLD_REPOSITORY_AUDIT.md
9. docs/FYNX_OLD_RULES_ADOPTION_REGISTER.md

Also inspected old-repository reference documents:
- docs/FYNX_MARKETPLACE_MASTER_ARCHITECTURE.md
- docs/FYNX_AI_EXTENSION_CONTRACT.md
- docs/FYNX_SECURITY_REVIEW.md
- AGENTS.md

The old FYNX repository remains read-only. Its source and documentation are evidence of prior design/implementation, not proof of production behavior. No old APK, complete legacy test suite, payment sandbox or live runtime was independently executed as part of this report.

## 3. Mobile framework comparison

### 3.1 Candidates

React Native + Expo and Flutter are the cross-platform candidates. Expo is a React Native development platform/tooling ecosystem, not a separate rendering framework.

| Criterion | React Native + Expo | Flutter |
|---|---|---|
| Navigation | Expo Router / React Navigation | Navigator / Router |
| Responsive UI | Flexbox, adaptive components | Constraints, MediaQuery, adaptive widgets |
| Safe areas | Safe-area integration and native insets | SafeArea / MediaQuery |
| Accessibility | Native accessibility semantics | Semantics and platform integration |
| Font scaling | Native text scaling; verify all components | TextScaler; verify all components |
| Keyboard | Native keyboard behavior and libraries | Insets, focus and scaffold behavior |
| Camera/media | Expo modules and native integrations | Plugin ecosystem / platform channels |
| Realtime | JS WebSocket libraries and native integrations | Dart WebSocket support |
| Notifications | Expo Notifications with APNs/FCM | APNs/FCM plugins |
| Build | EAS or native Xcode/Gradle | Flutter tooling plus Xcode/Gradle |
| Tests | Jest, React Native Testing Library, Maestro/Detox | Unit, widget and integration tests |
| Native extension | Expo Modules API/config plugins | Platform channels/plugins |
| Language | TypeScript/JavaScript | Dart |
| UI rendering | Native platform views/components | Flutter rendering engine |

### 3.2 Trade-offs

React Native + Expo:
- Strong TypeScript alignment with a TypeScript backend.
- Expo simplifies common device APIs, development builds and native build workflows.
- Native modules and config plugins allow escape hatches for advanced integrations.
- Risks include native dependency compatibility, JS/native performance interactions, and features requiring development builds or custom native code.

Flutter:
- Strong rendering consistency and adaptive layout primitives.
- Coherent widget and testing model.
- Requires Dart expertise and still depends on plugin/platform-channel quality for some native integrations.
- Consistent rendering does not automatically guarantee native-feeling behavior or accessible semantics.

### 3.3 Recommendation

Put React Native + Expo forward as preferred POC candidate. Do not approve it until both candidates run the same user journeys on comparable physical devices. Flutter should win if it materially outperforms the React Native candidate on critical media, reliability, accessibility, realtime or build criteria.

Official references:
- https://docs.expo.dev/versions/latest/sdk/notifications/
- https://docs.expo.dev/push-notifications/overview/
- https://reactnative.dev/docs/accessibility
- https://reactnative.dev/docs/keyboard
- https://docs.flutter.dev/ui/adaptive-responsive
- https://docs.flutter.dev/ui/accessibility-and-internationalization/accessibility
- https://docs.flutter.dev/testing/integration-tests

## 4. Backend framework comparison

| Criterion | NestJS | Fastify directly | Django | Go |
|---|---|---|---|---|
| Language | TypeScript | TypeScript/JavaScript | Python | Go |
| Modularity | Modules and DI | Plugin-oriented | Apps and packages | Explicit packages |
| API | Strong | Strong | Strong | Strong |
| Validation | Ecosystem and pipes | Schema-centric | Serializers/forms | Libraries |
| Realtime | Gateways/WebSockets | Plugins | ASGI ecosystem | Networking libraries |
| Jobs | BullMQ/other adapters | External queue | Celery ecosystem | External/internal workers |
| Team language alignment | Excellent with RN | Excellent with RN | Separate language | Separate language |
| Conventions | Opinionated | Less prescriptive | Opinionated | More manual |

Recommendation: NestJS modular monolith, optionally using Fastify as the HTTP adapter after compatibility tests. Deploy API and workers separately from the same codebase. Use PostgreSQL as source of truth, versioned REST contracts initially, and authenticated WebSockets where realtime is necessary.

Queue decision remains open:
- POC PostgreSQL-backed job processing first for operational simplicity.
- Compare with Redis + BullMQ for throughput, scheduling, retry, isolation and operational recovery.
- Do not add Redis without evidence that its benefits justify the additional service.

References:
- https://docs.nestjs.com/
- https://docs.nestjs.com/techniques/performance
- https://docs.nestjs.com/techniques/queues
- https://docs.bullmq.io/

## 5. Proposed modular monolith boundaries

| Module | Owns | Boundary |
|---|---|---|
| Identity & Access | Accounts, credentials, sessions, permissions | Does not own marketplace balances |
| Profiles | Personal/business profiles | Does not own authentication credentials |
| Social | Posts, follows, comments, Stories, groups | Does not own product inventory |
| Media | Upload authorization, processing, asset lifecycle | Does not own payment state |
| Messaging | Conversations, messages, delivery/read state | Does not own wallet ledger |
| Marketplace Catalogue | Products, categories, listings, stock | Does not own provider settlement |
| Orders | Buyer/seller order lifecycle | Does not own custody |
| Payments | Provider adapters, payment records, webhooks | Does not directly edit ledger balances |
| Wallet & Ledger | Financial accounts, journal entries, reconciliation | No arbitrary balance mutation |
| AI | Conversations, tools, provider adapters, metering | No unrestricted database access |
| Notifications | Preferences, templates, delivery | Does not own business-domain state |
| Trust & Safety | Reports, blocks, moderation, appeals | No unrestricted admin access |
| Administration & Audit | Staff permissions, sensitive-action audit | No implicit user impersonation |

Contract principles:
- Modules expose explicit application interfaces and domain events.
- No module directly mutates another module's tables.
- Use transactional outbox for reliable event publication.
- Consumers must be idempotent and tolerate duplicate/out-of-order delivery.
- Cross-module workflows need explicit failure and compensation behavior.
- Public API schemas must be versioned.
- Financial state machines remain separate for orders, payments, inventory, disputes, refunds, protected funds and payouts.

Illustrative events: ProductCreated, ProductUnlisted, OrderCreated, OrderPaid, OrderDisputed, PaymentConfirmed, PaymentFailed, RefundConfirmed, JournalPosted, ReconciliationMismatch, MessagePersisted. These are proposed names, not implemented contracts.

## 6. Infrastructure and operations

### Proposed responsibilities

- GitHub: source, reviews, CI, dependency/security scanning, release artifacts and evidence.
- Railway: API and worker hosting, deployment and service operations.
- Neon: PostgreSQL, branching, pooling and point-in-time recovery subject to selected plan/configuration.
- Cloudflare R2: object storage and media delivery, private by default.

### Missing/required capabilities

- DNS/domain security and WAF.
- API abuse protection and per-action rate limits.
- Queue decision and queue monitoring.
- Transactional email and OTP/SMS providers.
- APNs/FCM push integration.
- Error tracking, metrics, tracing and alert routing.
- Secrets management, access control and rotation.
- SBOM, dependency scanning, secret scanning and vulnerability response.
- Moderation/admin case tooling.
- Independent backup copies and restore rehearsal.
- Incident response, status communications and rollback procedures.
- Search strategy and deletion propagation.
- Data residency/region assessment across every vendor.

### Deployment requirements

- Distinct development, staging and production environments.
- Separate API and worker services.
- Health, readiness and graceful-shutdown behavior.
- Job draining and retry/dead-letter handling.
- Restricted service networking and least-privilege credentials.
- Migration automation with reviewed forward/rollback strategy.
- No important state on ephemeral filesystems.
- Deployment rollback and post-deploy smoke tests.
- Production secrets never placed in mobile binaries or source.

### Recovery

Proposed initial engineering targets for evaluation only:
- Financial records: RPO ≤ 5 minutes.
- Identity/orders/social records: RPO ≤ 15 minutes.
- API: RTO ≤ 2 hours.
- Critical financial operations: RTO ≤ 1 hour, only if provider/service capabilities support it.

These are not vendor guarantees. Validate against selected service plans. Recovery must coordinate PostgreSQL, R2 objects, queue state, provider-side payments and external event history. A database restore alone is insufficient.

References:
- https://docs.railway.com/
- https://neon.com/docs/introduction/branching
- https://neon.com/docs/introduction/point-in-time-restore
- https://developers.cloudflare.com/r2/
- https://developers.cloudflare.com/r2/platform/security/

## 7. POC plan and acceptance criteria

Status: NOT EXECUTED.

### 7.1 Mobile POC — same scenarios for both candidates

Implement:
1. Authentication, refresh, expiry and logout.
2. Navigation with nested destinations and system back.
3. Profile read/edit form.
4. Feed scrolling with image/video.
5. Camera capture and gallery selection.
6. Upload to the same R2 test bucket.
7. One-to-one chat.
8. WebSocket reconnect and catch-up.
9. Push receipt, tap and deep link.
10. Accessibility, large text, keyboard and responsive layouts.

Devices: small/standard/large Android phones, Android tablet, standard/large iPhone and iPad. Use physical devices where possible.

Pass criteria:
- 100% critical route/back journeys pass.
- Zero unauthorized access after logout/session revocation.
- No unintended clipping/overlap at supported sizes.
- Critical content remains usable at 200% text scaling.
- Keyboard never obscures critical input/actions without recovery.
- Critical controls have usable labels/semantics.
- Media capture/select/upload/preview/retry work.
- Messages persist before delivery and reconnect without duplicates.
- Push tap routes to correct authorized destination.
- Three consecutive clean builds per platform.
- Zero reproducible critical crashes in tested journeys.
- P95 main-screen usable rendering ≤ 2.5 seconds on agreed reference device/network.
- P95 local navigation interaction ≤ 200 ms in agreed scenarios.

### 7.2 Backend POC

Implement:
- Registration/login/session renewal/revocation.
- Two-user data ownership and authorization.
- Profile CRUD.
- Signed/authorized media upload.
- Persistent one-to-one messaging and realtime delivery.
- Notification jobs.
- Mock payment provider.
- Webhook signature validation and duplicate protection.
- Append-only double-entry ledger posting.
- Audit events.

Pass criteria:
- Zero cross-user unauthorized reads/writes.
- Revoked sessions rejected.
- Duplicate webhook produces exactly one financial effect.
- Invalid webhook rejected and safely logged.
- Concurrent checkout cannot oversell reserved inventory.
- Every posted journal balances debits and credits.
- Failed jobs retry without duplicate business effects.
- Database outage returns safe errors and recovers cleanly.
- Sensitive actions are attributable to authorized actors.

### 7.3 Scoring

Mobile score:
- Reliability/build repeatability 20%.
- Navigation/user journeys 15%.
- Media/camera 15%.
- Accessibility/responsiveness 15%.
- Realtime/notifications 15%.
- Testing/maintainability 10%.
- Performance 10%.

Proposed pass: ≥80/100 and no critical failed test.

Evidence required: exact commit, commands, build logs, automated results, device/OS details, performance captures, screenshots and known defects. Scores cannot compensate for a critical security or data-integrity failure.

## 8. Security architecture requirements

### Authentication and sessions
- Short-lived access credentials and rotating refresh credentials.
- Refresh-token reuse detection and server-side revocation.
- Device/session management.
- MFA for staff and sensitive financial operations.
- Platform-protected mobile credential storage (Android Keystore/Apple Keychain).
- Secure account recovery and abuse throttling.

### Authorization and ownership
- Server-side authorization on every resource/action.
- Combine role-based and resource-based checks.
- Prevent IDOR/BOLA across profiles, conversations, groups, products, orders, wallets and admin tools.
- Staff permissions must be explicit, scoped and audited.

### Media
- Authenticated upload authorization and short-lived permissions.
- Private quarantine bucket/prefix before approval.
- Inspect actual file content, not just extension/MIME declaration.
- Enforce size, duration, dimensions and quotas.
- Random object keys, ownership metadata and overwrite prevention.
- Malware/content checks and safe re-encoding where appropriate.
- Strip unnecessary EXIF/GPS metadata.
- Expire unused upload grants and support deletion propagation.

### Encryption and secrets
- TLS for all service connections.
- At-rest encryption and additional field-level encryption where justified.
- Restricted secrets, separate test/live credentials and rotation.
- No provider secrets in client binaries or logs.
- Encrypted backups and restricted restore access.

### Realtime and AI
- Messaging authorization at subscription and event delivery.
- AI tools use authenticated, permission-scoped server capabilities.
- Explicit confirmation for consequential actions.
- Provider-specific data minimization, retention and training-use review.
- Decide end-to-end encryption before messaging design is frozen: E2EE changes server-side search, moderation, AI context, recovery and multi-device history.

### Abuse and audit
- Per-account/IP/device/action limits.
- OTP/login, message, follow, upload, AI, payment, refund and payout abuse controls.
- Bot and account-takeover detection.
- Append-only/tamper-evident audit for sessions, staff access, financial actions, moderation, data exports/deletion and AI actions.
- Avoid logging secrets, payment credentials or unnecessary message content.

### Incident response
Document detection, containment, evidence preservation, impact assessment, legal escalation, notification, restore, provider reconciliation, user communications, root-cause review and regression tests. Rehearse restore and incident scenarios.

Security references:
- https://owasp.org/www-project-application-security-verification-standard/
- https://mas.owasp.org/MASVS/
- https://owasp.org/www-project-api-security/

## 9. Privacy and regulatory applicability

Launch country is not selected. This section is a screening assessment, not legal advice or a determination that every listed law applies.

### Nigeria

If FYNX is established in, operates in or processes personal data within the NDPA's scope:
- Map personal data, purpose, legal basis, recipients/processors, retention and transfers.
- Support applicable data-subject rights with identity verification and tracked response.
- Determine controller/processor roles, NDPC registration, DPO and DPIA obligations.
- Assess international transfer safeguards and processor/subprocessor terms.
- Establish breach assessment and notification procedures, including the statutory 72-hour NDPC notification requirement where the applicable risk threshold is met.
- Assess child-data obligations and age/guardian controls.
- Conduct DPIA assessment for high-risk processing such as profiling, systematic monitoring, communications, e-commerce and digital financial services where applicable.

Primary sources:
- https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf

Consumer/e-commerce review:
- Seller identity and responsibilities.
- Total pricing, fees, delivery, product condition and returns before purchase.
- Order confirmation and accessible receipts.
- Complaint, cancellation, refund and dispute handling.
- Product safety, counterfeit and prohibited goods controls.
- Applicable taxes and marketplace seller obligations.

FCCPC source:
- https://fccpc.gov.ng/

Financial regulation:
- Determine whether each feature is payment acceptance, transfer, stored value, mobile money, remittance, lending, custody or another regulated activity.
- Verify provider licence and exact permitted role against current CBN records.
- Obtain specialist counsel and provider written approval before customer-fund custody, wallet funding/withdrawal, escrow or payouts.
- Assess KYC/AML/CFT, sanctions, limits, monitoring, recordkeeping and complaints with regulated partner/counsel.

CBN sources:
- https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
- https://www.cbn.gov.ng/Out/2021/CCD/Framework%20and%20Guidelines%20on%20Mobile%20Money%20Services%20in%20Nigeria%20-%20July%202021.pdf

### International screening

Before enabling a market, assess GDPR/UK GDPR, EU Digital Services Act, relevant consumer/marketplace laws, US state privacy laws and COPPA where applicable, local payment regulation, sanctions, product safety, tax and data localization. Technical availability in an app store does not equal legal or provider approval.

## 10. App-store and provider controls

### Apple
- UGC filtering/reporting/blocking and moderation operations.
- In-app account deletion where required.
- Privacy policy and accurate SDK privacy disclosures.
- Permission minimization and correct privacy manifests/required-reason API declarations.
- Correct billing classification: physical goods versus digital features/content/subscriptions/boosts.
- Storefront-specific rules and entitlements must be checked at submission time.
- Complete review account/demo path and stable backend.

Official source: https://developer.apple.com/app-store/review/guidelines/

### Google Play
- UGC terms, moderation, reporting and blocking.
- Privacy policy and accurate Data safety form including SDKs.
- In-app and public web account deletion paths where account creation is supported.
- Correct digital-goods billing; physical goods generally use external payments.
- Review declarations for financial features, permissions, target audience and content rating.

Official source: https://support.google.com/googleplay/android-developer/

### Paystack and payment provider review
- CBN listing or payment processing capability does not itself authorize FYNX to issue stored value, hold customer funds or provide escrow.
- Split settlement is not equivalent to escrow/protected custody.
- Obtain written provider approval for marketplace model, split payments, seller payouts, refunds, reserves and any wallet/custody functionality.
- Verify webhook signatures, event identity, amount, currency, order ownership and expected state.
- Use idempotency, duplicate/out-of-order event handling and settlement reconciliation.
- Keep test/live keys separate; no secrets in client.
- Provider terms and prohibited/restricted categories require current review.

Sources:
- https://paystack.com/terms
- https://paystack.com/docs/
- https://www.cbn.gov.ng/PaymentsSystem/PSPs.html

### Other vendor due diligence

For SMS/OTP, email, AI, push, video/audio, maps, analytics, crash reporting and search, record:
- Vendor/product, purpose and features.
- SDK/API/version.
- Data transmitted and purposes.
- Subprocessors and processing locations.
- DPA and transfer mechanism.
- Retention/deletion and model-training terms.
- Security evidence and breach commitments.
- Cost, rate limits, availability and exit/data-portability plan.
- Internal owner and approval state.

## 11. Feature-to-compliance applicability

| Feature | Principal concerns |
|---|---|
| Registration/identity | Privacy, authentication, deletion, OTP provider |
| Profiles/social graph | Privacy, audience controls, UGC, blocking |
| Feed/posts/Stories/groups | UGC moderation, IP, reports, retention |
| Messaging | Sensitive personal data, abuse, E2EE decision, retention |
| Camera/gallery/media | Permission minimization, metadata, SDK disclosure |
| Marketplace listings | Consumer law, prohibited goods, seller verification |
| Seller Centre | Seller identity, marketplace obligations |
| Physical checkout | Payment provider, refunds, consumer disclosures |
| Digital subscriptions | Apple IAP / Play Billing classification |
| Boosts/advertising | Digital purchase rules, ad disclosure |
| Wallet | Financial regulation, ledger security, disclosures |
| Transfers/withdrawals | Licensing/provider approval, KYC/AML |
| Protected funds/escrow | Legal/provider custody approval; disabled until cleared |
| AI Assistant/Studio/voice | Provider terms, privacy, consent, IP, safety |
| Search/recommendations | Profiling/transparency and DPIA review |
| Notifications | Permission, consent/preferences, token minimization |
| Admin/moderation | Privileged access, audit, privacy, evidence retention |
| Account export/deletion | Data rights, deletion propagation and backup expiry |

## 12. Data inventory and vendor inventory requirements

Every data category must record:
- Data elements and sensitivity.
- Collection point and purpose.
- Legal basis.
- Controller/processor and recipients.
- Storage location and international transfers.
- Access permissions.
- Retention/deletion period.
- Backup expiry.
- User rights workflow.
- Relevant vendor/SDK and owner.

Initial categories: identity, authentication, profile, social content, messages, media, marketplace, orders, financial/ledger, AI prompts/history, device/push tokens, security logs, moderation cases and support records.

Vendor register must include product/version, purpose, data, SDK, subprocessors, regions, DPA, retention, deletion, security, breach terms, cost, exit plan and approval status.

## 13. Wallet and Marketplace payment risk

Keep separate:
1. Payment processing for physical goods.
2. Wallet/ledger and any redeemable stored value.
3. Protected funds/escrow or custody.

Critical risks: unauthorized payment, forged callback, duplicate charge/refund/payout, balance manipulation, chargeback, seller fraud, overselling, dispute/payout race and unapproved custody.

Required financial architecture:
- Immutable double-entry journals.
- Atomic posting; debits equal credits.
- Reversal entries, not mutation of posted history.
- Currency-specific accounts.
- Idempotency and provider reference mapping.
- Immutable fee/tax/price snapshots.
- Separate payment/order/inventory/dispute/refund/payout state machines.
- Reconciliation against provider settlement and bank records.
- No payout while applicable dispute/refund hold exists.
- No customer-fund custody or live wallet money movement until legal review and written provider approval.

Safe sequencing proposal: marketplace discovery/listings first; sandbox payment only after provider and market are selected; live financial activation only after counsel/provider approval and adversarial testing. If protected funds are not approved, do not market the feature as escrow or buyer-protected custody.

## 14. Old FYNX adoption report

| Finding | Classification | Rationale |
|---|---|---|
| Canonical product identity across surfaces | ADOPT | Prevents duplicated product truth |
| Buyer protection and dispute journey | ADOPT | Valuable trust requirement; legal model still open |
| Separate order/payment/escrow states | ADOPT | Avoids conflicting lifecycle states |
| Immutable fee snapshots | ADOPT | Transaction integrity |
| Webhook verification/idempotency | ADOPT | Essential payment security |
| Authenticated AI tool registry | ADOPT | Prevents unrestricted AI capability |
| Explicit confirmation for AI actions | ADOPT | Protects consequential operations |
| Persistent AI conversation history | ADAPT | Preserve capability with retention/consent controls |
| Kotlin/Compose implementation | ADAPT | Preserve user outcomes; cross-platform client differs |
| Express backend | ADAPT | Reuse verified business rules/contracts only |
| Existing Paystack integration | INVESTIGATE | Historical use is not current approval |
| Existing AI provider arrangement | INVESTIGATE | Recheck current terms and data processing |
| Android-only acceptance approach | ADAPT | Add iOS and cross-platform verification |
| Old visual styling | ADAPT | Preserve brand cues, not old UI blindly |
| Money Planner | REJECT | Excluded from initial FYNX 2.0 scope |
| Blind code reuse | REJECT | Conflicts with fresh-start and verification rules |

The old architecture's product identity, payment separation and AI capability boundaries are useful design lessons. Source presence or documentation is not proof of runtime reliability. No old code was copied or modified.

## 15. Architectural contradictions and blockers

Critical:
- Wallet semantics versus legally permitted custody.
- Split settlement versus protected funds/escrow.
- E2EE versus server-side AI/moderation/search.
- Digital boosts/subscriptions versus store billing.
- Global availability versus country/provider approval.

High:
- Expo versus Flutter not yet proven.
- Queue architecture unresolved.
- PostgreSQL and R2 recovery independence.
- Moderation staffing and escalation not assigned.
- Age groups/child safety not defined.
- AI provider retention and deletion behavior unknown.
- Search index deletion propagation undefined.
- Inventory reservation and concurrent order contract needs POC proof.
- Data residency and vendor region availability not yet assessed.

Other key product/architecture decisions:
- Is E2EE required for private messages?
- Which AI Studio capabilities are launch scope?
- What age groups are permitted?
- Which countries/currencies are targeted?
- Who operates moderation, complaints, chargebacks and financial reconciliation?
- What wallet operations are actually intended?

## 16. Prioritized recommendations

1. Run equivalent mobile POCs; do not approve a framework on preference alone.
2. Run NestJS/backend POC including security and financial idempotency cases.
3. Decide worker queue based on measured workload and recovery behavior.
4. Complete data inventory, vendor/SDK inventory and DPIA screening.
5. Obtain legal/provider clarification for wallet, payouts, splits and custody.
6. Decide messaging encryption and AI data-access model.
7. Define age policy, moderation staffing, reporting and appeals.
8. Validate regions, backups, restore and observability across Railway, Neon and R2.
9. Map every monetized SKU to storefront billing rules.
10. Have Project Lead reconcile proposals into canonical records and approve the Phase 0 baseline.

## 17. Handoff

- Task ID / workstream: ARCH-001 — Architecture, Security and Compliance.
- Status: YELLOW.
- Delivered: investigation report, framework recommendations, module boundaries, POC criteria, infrastructure gaps, security/privacy analysis, compliance applicability, vendor due diligence, wallet risk assessment and old-FYNX adoption classifications.
- Repository evidence: proposed report on branch `research/architecture-security-compliance-phase0`; PR to be opened for Project Lead review.
- Verification: governing docs and named old-reference documents read. No POC, build, test, penetration test, legal approval, provider approval or recovery exercise performed.
- Known gaps: comparative POCs and all legal/provider/operational approvals remain outstanding.
- Dependencies/contracts changed: none. No canonical master specification, architecture decision register, roadmap or decision log changed.
- Decisions needed: launch country, wallet scope, protected-funds requirement, messaging E2EE, age policy and provider/business approvals.
- Next safe action: Project Lead reviews this report alongside Product/UX findings, reconciles conflicts and assigns the controlled POC batch.



## 18. P0-007 data, privacy, vendor and platform register — 2026-12-07

The detailed screening inventory is maintained in [FYNX_PHASE0_DATA_VENDOR_COMPLIANCE_REGISTER.md](FYNX_PHASE0_DATA_VENDOR_COMPLIANCE_REGISTER.md).

The register was prepared after inspecting the current Phase 0 technical POC source, package manifests, SQL and integration tests. It distinguishes synthetic POC data from product-planned data and unselected vendors. The current POC does not use real user records or live media/payment/AI/notification providers.

The Nigeria screening identifies a material legal-review gate: the NDPC's 2025 GAID names e-commerce and software enabling communication among DPIA circumstances, and Schedule 7 includes the e-commerce sector and public social-media app proprietors in its major-importance framework. The report does not determine FYNX's legal classification. A qualified Nigerian privacy counsel and appropriately accredited/certified DPO must assess the actual entity, roles, scope and filing requirements before any in-scope real-user pilot.

**Current workstream outcome:** ARCH-001 research remains a proposal; P0-007 screening register is delivered as supporting evidence; compliance status remains **YELLOW / APPROVALS AND IMPLEMENTATION OPEN**. No jurisdiction, DPO, DCPMI classification, DPIA, vendor, payment-provider, store or legal approval is claimed.

This report is a specialist proposal and must not be treated as the approved architecture baseline.
