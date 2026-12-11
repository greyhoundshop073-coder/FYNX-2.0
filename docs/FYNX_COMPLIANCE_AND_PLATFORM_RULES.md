# FYNX 2.0 — Compliance, Store Policies and External Platform Rules Register

**Version:** 0.2  
**Created:** 2026-12-06  
**Updated:** 2026-12-11 — compliance decision questions now use CDEC- identifiers, distinct from CMP Feature Register IDs.  
**Status:** Governing design register; legal/provider review required before launch  
**Owner:** FYNX product and engineering leadership

## 1. Purpose and rule of operation

FYNX must be designed to comply with applicable laws, app-store rules, payment-provider contracts, platform/API terms, security standards, intellectual-property requirements and third-party SDK obligations from the start. Compliance is a product and architecture requirement, not a final submission checklist.

This register is a living control document. The team must:
- identify the rules that apply to every feature before implementation;
- translate applicable requirements into user journeys, data models, API authorization, UI disclosures, moderation operations, tests and release gates;
- record the source, jurisdiction/storefront, effective or checked date, applicability, owner, evidence and next review date;
- re-check policies before each major release and when a provider, SDK, country, payment flow, AI model or product capability changes;
- preserve evidence of consent, moderation actions, payment events, user requests, policy acceptance and compliance decisions;
- stop or disable a capability if its required legal basis, provider approval, entitlement or operational control is absent.

This document is engineering/product guidance, not legal advice. Qualified counsel and the relevant provider/platform must confirm legal interpretations, licensing, contractual eligibility and launch approvals. A public policy page or a provider's general licence does not establish that FYNX itself is approved.

## 2. Compliance status vocabulary

- **DESIGN NOW:** architecture and UX must support this from the beginning.
- **VERIFY BEFORE BUILD:** the relevant product/provider/jurisdiction choice must be established before implementation.
- **GATE BEFORE RELEASE:** capability stays disabled until evidence/approval is recorded.
- **ONGOING:** must be monitored and revalidated after launch.
- **NOT APPLICABLE / NOT SELECTED:** retain in the register; do not implement or claim compliance until scope changes.

## 3. Cross-product baseline controls

### 3.1 Governance and accountability
- Maintain a feature-to-obligation map linking each FYNX feature ID to applicable laws, store rules, provider terms, data categories, controls, test evidence and owner.
- Maintain an authoritative inventory of all vendors, processors, SDKs, AI providers, payment providers, analytics, crash reporting, push, media, maps, identity and communications services.
- Before vendor adoption, review terms, data processing terms, sub-processors, data locations, security documentation, breach notice, retention/deletion, export, audit rights, service continuity, pricing and termination/portability.
- Maintain a data inventory and data-flow map: collection point, purpose, legal basis, storage location, access roles, processors, transfers, retention, deletion and backup expiry.
- Maintain a policy register with version, source URL, jurisdiction, checked date, owner, impact assessment and next review.
- Appoint appropriate privacy, security, safety, payments, consumer-support and incident-response owners before launch; determine whether a DPO or other statutory role is required.
- Do not claim a certification, licence, audit, approval or verified status until issued and current.

### 3.2 User-facing legal and policy documents
Prepare and keep consistent:
- Terms of Service / User Agreement.
- Privacy Policy and in-product privacy notices.
- Community Standards / Acceptable Use Policy.
- Marketplace Buyer Terms and Seller Terms.
- Prohibited and restricted products policy.
- Payments, Wallet and refunds policy, only for enabled services.
- Returns, cancellation, delivery/pickup and dispute policy.
- AI Terms / AI transparency and user controls.
- Advertising and sponsored-content policy.
- Copyright / intellectual-property complaint and counter-notice process.
- Child safety / age policy and escalation procedure.
- Cookie/website tracking notice where applicable.
- Support, complaints, appeals and law-enforcement request procedures.

Documents must match actual app behavior, store declarations, provider contracts and data flows. Provide accessible links in-app and on the public website. Version policies, record acceptance where required, and give notice/choice where changes require it. Do not use blanket consent to disguise unrelated purposes.

