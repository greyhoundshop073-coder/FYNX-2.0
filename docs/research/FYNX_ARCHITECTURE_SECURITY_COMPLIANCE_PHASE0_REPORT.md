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

## 7. POC plan, technical mapping and current evidence

**Status: YELLOW — POC partially implemented; no comparative user-task acceptance or production decision.**

**Ownership boundary:** Product/UX owns the exact user-facing task wording, starting state, steps, expected outcomes, route/back behavior and UX acceptance in `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md` (PUX-P0-04). That file is the sole TASK-01–TASK-12 acceptance baseline for both Expo and Flutter. This Architecture report supplies only the technical mapping, instrumentation, API/platform dependencies and evidence status. It does not create a competing task list or change the shared task outcomes. This also acknowledges the Project Lead's ownership clarification on PR #2.

**Evidence snapshot (2026-12-07):** The current technical POC source commits covered by this report are `a784367039c24f05b85528de0d002101b5927a7a` (outbox hardening) and `da295fc5ce2c0c16ab7ebf752b9fa292d475d7b7` (marketplace multi-currency sort guard); the corresponding POC evidence-log commits are `bdb9372900b6365735bd7d52690e0539a4024f50` and `169853000c963bb428a9fbfa4379f744a10ff463`, on `poc/phase0-technical-validation`. The new outbox and marketplace PostgreSQL regression tests are written but not executed. The latest observed exact-head CI attempts before these source changes, runs #260 and #261, failed before runner allocation with no steps; those runs do not test either commit. Earlier run #241 passed an earlier SHA only and is historical evidence, not a pass for the current source. No current physical-device or production-provider validation is claimed.

### 7.1 Mobile POC — technical mapping to the canonical TASK-01–TASK-12 script

Both experimental clients contain the twelve task IDs and matching high-level titles. This proves harness coverage only. The Expo `App.tsx` and Flutter `main.dart` task labs explicitly use local deterministic state for most actions; they are not yet connected to the same end-to-end API and native capability set.

| Canonical task | Technical component / evidence required | Current technical status |
|---|---|---|
| TASK-01 | Session API, server-side expiry/revocation, client credential lifecycle and private-data clearing | **PARTIAL** — synthetic server session authentication/revocation and private-resource tests exist; task-lab sign-in/expiry controls still simulate local state; refresh/device-session lifecycle and end-to-end client integration remain absent |
| TASK-02 | Native route handling, system Back/gesture, preserved origin state and process restoration | **NOT VERIFIED** — both labs mutate an in-memory route stack; physical Android Back, iOS gesture, native navigation and process restoration are not proven |
| TASK-03 | Authenticated profile read/update, server ownership check, persistence, validation, failure/retry and client state reconciliation | **BLOCKED** — current clients save local bio state; no profile persistence API/service or shared client integration is present |
| TASK-04 | Native camera/gallery, media validation, upload authorization, resumable/retry/cancel lifecycle and private object access | **BLOCKED** — media selection/upload is represented by fixture-state transitions; no integrated native picker, authenticated upload or object-storage lifecycle |
| TASK-05 | Server-authoritative post creation, audience enforcement, idempotent publish and read-back | **BLOCKED** — post composition/publish remains local client state; no social-post API/state machine is present |
| TASK-06 | Persistent messaging API, idempotency, outbox, authenticated realtime delivery, reconnect/catch-up and multi-device deduplication | **PARTIAL** — PostgreSQL-backed message persistence/idempotency and an outbox POC exist; both clients simulate messaging locally and no authenticated WebSocket lifecycle or cross-device reconnect proof exists |
| TASK-07 | Notification job/deduplication, native push receipt, cold/warm OS deep link, authorization and deleted-target handling | **BLOCKED** — route-stack buttons simulate the destination; no notification delivery integration or native URL/intent registration exists |
| TASK-08 | Server-authoritative acting identity, shop membership/role/capability check and client cache invalidation | **PARTIAL** — backend acting-identity authorization API/tests exist; switching identity and owner-only controls in the mobile labs remain simulated |
| TASK-09 | Canonical catalogue detail, variant/price precision, seller authorization and contextual chat using canonical product identity | **PARTIAL** — authenticated marketplace list/detail and seller-membership context checks exist; mobile listing, variant selection and chat context remain local simulations |
| TASK-10 | Concurrent inventory reservation, idempotency, rollback and durable audit, linked to an order workflow | **TECHNICAL TEST ONLY** — the isolated PostgreSQL harness exercises 40 contenders for one unit and verifies one winner; this is not a mobile journey or a complete order state machine |
| TASK-11 | Server revocation across protected HTTP, realtime subscriptions, deep links and local cache | **PARTIAL** — backend private-resource grants/revocation and transactional session checks exist; mobile cache clearing and realtime denial are local UI simulations, not connected-client proof |
| TASK-12 | OS-level font scaling, screen reader, semantic order, keyboard/focus, contrast and compact/expanded device behavior | **NOT VERIFIED** — basic labels/semantics and a manual 200% harness toggle exist in source; OS accessibility and physical-device acceptance have not been run |