### 3.3 Security and privacy by design
- Least privilege, server-side authorization on every object/action, secure sessions, MFA for staff/admin and sensitive seller/payment operations.
- TLS in transit, encryption at rest, managed secrets, key rotation, backups, tested recovery and environment separation.
- No provider secret keys, database credentials or privileged admin credentials in mobile binaries or public repositories.
- Data minimization, purpose limitation, retention schedules, deletion workflows and privacy-safe telemetry.
- Threat model high-risk domains: account takeover, messaging abuse, media exposure, seller fraud, payment fraud, wallet manipulation, AI tool abuse, staff misuse and supply-chain compromise.
- Secure development lifecycle: code review, dependency/SBOM tracking, vulnerability scanning, static/dynamic testing, penetration testing, incident response and patch SLAs.
- Use OWASP MASVS/MASWE for mobile, OWASP ASVS for backend/web and OWASP API Security Top 10 as engineering baselines; map controls to risk and test evidence. These are security baselines, not a claim of certification.
- No logging of passwords, authentication tokens, payment credentials, private message bodies or unnecessary sensitive data. Restrict and audit support/admin access.

### 3.4 Accessibility and truthful product behavior
- Target WCAG 2.2 AA for applicable web surfaces and equivalent platform accessibility practices for native apps: semantics, screen readers, contrast, text scaling, keyboard/focus, captions and reduced motion.
- Never fabricate reviews, users, sales, balances, verification badges, delivery status, AI sources, statistics or transaction success.
- Clearly label sponsored placements, AI-generated/edited content where required or material, and seller-provided versus platform-verified information.
- Design complaints, support and appeals as real operational workflows, not decorative links.

## 4. Apple App Store requirements

**Primary source:** https://developer.apple.com/app-store/review/guidelines/  
**Status:** DESIGN NOW; GATE BEFORE iOS SUBMISSION; ONGOING

### 4.1 User-generated content and social safety
FYNX has feeds, stories, groups, profiles, chat and AI-created content. Design for:
- filtering and prevention of objectionable content before/after publication;
- in-app reporting for content, profiles, groups, messages and listings where relevant;
- ability to block abusive users and enforce that block across relevant surfaces;
- timely moderation response, escalation, appeals and published contact/support details;
- clear community rules, moderation audit trails and repeat-offender enforcement;
- age rating and age controls appropriate to actual content and features.
Anonymous/random chat, bullying, exploitation and prohibited content create significant review risk. Do not launch a social surface without moderation staffing, reporting and enforcement operations.

### 4.2 Payments and purchase classification
Do not route every purchase through one payment provider. Classify each SKU/transaction:
- **Physical goods or services consumed outside the app:** external payment methods are generally expected/allowed under Apple's rules.
- **Digital features, premium app functionality, subscriptions, digital content or boosts consumed in the app:** generally require Apple In-App Purchase unless a specific exception, entitlement or storefront-specific rule applies.
- **Real-time one-to-one person-to-person services:** specific exceptions may apply; verify exact use case.
- **Advertising purchases/boosts shown in the same app:** treat as digital in-app purchase unless a current applicable exception is confirmed.
- **Multiplatform access:** review the exact rule and storefront; do not assume external purchase links are universally permitted.
Storefront-specific programs and entitlements can change. No external-payment link, CTA, webview or sign-up flow may be added based on a general internet example; verify current rules for each storefront and obtain any required entitlement.

### 4.3 Privacy, account and SDK requirements
- Privacy policy linked in App Store Connect and accessible in-app; disclose data collection, use, sharing, retention, deletion and consent withdrawal.
- Provide in-app account deletion when users can create accounts, subject to Apple's current exceptions and rules.
- Request permission at the point it is needed; do not request unrelated access. Offer alternatives where possible.
- Maintain accurate App Privacy disclosures for the app and third-party SDKs.
- Inventory SDK data collection and privacy practices. Include required privacy manifests and signatures for covered SDKs; declare approved reasons for required-reason APIs; never use fingerprinting.
- Ensure app tracking and advertising behavior follows current consent and transparency requirements.
- Provide a working review account or complete demo mode, live review backend, reviewer instructions and accessible test paths.
- Submit a complete, stable app with working URLs, accurate metadata, screenshots, support contact and no placeholders.

### 4.4 Other Apple controls
- Accurate age rating and content descriptors.
- Clear subscription price, period, renewal, cancellation and value disclosures.
- No manipulated ratings/reviews, fake functionality or misleading metadata.
- Respect intellectual property and third-party rights.
- Keep app functional and maintained after release; respond to review feedback and policy changes.

## 5. Google Play requirements

**Primary sources:**  
https://support.google.com/googleplay/android-developer/answer/9858738  
https://support.google.com/googleplay/android-developer/answer/10144311  
https://support.google.com/googleplay/android-developer/answer/18265346  
**Status:** DESIGN NOW; GATE BEFORE ANDROID SUBMISSION; ONGOING

### 5.1 Billing classification
- Play-distributed apps charging for in-app digital features, services, subscriptions or digital goods generally must use Google Play Billing unless a specific policy exception/program applies.
- Physical goods and physical services consumed outside the app generally must use an external payment method, not Play Billing.
- Peer-to-peer payments, auctions and certain bill/remittance cases have specific treatment.
- Do not lead users to an alternative payment method through buttons, links, webviews, messages, ads or sign-up flows unless the applicable policy/program permits it for that user, country and storefront.
- Alternative billing or external offer programs are enrollment- and region-dependent. Verify eligibility and required APIs/disclosures before use.
- Clearly disclose pricing, subscription terms, renewals and cancellation. Maintain consistency between UI, billing sheet and store listing.

### 5.2 User-generated content and safety
- Terms and community rules must define prohibited content and behavior.
- Users must accept applicable terms before uploading user-generated content.
- Implement ongoing moderation, in-app reporting and blocking where required by the UGC policy and product type.
- Provide safeguards for social, chat, groups, seller listings, comments, reviews and AI-generated content.
- Review child safety, age rating, sexual content, violence, harassment and illegal goods requirements before enabling each content category.

### 5.3 Privacy, data safety and account deletion
- Publish a comprehensive, publicly accessible, non-geofenced privacy policy URL and link it in Play Console and in the app.
- Complete and maintain an accurate Data safety form covering app and SDK collection, use and sharing.
- Keep Data safety, privacy policy, permission prompts, SDK behavior and actual network traffic consistent.
- If users can create accounts, provide an easy in-app deletion path and a public web deletion-request path entered in Play Console.
- Delete associated user data when an account is deleted, subject to clearly disclosed legal retention exceptions; temporary deactivation/freezing is not deletion.
- Disclose sensitive permissions and request only the minimum required for a core feature.
- Review target API, foreground service, background location, photo/video access, notification permission, exact alarm, accessibility and other declarations against current policy before adding them.

### 5.4 Release quality and listing
- Complete app, accurate title/description/screenshots, functioning support/privacy links and correct content rating.
- App access instructions and reviewer credentials for gated features.
- No broken functionality, deceptive behavior, fake engagement, unauthorized installation/update flows or policy circumvention.
- Complete any applicable financial features declarations, ads declarations, target audience and families requirements.

## 6. Payment providers: Paystack and alternatives

**Primary Paystack sources:**  
https://paystack.com/terms  
https://support.paystack.com/en/articles/11633026  
https://support.paystack.com/en/articles/2127106  
**Status:** DESIGN NOW; VERIFY PROVIDER AND BUSINESS APPROVAL BEFORE INTEGRATION; GATE LIVE MONEY MOVEMENT; ONGOING

### 6.1 Provider onboarding and permitted activity
- Confirm FYNX's legal entity, business model, website/app, product categories, countries, transaction flows, expected volumes and settlement requirements with the provider.
- Obtain written confirmation that the platform/marketplace model, split payments, seller payouts, refunds, wallet-like balances, escrow/protected funds and any stored-value features are permitted under the provider agreement.
- Review prohibited/restricted business categories, card-network rules, sanctions, fraud/chargeback thresholds and reserve/settlement terms.
- Do not assume a payment processor licence means FYNX can itself issue e-money, hold customer funds, operate escrow or provide regulated financial services.
- Use separate provider accounts or connected-account structures only where provider-approved and legally appropriate.
- Build provider abstraction so provider changes do not require rewriting order or ledger logic.

### 6.2 Credentials, APIs and webhooks
- Secret keys only on server-side secret storage; publishable keys only where documented.
- Use restricted API keys with the minimum permissions needed; separate test/live keys and rotate immediately after exposure.
- Never accept a client callback or redirect as proof of payment.
- Verify webhook signatures using the provider's current documented method, validate event identity, reference, amount, currency, account, order ownership and expected state.
- Make all payment, refund and transfer operations idempotent; persist event IDs and safely handle duplicate, delayed and out-of-order webhooks.
- Reconcile provider settlement reports against internal ledger and bank settlement. Alert on mismatch.
- Do not log card data, CVV, OTP, full credentials or sensitive provider payloads.