The shared task script defines additional conditions such as latency/offline/reconnect, duplicate actions, unauthorized/deleted resources, long Hausa/Igbo/Yorùbá strings and Android/iOS route behavior. These conditions remain part of Product/UX acceptance; the table above identifies only technical implementation and evidence gaps.

**Mobile comparison gate:** do not recommend Expo or Flutter from task-ID coverage, a task-lab screenshot, source inspection, bundle export or a framework build alone. Each candidate must execute the same approved script against equivalent fixtures and API contracts, with per-task PASS/FAIL/BLOCKED/NOT RUN evidence, exact app build, device/OS, platform settings and screenshots. The current mobile state is not a valid comparative pass.

### 7.2 Backend, security and data-integrity POC

The isolated NestJS/PostgreSQL source contains useful, bounded slices:

- **Identity/session:** synthetic session authentication, expiry and revocation; transactional session locking is used by protected operations.
- **Private-resource access:** owner/grantee authorization, revocation and idempotent revocation records, with transactional checks.
- **Acting identity:** shop membership and role/capability checks.
- **Messaging/outbox:** durable one-to-one message persistence, per-sender idempotency, product-context validation and transactional outbox insertion. The dispatcher uses token-bound leases, heartbeats and conditional acknowledgement. Commit `a784367` adds bounded retries (default eight), a dead-letter timestamp, automatic-claim exclusion for dead-lettered events and a fixed `DELIVERY_FAILED` code instead of persisting arbitrary handler exception text. Its PostgreSQL regressions are added but not run.
- **Marketplace:** authenticated listing/detail reads, active-listing filtering, canonical product context checks and decimal-string serialization for PostgreSQL BIGINT prices. Price sorting is now rejected for mixed-currency filtered results because minor units are not comparable across currencies; the NGN/USD regression is added but unrun.
- **Synthetic webhook receipt:** exact-raw-body HMAC-SHA256 validation, strict synthetic event validation, durable event-ID deduplication and conflicting-replay rejection. It stores a receipt/hash; it does **not** settle a payment or create a financial business effect.
- **Inventory contention harness:** an isolated SQL test demonstrates a single reservation winner under concurrent attempts. It is not yet connected to a complete Order module/state machine.
- **Ledger experiment:** SQL integration code checks balanced postings, idempotency and append-only behavior in an isolated schema. A complete application-owned ledger posting/reversal service and end-to-end payment/order integration are not implemented.
- **Queue comparison:** the PostgreSQL and Redis/BullMQ options remain candidates. One benchmark or a source-level implementation is not enough to select a production queue; repeated workload, tail latency, failure/recovery and operational evidence are still required.

The following approved-POC capabilities remain missing or incomplete: profile CRUD; authenticated media upload and object lifecycle; social post/audience persistence; notification creation/delivery/retry; complete order transitions; payment-to-order-to-ledger business effects (mock only); general audit-event coverage; authenticated WebSocket handshake, authorization, reconnect and termination; process-kill and DB/Redis restart recovery; structured correlation/redaction/metrics and operational runbooks; migration compatibility and API evolution checks; full client-to-server journeys for the mobile task script.

**Verification status:** the POC run log records exact commits and known checks. The two latest observed runner-blocked workflow attempts before `a784367` executed zero steps; no test result from those runs applies to either new source commit. The PostgreSQL outbox tests, PostgreSQL marketplace API integration tests, backend typecheck/build, full Jest suite and exact-head CI for `a784367` and `da295fc` remain **NOT RUN / UNVERIFIED**. Historical green results on earlier commits are not carried forward. Static source review is not a substitute for executing PostgreSQL locks, NestJS HTTP flows or multi-worker recovery.

### 7.3 Technical evaluation and pass gates

The weightings below are evaluation proposals only; the Project Owner must approve reference-device policy and thresholds. Do not calculate or publish a framework winner until both candidates complete the same canonical TASK-01–TASK-12 script.

- Reliability/build repeatability: 20%.
- Navigation and task-journey instrumentation: 15%.
- Media capability and failure recovery: 15%.
- Accessibility/responsiveness: 15%.
- Realtime/notification integration: 15%.
- Testing/maintainability: 10%.
- Measured performance: 10%.

Technical measurements should include reproducible clean builds, task outcome rates, P95 usable first-screen rendering, local navigation interaction, crash-free scripted runs, media retry/cancel behavior, reconnect/idempotency, memory and accessibility defects. The previously stated numeric P95 targets are provisional until the reference device, network profile and measurement method are agreed; they are not current achieved results or approved release SLAs.

No weighted score can compensate for a critical authorization, privacy, accessibility or data-integrity failure. Required evidence is the exact commit, pinned toolchain, commands, raw build/test output, device/OS/configuration, performance captures, screenshots and explicit known defects.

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


## 19. TASK-09 BIGINT serialization root-cause correction — 2026-12-07

A later independent source review found that the earlier statement in the POC evidence log that Marketplace BIGINT prices were safely serialized as strings was premature.

- Commit `cf790cbdd7f98e100bd6d7f17fcc82910f350967` changed the TypeScript response mapper from `Number(variant.priceMinor)` to `String(variant.priceMinor)`, but the SQL still placed `variant.price_minor` into a JSONB numeric value. node-postgres parses JSONB numeric values into JavaScript `Number`; converting that already-rounded number to a string cannot restore lost precision.
- The exact regression fixture uses `9007199254740993`. A local Node.js 22.16.0 reproduction confirmed that parsing this JSON number yields `9007199254740992`, while a JSON string preserves the exact digits.
- Corrective source commit: `163093398568120183f5c30a28908ae7c86666ba`. Both the catalogue-search and product-detail SQL projections now cast `variant.price_minor::text` before constructing JSONB.
- Regression coverage commit: `d0046f89891945b533481b78b64d158e8f342087`. The existing TASK-09 PostgreSQL API test now asserts the exact value through both catalogue search and product detail.

**Verification boundary:** the source diff and regression assertions were inspected, and the JavaScript JSON parsing failure mechanism was reproduced locally. The PostgreSQL-backed Marketplace API test, backend build/Jest suite and exact-head CI have **NOT RUN** for these commits. The earlier GitHub Actions runner-initialization blocker remains unresolved. This correction is **IMPLEMENTED / DIFF-REVIEWED / REGRESSION-ASSERTION-ADDED / POSTGRES-EXECUTION-UNVERIFIED**, not a PostgreSQL pass.