### 6.3 Marketplace and Wallet money safety
- Distinguish customer payment, seller proceeds, platform fee, provider fee, refund, chargeback, reserve, payout and taxes.
- Server calculates totals; preserve immutable price/fee/policy snapshots at transaction time.
- Separate order, payment, custody/protected funds, inventory, fulfillment, dispute/refund and payout state machines.
- Never pay a seller while a relevant dispute/refund is active; prevent duplicate charges/refunds/payouts and race conditions.
- Do not call a balance a wallet or display withdrawable funds unless the underlying legal/provider arrangement supports that representation.
- Do not launch escrow/protected custody or real-money Wallet functions without legal review and written provider approval for the relevant jurisdiction.
- Implement refund windows, fees, partial refunds, failed refunds, chargebacks and disputes based on the selected provider's current terms. Provider transaction fees may not be refundable; disclose the actual policy.
- Keep test mode visibly separate from production. Never show a fake successful payment in production.

## 7. Nigeria legal and regulatory workstream

Nigeria is a potential launch market, not yet an approved first market. The following applies if FYNX is established in, operates in, or processes personal data of people in Nigeria. Counsel must confirm the precise applicability and obligations.

### 7.1 Nigeria Data Protection Act 2023 and NDPC
**Sources:**  
https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf  
https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf  
**Status:** DESIGN NOW; VERIFY REGISTRATION/DPO/DPIA OBLIGATIONS BEFORE PILOT; ONGOING

- Map personal data, purposes, legal bases, recipients/processors, transfers, retention and data-subject rights.
- Provide transparent notices, lawful processing, data minimization, security, accuracy and accountability.
- Support access, correction, deletion, objection/withdrawal and other applicable data-subject rights with identity verification and response tracking.
- Determine whether FYNX is a data controller/processor of major importance and whether NDPC registration, a DPO or other filings are required.
- Assess cross-border transfers and processor/sub-processor safeguards before selecting hosting, analytics, AI and support vendors.
- Conduct and document Data Protection Impact Assessments where required. The 2025 GAID identifies high-risk cases including profiling, systematic monitoring, sensitive/vulnerable data, innovative high-risk processing, communications software, digital financial services and e-commerce. Obtain qualified DPO/legal review for applicability and filing.
- Establish breach detection, assessment, notification and regulator/data-subject escalation procedures within applicable statutory timelines.
- Define child consent/age assurance and guardian controls as required by the Act and applicable guidance.
- Do not assume hosting data in Nigeria alone makes all processing compliant; assess every vendor and transfer.

### 7.2 Financial services and CBN
**Sources:**  
https://www.cbn.gov.ng/PaymentsSystem/PSPs.html  
https://www.cbn.gov.ng/Out/2021/CCD/Framework%20and%20Guidelines%20on%20Mobile%20Money%20Services%20in%20Nigeria%20-%20July%202021.pdf  
**Status:** VERIFY BEFORE DESIGNING LIVE WALLET; GATE BEFORE MONEY MOVEMENT

- Determine whether each proposed function is merely payment acceptance through a licensed provider or constitutes payment service, money transfer, stored value, mobile money, remittance, lending, deposit-taking or another regulated activity.
- Obtain specialist Nigerian financial regulatory advice and confirm the licensed provider's exact permitted role and contractual model.
- Verify provider licence/category and current status directly against CBN records; a provider appearing on a list does not license FYNX.
- Keep funds in appropriately regulated/provider-controlled structures. No commingling or informal customer-funds custody.
- Confirm KYC/AML/CFT, sanctions screening, transaction monitoring, limits, suspicious activity escalation, recordkeeping and consumer disclosures with the regulated partner and counsel.
- Do not offer lending, interest, investment, remittance, crypto or stored-value products by implication; each requires separate review and potentially approvals.

### 7.3 Consumer protection and e-commerce
**Source:** https://fccpc.gov.ng/consumers/complaint-handling/  
**Status:** DESIGN NOW; VERIFY OBLIGATIONS FOR EACH MARKET; ONGOING