This addendum supersedes any earlier statement that the BIGINT serialization path was already verified as safe. Latest source/test commit: `d0046f89891945b533481b78b64d158e8f342087`; subsequent POC evidence-log commit: `a35dc282c8dff5d76273f353ca626c28d329b9cd`. PR #4 remains draft/open/unmerged and is not a production merge candidate. No production code, real customer data, live payment/provider, paid infrastructure or deployment was involved.


## 20. Exact-head POC and CI status recheck — 2026-12-07 16:24 UTC

This dated addendum supersedes any earlier implication that the last observed CI result applies to the latest POC source.

### Repository and pull-request state

- Architecture/Security/Compliance PR #2 remains **OPEN / DRAFT** on `research/architecture-security-compliance-phase0`, head `5866aef6a04454c89b93e5a71c2c343132614b0d`. This report is specialist research for Project Lead review; it is not a production architecture decision.
- Isolated technical POC PR #4 remains **OPEN / DRAFT / UNMERGED** on `poc/phase0-technical-validation`, head `a35dc282c8dff5d76273f353ca626c28d329b9cd`. Its latest source/test commit is `d0046f89891945b533481b78b64d158e8f342087`; the current PR head is a later evidence-log-only commit.
- The current POC branch is 45 commits ahead of the last run-241 tested code SHA `598103148d382afe3f6d2af80e453523fee29382`. Run #241 therefore cannot validate the later session, outbox, webhook, ledger-helper or Marketplace changes.

### Exact-head workflow evidence

- POC push run #265, ID `47845301860`, was associated with the latest source/test SHA `d0046f89891945b533481b78b64d158e8f342087` and completed with overall conclusion **FAILURE**.
- Inspection of all six job records shows the four ordinary jobs (backend, PostgreSQL/Redis, Expo and Flutter) each had `runner_id: 0`, no runner name and an empty step list. The Android and iOS native-build jobs were **SKIPPED** by the configured manual gates.
- Consequently, run #265 executed **zero application build or test steps**. It is a runner/job-initialization failure, not evidence that the application tests passed or failed. Do not attribute it to a specific billing/quota cause without the inaccessible account usage or check annotation evidence.
- The later evidence-only branch head `a35dc282c8dff5d76273f353ca626c28d329b9cd` triggered no additional POC push run, consistent with the documentation/evidence path filter.
- The new outbox PostgreSQL regressions, webhook signature/replay integration tests, ledger-helper tests and Marketplace BIGINT/currency API regressions remain **ADDED / NOT EXECUTED ON A RUNNER / SOURCE UNVERIFIED**. Source inspection and the local JSON-number precision reproduction do not replace PostgreSQL or NestJS execution.

### Current technical disposition

- Session/private-resource authorization, acting-identity/shop membership, durable messaging/outbox, synthetic webhook receipt, ledger invariant helper and Marketplace catalogue checks remain bounded POC slices—not complete product journeys or production services.
- TASK-11 remains **PARTIAL**: backend HTTP authorization/revocation and an explicit protected-subscription authorization check exist, but actual WebSocket handshake/termination, mobile cache eviction, deep-link/cached re-entry and device acceptance are not demonstrated.
- TASK-06 remains **PARTIAL**: persistent HTTP messaging and transactional outbox exist, but a real authenticated WebSocket lifecycle, offline queue and multi-device reconnect/catch-up are not proven.
- TASK-03, TASK-04, TASK-05 and TASK-07 still lack their complete API-backed profile, media-upload, social-publish and notification/deep-link journeys.
- POC-PERF-01 remains **IN_PROGRESS** despite the earlier Flutter widget-test remediation and lockfile verification; physical-device profiling, media transfer/decode traces and device screenshot comparison remain unverified.
- P0-007 remains engineering/compliance screening only. Nigerian counsel and an appropriately qualified DPO must determine actual NDPA/GAID, DCPMI and DPIA applicability; no provider, store, legal or regulator approval is claimed.

### Next safe actions

1. Diagnose the account/repository-level Actions job-initialization failure using the owner-visible Actions usage and check annotations before spending further reruns. Do not add billing or incur charges merely to force a run.
2. Once runner execution is available, run the current exact code SHA through backend and PostgreSQL/Redis checks; inspect actual steps/logs and fix only evidenced failures.
3. Continue the assigned backend security/reliability work only after recording a non-overlapping claim with the Project Lead; preserve Product/UX task ownership and POC-PERF-01 file ownership.
4. Keep PR #2 and PR #4 draft/unmerged, keep Phase 0 active, and do not promote any POC recommendation into a production decision.

**Status remains YELLOW.** This recheck adds current evidence and does not close ARCH-001, P0-005, P0-006, P0-007 or Phase 0.


## 21. Concurrent webhook idempotency coverage — 2026-12-07 16:24 UTC

A focused backend regression batch was added after the preceding exact-head status recheck:

- POC source/test commit: `53345bff1bc60f3ba76a9a5fde118122b3385cad`.
- Added two PostgreSQL-backed HTTP integration cases to `experiments/poc/backend/test/payment-webhook.api.integration.spec.ts`:
  1. Eight concurrent requests with the same event ID and identical signed raw payload must produce one first acceptance, seven idempotent duplicate responses and exactly one durable receipt.
  2. Two concurrent, correctly signed but conflicting payloads with the same event ID must produce one accepted request and one conflict; the persisted receipt must match the winning payload and remain unchanged.
- These tests exercise the database uniqueness/idempotency boundary, not merely sequential duplicate handling. They do not create payment, order or ledger effects.
- The exact code/test push triggered run #266 (`47867430245`). All four standard jobs failed before runner assignment (`runner_id: 0`, no runner name, zero steps); Android/iOS native jobs were skipped. **No test command ran.**
- POC evidence-log commits `19c6acd9132fe4774ed2ae495060f1673fa772e0` and `e41ed333c8dc199df400d17eb7429180697cc553` record the implementation and run #266 limitation. Latest POC branch head at this update: `e41ed333c8dc199df400d17eb7429180697cc553`.
- Classification: **REGRESSION TESTS ADDED / EXACT-HEAD CI BLOCKED BEFORE STEPS / TESTS NOT RUN**. No PostgreSQL or backend build pass is claimed.

This batch does not change the payment API contract or enable a real provider. The webhook remains a synthetic receipt/idempotency demonstration only. PR #4 remains draft/open/unmerged under DEC-025.


## 22. P0-005 independent backend integrity audit — 2026-12-07 16:44 UTC

This append-only review checks the current isolated POC source after the concurrent webhook regression batch. It does not change the approved TASK-01–TASK-12 user-facing contract or claim that any test has executed.

### Source baseline and verification boundary

- POC PR #4 branch: `poc/phase0-technical-validation`.
- Current PR #4 head: `8517ac149d65bf0a9c4ea61f51da33b0f0ab0168`.
- Comparing the prior webhook code/test commit `53345bff1bc60f3ba76a9a5fde118122b3385cad` with this head shows three commits changing only `experiments/poc/evidence/POC_RUN_LOG.md`. The latest executable source/test baseline therefore remains `53345bff1bc60f3ba76a9a5fde118122b3385cad`.
- The current head's evidence-only commits are intentionally excluded by the POC workflow path filters; no workflow run is expected for the evidence-only head. The preceding code/test run #266 is the relevant run for the webhook regression batch.
- Run #266 failed before any ordinary job received a runner or executed a step. It is neither a test pass nor an application-test failure. No backend/Jest/PostgreSQL command has been run for the latest source baseline in this review.
- Source references inspected at the current POC branch head include:
  - `messaging.controller.ts` blob `075cf964cb50728465ec4cb47fe3c1e23ea661d8`
  - `messaging.service.ts` blob `f1fe827d36d36c2b7ac034b5d4a7bcee2dad25e7`
  - `acting-identity.controller.ts` blob `6390db46ce7f3466258ed3d76c69fd9676240bec`
  - `acting-identity.service.ts` blob `b9c5383a77f805b038ebc1c991be1cca6c2a098f`
  - `postgres-ledger-integration.mjs` blob `a9f095e5d106f61cdf4eb251389e06f202f049f1`
  - `payment-webhook.service.ts` blob `80c3457f629eaae2d266478b39af6f3ffdff2745`
  - `payment-webhook.api.integration.spec.ts` blob `f1c37e048581bf8d194b4a6d39cd89ad53bdf38c`
  - `session.persistence.integration.spec.ts` blob `0b9a5e203886401b71df08353ae1a7101e7de194`
  - `private-resource-access.service.ts` blob `1f3a0b70c991868ef80824fe18162341545ca541`
  - `outbox-dispatcher.service.ts` blob `0b2cd079665515134f933cf447db079df4e65919`