- Show seller identity and status honestly; distinguish platform, seller and payment-provider responsibilities.
- Disclose total price, fees, delivery/pickup terms, availability, condition, return/refund terms and material limitations before purchase.
- Provide order confirmation, receipt, accessible transaction history, complaint channel and case reference.
- Make cancellation, returns, refunds, delivery failure, counterfeit/unsafe goods and seller non-performance operationally resolvable.
- Preserve relevant order, communication and evidence records lawfully; do not expose private data unnecessarily.
- Establish seller onboarding, listing review, complaint escalation, response deadlines and repeat-offender controls.
- Determine applicable taxes, invoicing, withholding, marketplace reporting and seller obligations with local tax counsel/accountants.

### 7.4 Additional Nigeria checks
Before launch, legal review must cover company registration/corporate disclosures, tax/VAT and marketplace obligations, consumer rights, intellectual property/copyright, advertising, telecommunications/SMS/marketing consent, cybercrime obligations, child protection, employment/contractor obligations and any sector-specific restrictions. Confirm which regulator has jurisdiction over each planned capability. Do not infer a licence from a technology partnership.

## 8. International privacy and consumer-law readiness

Do not assume one Nigerian privacy notice covers global users. Before opening a country/storefront:
- assess GDPR/UK GDPR and local privacy laws, territorial scope, lawful bases, rights, DPO/representative obligations, DPIAs, breach notification and international transfer mechanisms;
- assess EU Digital Services Act and other online intermediary/marketplace duties where applicable, including illegal-content notices, trader traceability, transparency, complaint handling and advertising disclosures;
- assess consumer distance-selling, cancellation, warranty, product safety, digital services, tax, VAT/GST and marketplace seller reporting rules;
- assess sanctions, export controls, restricted products, local payment licensing and data localization;
- implement country-level feature flags and product restrictions where lawful availability differs.
No country should be enabled merely because the app can technically be downloaded there.

## 9. Marketplace product and content rules

**Status:** DESIGN NOW; GATE LISTING CATEGORIES BEFORE LAUNCH; ONGOING

- Create and maintain a prohibited/restricted product taxonomy by country, provider, card network, app store and advertising platform.
- Prevent listings for illegal, counterfeit, stolen, recalled, unsafe or otherwise prohibited goods and services.
- Apply category-specific seller verification, product documentation, age gates, warnings and manual review where needed.
- Build report-listing, remove/unlist, appeal, evidence retention and repeat-violator workflows.
- Keep product facts, price, stock, seller identity and transaction state authoritative; no stale cached listing may allow a prohibited purchase.
- Distinguish platform verification from third-party claims and seller self-attestation.
- Publish buyer/seller responsibilities and dispute procedures.
- Ensure sponsored listings and ranking are clearly identified and do not disguise ads as organic results.
- Keep seller and buyer reviews authentic, tied to eligible transactions where claimed as verified, and protected against manipulation.

## 10. Messaging, notifications and communications platforms

- Obtain appropriate consent for promotional email, SMS, push and messaging; distinguish transactional/security messages from marketing.
- Provide unsubscribe/opt-out and preference controls where required; maintain suppression lists and honor them.
- Prevent spam, bulk unsolicited messages, harassment, impersonation and abusive automation with rate limits, reporting, blocking and enforcement.
- For any WhatsApp Business integration, follow current WhatsApp Business Messaging Policy, Commerce Policy, opt-in/template/window requirements, quality controls and restricted-category rules. Do not scrape or automate consumer WhatsApp accounts.
- Keep FYNX messaging data separate from external messaging provider data; disclose sharing and retention.
- Ensure notification previews respect lock-screen privacy and user preferences.

Official policy references:
- https://whatsappbusiness.com/policy/
- https://business.whatsapp.com/policy

## 11. Google APIs, OAuth and connected accounts

**Source:** https://developers.google.com/terms/api-services-user-data-policy  
**Status:** DESIGN NOW IF GOOGLE LOGIN/APIS ARE SELECTED; VERIFY EACH SCOPE

- Request only OAuth scopes needed for a clearly described feature; prefer least privilege and incremental authorization.
- Complete OAuth verification and security assessment where required for sensitive/restricted scopes.
- Use Google user data only for permitted, prominent user-facing features and under the Limited Use requirements.
- Do not sell, transfer, use for advertising or allow human access to Google user data except as specifically permitted.
- Provide clear in-context disclosure and obtain consent before any permitted transfer or human access.
- Secure tokens, encrypt at rest, restrict access and revoke/delete tokens and associated data when access is withdrawn or the account is deleted.
- Do not treat Google sign-in as permission to access Gmail, Drive, Contacts or other data scopes.