### Findings requiring correction or explicit acceptance

1. **Message idempotency canonicalization — RED / source defect.** The controller rejects an empty-after-trim key but passes the original string. The service inserts and looks up that unnormalized value. Thus `message-001` and ` message-001 ` can occupy distinct database idempotency keys for the same logical request. Normalize once at the service boundary, validate the normalized value and length there, and use it for both insert and replay lookup. Add an HTTP/PostgreSQL regression proving whitespace-equivalent requests create exactly one message and one outbox event.

2. **Ledger application arithmetic — RED / source defect in the POC helper.** Each `amountMinor` is checked with `Number.isSafeInteger`, but debit and credit totals are reduced using JavaScript `Number`. Multiple individually safe entries can produce an aggregate above `Number.MAX_SAFE_INTEGER`, where equality can be rounded. Aggregate using `BigInt` (or reject any aggregate that cannot be represented exactly) and add a regression whose individual entries are safe but whose total exceeds the safe-integer boundary. PostgreSQL's `numeric` aggregate is exact; that does not repair the JavaScript pre-validation path.

3. **Ledger database currency invariant — RED / direct-SQL gap.** The deferred database trigger checks positive, equal debit and credit totals, but does not assert that every entry currency equals the journal header currency. The application helper currently checks one currency before posting; direct SQL can bypass that helper. Enforce the currency relationship in the database trigger/constraint and test a balanced direct-SQL journal whose entries or header use different currencies. Do not treat an application-only check as the ledger invariant.

4. **Ledger idempotency canonicalization — RED / source defect in the POC helper.** The helper checks that the supplied key is non-empty after trimming but persists and queries the original key. Whitespace-equivalent retries can therefore bypass duplicate protection. Normalize once, enforce the normalized length, and use the canonical key for insert and lookup; add a whitespace-equivalent replay regression.

5. **Personal acting-identity selection session boundary — YELLOW / consistency race.** The personal-selection controller path calls standalone `SessionService.authenticate`, then returns the selected identity, whereas the other acting-identity reads use transaction-scoped session authentication. The selection currently has no persistent mutation, so this is not described as a demonstrated data-write bypass; however, a session revocation can race between standalone authentication and the response. Use the transaction-scoped authorization pattern or explicitly document why this read-only response is allowed to complete after revocation, with a concurrency test.

6. **Session persistence test isolation — RED / repeatability defect.** The integration suite restores the dedicated USER-C fixture before its concurrent-revocation test, but the USER-A fixture used by the first test is not reset by a suite-level `beforeEach`. A previous run can leave USER-A revoked and make the first test depend on database history/test order. Reset only the dedicated synthetic USER-A fixture before the test (or each test that depends on it), and verify repeatability against a reused isolated database.

7. **Webhook concurrency regression — STATIC REVIEWED / EXECUTION BLOCKED.** The current test file contains concurrent identical-event and conflicting-payload/same-event-ID cases. The workflow explicitly invokes that test file in the PostgreSQL/Redis job. The receipt table's unique event ID and insert-conflict/read-winner path are consistent with the intended one-winner receipt invariant on static inspection. Run #266 did not execute the test; no runtime result is claimed. This synthetic endpoint stores a receipt only; it does not call a payment provider, settle an order, or post a ledger journal.

8. **Private-resource realtime boundary — PARTIAL, NOT A WEBSOCKET IMPLEMENTATION.** The protected-subscription method performs an authorization check and explicitly labels its transport as `authorization-check-only`. There is no demonstrated authenticated WebSocket connection registry, active subscription teardown on resource/session revocation, or reconnect authorization lifecycle in this service. TASK-11 remains partial until a real POC transport and revocation/termination tests exist. Mobile cache eviction and deep-link UX remain outside this backend ownership.

9. **Outbox external delivery boundary — PARTIAL, AT-LEAST-ONCE.** The dispatcher has lease-based claiming, heartbeat, bounded retry/dead-letter behavior and a durable synthetic inbox sink. Its own contract correctly requires handlers to be idempotent by event key. It does not demonstrate a real push/WebSocket provider or external notification side effect. A crash after an external effect but before acknowledgement remains the reason at-least-once consumers need durable deduplication. Do not label this exactly-once delivery.

### Integration and next controlled batch

- PR #4 is still draft/open/unmerged and currently reports `mergeable: false` / dirty. A fresh comparison of PR #4 head `8517ac149d65bf0a9c4ea61f51da33b0f0ab0168` against `main` (`06399cd16cdbcec25925ecf36e278702ca087925`) reports **208 commits ahead and 17 behind**. The branch also contains files owned by other workstreams. No unilateral rebase, conflict resolution, merge or edit to another workstream's files is authorized by this review.
- The defects above should be grouped into one backend data-integrity regression batch after the Project Lead records the non-overlapping claim and integration path. Keep the changes in the existing owned POC backend paths; do not create a second competing implementation or branch.
- Before any code push, execute typecheck, focused Jest tests, PostgreSQL messaging/ledger/session integration tests and the full exact-head workflow. If GitHub Actions still fails before runner allocation, record the exact check annotations/owner-visible Actions diagnosis and do not call the source GREEN.
- No code was changed by this static audit. Status: **P0-005 IN PROGRESS / YELLOW; the named source defects remain open, and runtime verification is blocked.** ARCH-001 and P0-007 remain open; no production architecture, legal, provider or regulatory approval is implied.


### Evidence correction — current branch comparison and governance check retry — 2026-12-07 16:51 UTC

- The previous Section 22 comparison figure for PR #4 was stale by one commit. Current exact comparison: PR #4 head `8517ac149d65bf0a9c4ea61f51da33b0f0ab0168` against `main` `06399cd16cdbcec25925ecf36e278702ca087925`: **208 ahead / 17 behind**, status `diverged`.
- The Architecture/Security research branch containing this report is also divergent from `main`: head `09f46ee20da0434e70619581b5ec3cf349602492`, **13 ahead / 19 behind**. GitHub currently reports PR #2 mergeable, but this divergence is an integration consideration and is not to be confused with PR #4's state.
- PR #2 governance workflow run #154 (`47870636950`) failed in job `Validate product and phase governance` (`146808813885`). The available job record contained no steps and no log URL; the job-log download returned `BlobNotFound`. A single targeted retry was requested. The retry also completed as failure; its job record (`146812486005`) again contained no steps or log URL, and logs remain unavailable.
- Therefore the governance check is **RED / DIAGNOSIS BLOCKED**, not a confirmed document-validation failure. There is no step output, validator message or annotation text available to identify a source-level cause. No claim is made that the report itself passed validation or that runner initialization is conclusively the cause.
- No additional repeated reruns will be issued without actionable diagnostics. The workflow owner/repository administrator needs to inspect the failed check's annotations and Actions runner/permission configuration. This specialist cannot repair an unavailable runner or hidden check annotation by changing report prose.