## 12. AI provider and AI-generated content obligations

**Primary references (re-check selected provider terms):**
- https://openai.com/policies/usage-policies/
- https://platform.openai.com/policies/terms-of-use/
- Selected model/provider's API terms, safety policies, data processing terms and regional availability.
**Status:** DESIGN NOW; VERIFY BEFORE EACH PROVIDER INTEGRATION; ONGOING

- Review provider terms for permitted use, prohibited categories, age restrictions, data retention, training use, abuse monitoring, regional processing, output rights, indemnities, rate limits, pricing, service discontinuation and suspension.
- Use authenticated server-side AI gateway; never expose provider keys in clients.
- Disclose AI interactions and provider processing where required; provide user controls for history, attachments, deletion and data use.
- Do not send private messages, contacts, sensitive media or private profile data to an AI provider unless the user-facing feature has a lawful basis, clear notice and required authorization.
- Use the central capability registry and scoped retrieval. Every AI tool must enforce current user permissions and object-level access.
- AI may prepare content/actions; publishing, sending, listing, changing settings or initiating consequential operations requires explicit confirmation and fresh server authorization.
- Do not use AI alone for consequential legal/financial/eligibility decisions where prohibited or where meaningful human review is required.
- Ground product, seller, order and analytics answers in authorized current records; disclose uncertainty; never invent evidence or transactions.
- Implement content safety/moderation for prompts and outputs, abuse monitoring, rate limits, red-team tests, incident escalation and safe fallback.
- Label synthetic or materially altered media where required by law/platform policy and prevent impersonation, non-consensual intimate imagery, fraud and deceptive media.
- Do not represent FYNX AI as a licensed professional or substitute for regulated advice.
- Ensure AI-generated content complies with intellectual property, privacy, publicity/personality, defamation and platform rules.
- Review model/provider changes as security-sensitive dependencies; test prompts, tools, data leakage, refusal behavior, latency, costs and failure modes.

## 13. Intellectual property, copyright and content licensing

**Status:** DESIGN NOW; GATE MEDIA FEATURES BEFORE RELEASE; ONGOING

- Require users/sellers to confirm they have rights or authorization to upload and distribute content.
- Publish copyright/IP complaint and counter-notice procedures appropriate to launch jurisdictions.
- Respond to valid notices, preserve required records and apply repeat-infringer policy where applicable.
- Obtain licences for music, sound recordings, stock images, fonts, templates, effects, fonts, maps, video, stickers and other third-party assets; a consumer subscription or in-app access does not automatically grant commercial redistribution rights.
- Track licences, territory, term, attribution, usage limits and takedown obligations in an asset register.
- Do not launch a music library or commercial audio reuse feature until rights are confirmed.
- Review AI output terms and do not promise exclusive ownership or non-infringement unless legally supportable.
- Protect FYNX trademarks, app name, logos and original UI assets; do not copy competitor branding or protected content.

## 14. Advertising, promotions and monetization

**Status:** DESIGN NOW; GATE ADVERTISING BEFORE SALE

- Label paid/sponsored content clearly and distinguish it from organic ranking.
- Maintain advertiser identity, creative review, targeting criteria, budget, billing, delivery records, complaints and audit trail.
- Do not target ads using sensitive personal data or inferred sensitive traits without a lawful basis and platform permission.
- Apply country-specific rules for financial, health, alcohol, gambling, political, employment and other regulated advertising.
- Disclose influencer/affiliate relationships and material commercial connections.
- Do not sell boosts or digital promotion in iOS/Android until correct store billing classification and storefront rules are implemented.
- Provide ad controls, reporting and age-appropriate restrictions.

## 15. Children, age assurance and vulnerable users

**Status:** VERIFY PRODUCT AGE POSITION BEFORE SOCIAL RELEASE; DESIGN SAFEGUARDS NOW

- Decide whether FYNX is 13+, 16+, 18+ or another defensible audience only after legal and store review; do not casually label the product “all ages.”
- Set age ratings and actual access controls consistent with app content and local law.
- If minors may use FYNX, assess parental consent, age assurance, default privacy, contactability, location, targeted advertising, direct messaging, live features, AI and marketplace risks.
- Do not collect date of birth or identity documents without a clear purpose and retention plan.
- Provide reporting/escalation for grooming, exploitation, child sexual abuse material and threats; restrict staff access and follow legal reporting obligations.
- Do not use minors' data for targeted advertising or AI training absent a valid legal basis and required protections.
- Obtain specialist child-safety counsel before enabling minors' accounts, open messaging, public profiles, location sharing or creator monetization.

## 16. Third-party service and infrastructure review

Before adopting any provider (Railway, Neon, Cloudflare R2, Firebase/FCM, APNs, analytics, email/SMS, search, CDN, moderation, maps, identity, AI or payment):
- check terms, acceptable-use and restricted-use policies;
- check data processing agreement, sub-processors, data location and transfer terms;
- check security certifications/reports, encryption, access controls and breach notification;
- check deletion, backup retention, export, portability, lock-in and termination behavior;
- check service limits, pricing, rate limits, SLA and outage response;
- check SDK permissions, data collection, privacy manifests, signatures and mobile store declarations;
- pin and scan dependency versions, maintain SBOM and remove abandoned/high-risk packages;
- record approval, configuration, owner, expiry/review date and exit plan.
A vendor being widely used does not mean it is automatically suitable for FYNX's data or regulated workflows.

## 17. Required technical controls to add to the architecture

1. **Consent and policy service:** versioned notices/terms, consent purposes, timestamp, locale, source, withdrawal and audit history.
2. **Data inventory and deletion orchestration:** account deletion, export, retention exceptions, processor deletion requests, backup expiry and legal hold.
3. **Age/region capability policy:** configurable country, age and feature eligibility with server enforcement.
4. **UGC moderation service:** pre/post moderation, report intake, queues, enforcement, appeal, repeat-abuse and evidence audit.
5. **Marketplace policy engine:** category/region/provider restrictions, seller verification, listing takedown and purchase eligibility.
6. **Payment orchestration:** provider adapter, webhook verification, idempotency, immutable event ledger, reconciliation and restricted permissions.
7. **Store billing adapter:** separate Apple/Google digital purchase flows and entitlement validation from physical Marketplace payments.
8. **Vendor/SDK registry:** owner, data collected, scopes/permissions, privacy manifest, security review, sub-processors and version.
9. **AI governance:** provider/model registry, capability allowlist, consent, scoped retrieval, human confirmation, safety evaluations and cost limits.
10. **Compliance evidence store:** policy versions, approvals, DPIAs, audit records, test reports, store declarations and incident records.
11. **Support and complaints:** contact, ticket/case tracking, escalation, dispute and regulator complaint readiness.
12. **Security incident system:** alerting, severity, containment, forensics, notification decision and post-incident review.

## 18. Mandatory pre-release gates

No production launch of the relevant feature until all applicable gates are green:

- [ ] Jurisdictions and storefronts selected; legal applicability review recorded.
- [ ] Company/developer account ownership, app identity and public support contact confirmed.
- [ ] Privacy policy, Terms, Community Standards and feature-specific terms published and accurate.
- [ ] Data inventory, data-flow map, retention schedule, processor list and transfer review complete.
- [ ] Required NDPC/other regulator registration, DPO and DPIA determinations documented.
- [ ] Age rating, age controls and child-safety review complete.
- [ ] UGC reporting, blocking, moderation, appeals and response operations tested.
- [ ] Prohibited/restricted goods taxonomy and seller verification operational.
- [ ] Store billing classification documented for every monetized SKU/transaction.
- [ ] Payment provider confirms FYNX's actual business model and capabilities in writing.
- [ ] Required licences/approvals and KYC/AML/CFT arrangements confirmed for any regulated financial activity.
- [ ] Payment webhooks, refunds, disputes, reversals, reconciliation and financial audit tested.
- [ ] AI provider terms, data processing, privacy, safety and human-confirmation controls reviewed.
- [ ] Third-party SDK/API scopes, privacy manifests, signatures, permissions and Data safety disclosures checked.
- [ ] IP/music/media rights confirmed; takedown workflow tested.
- [ ] Accessibility, security, penetration, performance and disaster-recovery checks completed.
- [ ] Store reviewer accounts, demo mode, support URLs, privacy URLs and accurate metadata ready.
- [ ] Incident response, complaint handling, moderation staffing, customer support and rollback plan operational.

A failed or unknown gate means the affected capability stays disabled or the release is delayed; it is not waived by schedule pressure.

## 19. Policy change monitoring and ownership

- Review Apple and Google policies before every submission and at least monthly while actively developing.
- Review payment provider terms, prohibited categories, API changes and account notices at least monthly and before each payment release.
- Review privacy/security laws and regulator guidance quarterly and before entering a new country.
- Review AI provider terms and model changes before every provider/model switch and at least monthly.
- Review all third-party SDKs on each dependency update and release.
- Run an annual external privacy/security/legal review after launch, and sooner after material changes or incidents.
- Record each change in the decision log, assess affected feature IDs and data flows, create remediation work and verify before release.
- Assign a named owner and due date for every open compliance action. Do not leave obligations as unowned prose.

## 20. Initial compliance decisions and unresolved questions

The identifiers below use the **CDEC-** prefix for compliance decision questions. They are not Feature Register IDs. The **CMP-001–CMP-010** identifiers remain reserved for the compliance-related product features in `docs/FYNX_FEATURE_REGISTER.md`; do not reuse them for decision questions.

| ID | Question / decision | Current status | Rule |
|---|---|---|---|
| CDEC-001 | Launch countries and storefronts | OPEN | No country assumed; country-by-country approval |
| CDEC-002 | Developer/legal entity and app-store account owner | OPEN | Confirm before store setup |
| CDEC-003 | FYNX age floor and whether minors are allowed | OPEN | Child safety gates before social launch |
| CDEC-004 | Nigeria NDPC registration/DPO/DPIA applicability | REVIEW REQUIRED | Counsel/certified DPO determination |
| CDEC-005 | Payment provider and marketplace business model approval | OPEN | Written provider approval before integration/live funds |
| CDEC-006 | Wallet legal classification and provider structure | OPEN | No live stored value/withdrawal until cleared |
| CDEC-007 | Apple/Google billing SKU map | OPEN | Classify every digital and physical purchase |
| CDEC-008 | AI provider, data region, retention and training settings | OPEN | Provider due diligence before integration |
| CDEC-009 | Music, stock media and creator licensing | OPEN | No unlicensed music catalogue |
| CDEC-010 | Advertising and sponsored ranking rules | OPEN | Label and policy engine before ads |
| CDEC-011 | Data residency/cross-border architecture | OPEN | Vendor and country transfer review |
| CDEC-012 | Child-safety and moderation operations | OPEN | Staffing and escalation before UGC release |

## 21. Official source register checked on 2026-12-06

### App stores
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple third-party SDK requirements: https://developer.apple.com/support/third-party-SDK-requirements/
- Apple privacy manifests: https://developer.apple.com/documentation/bundleresources/privacy-manifest-files
- Apple required-reason APIs: https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api
- Google Play payments: https://support.google.com/googleplay/android-developer/answer/9858738
- Google Play user data / Data safety / privacy policy: https://support.google.com/googleplay/android-developer/answer/10144311
- Google Play account deletion: https://support.google.com/googleplay/android-developer/answer/18265346

### Payments and finance
- Paystack terms / acceptable use: https://paystack.com/terms
- Paystack restricted API keys and webhook secrets: https://support.paystack.com/en/articles/11633026
- Paystack refunds: https://support.paystack.com/en/articles/2127106
- CBN licensed Payment Service Providers: https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
- CBN mobile money framework: https://www.cbn.gov.ng/Out/2021/CCD/Framework%20and%20Guidelines%20on%20Mobile%20Money%20Services%20in%20Nigeria%20-%20July%202021.pdf

### Privacy and consumer protection
- Nigeria Data Protection Act 2023: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- NDPC GAID 2025: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
- FCCPC complaint handling: https://fccpc.gov.ng/consumers/complaint-handling/

### Connected platforms and AI
- Google API Services User Data Policy: https://developers.google.com/terms/api-services-user-data-policy
- Google OAuth policies: https://developers.google.com/identity/protocols/oauth2/policies
- WhatsApp Business Policy: https://whatsappbusiness.com/policy/
- OpenAI Usage Policies: https://openai.com/policies/usage-policies/
- OpenAI Terms of Use: https://platform.openai.com/policies/terms-of-use/

**Source note:** These are official primary-source starting points checked on the date above. Some rules are storefront-, product-, country-, account- or programme-specific and may change. Before relying on a rule, inspect the current full policy and applicable contract, not only search snippets or this summary.
