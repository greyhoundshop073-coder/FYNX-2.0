# FYNX 2.0 — Phase 0 Data, Privacy, Vendor and Platform Compliance Register

- **Task:** FYNX-P0-007 — Compliance, platform and vendor discovery
- **Workstream:** Architecture, Security and Compliance
- **Status:** WORKING REGISTER — SCREENING COMPLETE FOR THE CURRENT POC; PRODUCT, LEGAL, PROVIDER AND OPERATIONAL DECISIONS OPEN
- **Checked:** 2026-12-07
- **Repository branch:** `research/architecture-security-compliance-phase0`
- **Authorization:** DEC-025 applies to technical POC implementation only. This register does not authorize production processing, provider adoption, legal conclusions or live financial services.

## 1. Purpose, evidence standard and limits

This register turns the Phase 0 Architecture/Security investigation into a practical inventory of data categories, processing paths, vendors, controls and approval gaps. It distinguishes what the current repository demonstrably does from what the FYNX product intends to support later.

Status labels used here:

- **POC-ACTUAL:** present in the isolated source or CI test harness, with synthetic data only.
- **PRODUCT-PLANNED:** a capability/data category described in current product or architecture documents; no production processing is claimed.
- **PROPOSED-VENDOR:** considered as an architecture option but not selected, contracted or provisioned.
- **UNKNOWN / NOT SELECTED:** a decision, owner, processor detail or retention rule has not been established.
- **GATE:** must be resolved before the named processing or feature is enabled.

This is an engineering screening register, not legal advice, a Data Protection Impact Assessment (DPIA), a Record of Processing Activities (ROPA) certified by counsel, a determination of controller/processor status, a licence assessment, or evidence of app-store/provider approval. Launch jurisdictions and legal entity details have not been confirmed in the repository. The Nigeria analysis below is conditional on the NDP Act applying to FYNX or the relevant data flow.

**Inspection basis:** current Phase 0 POC source and package manifests; database SQL and API services for sessions, acting identity, messaging, private-resource access, outbox and marketplace; the current POC README and run log; the Master Specification, Decision Log, Roadmap, Security/Privacy Rules, Compliance Register, DEC-025 authorization and Architecture/Security report. This register does not infer live processing from a proposed architecture diagram.

## 2. Current POC data inventory — what is actually present

The current POC is isolated, uses synthetic fixtures and mock-only financial behavior, and is not deployed as a production user service. The data below is not real customer information.

| Data domain | POC-ACTUAL fields / records observed | POC purpose and flow | Current controls / evidence | Retention and residual gap |
|---|---|---|---|---|
| Synthetic authentication sessions | Fixed demo bearer tokens in test fixtures; subject IDs such as `user-a` and `staff-a`; expiry and revocation state; database token hash, subject, expiry, revoked flag and timestamps | Exercise authentication, expiry, revocation and session re-instantiation | Server-side authentication; only SHA-256 token hashes are stored in the POC session table; revocation is persisted when POC database mode is enabled; concurrent-revocation regression work is in progress on the technical branch | CI PostgreSQL is a per-job service container. Local developer POC databases may persist until reset. No production retention schedule exists. Demo tokens are fixed synthetic fixtures, not an approved production credential scheme |
| Acting identity and shop membership | Synthetic user/shop IDs; role/capability and active membership state; membership version | Verify actor identity is derived server-side and shop-role access is checked against database membership | Authenticated actor derivation; server-side role and membership checks; membership version returned for cache invalidation; PostgreSQL integration tests | Test fixture rows only. No actual seller, business owner or staff record. Production identity lifecycle and membership audit retention remain undefined |
| Private-resource access | Synthetic resource ID, owner ID, grantee ID, VIEW permission, revocation metadata, idempotency key/fingerprint and timestamps | Exercise object-level access, grant issuance/revocation and replay safety | Owner/resource/grantee predicates, row locking, idempotency checks and regression tests | No real personal files or documents. Production access-log retention, subject notification and deletion behavior are not defined |
| Messaging and outbox | Synthetic conversation/member IDs, sender ID, message body, optional canonical product ID, message ID/timestamp, idempotency key, outbox event key/type/aggregate/payload, delivery-attempt and lease metadata | Verify membership authorization, durable message persistence, duplicate protection, cursor reads and worker recovery | Message and outbox event are inserted in one transaction; conversation membership is checked server-side; payload conflicts are rejected; outbox delivery is explicitly at-least-once and requires idempotent consumers | No real conversations, end users or live WebSocket/push provider. No production message retention, deletion, legal hold, backup-expiry or E2EE policy has been selected |
| Synthetic marketplace catalogue | PRODUCT-A / SHOP-A; listing title/description/category/status; variant label/SKU; price in minor units, currency, stock and creation time | Exercise canonical product identity, listing reads, filtering, sorting and product-context messaging | Read-only synthetic catalogue; active/unlisted/deleted state; message stores canonical product ID rather than client-supplied price/stock/order/payment facts; seller/buyer context checked server-side | No real sellers, addresses, buyer accounts, orders, payment instrument data or fulfilment activity. No live commerce |
| Ledger / financial integrity fixtures | Synthetic account, journal, debit/credit, currency and idempotency facts used in database integrity experiments | Verify double-entry invariants, immutability and duplicate protection | POC SQL constraints and PostgreSQL integration checks; mock payment only; no live payment rails | Not a real wallet or customer-funds ledger. No stored value, custody, escrow, transfers, refunds or payouts are enabled or authorized |
| Queue, worker and operational test events | Synthetic job/event IDs, retry counts, availability/lease times, error text and result timings | Compare pg-boss/PostgreSQL and BullMQ/Redis retry and fresh-worker behavior | Isolated synthetic workload; bounded batch/lease; error text truncated in POC dispatcher; idempotent POC inbox sink | CI service containers are ephemeral. No live customer notification, external side effect or production worker logs |
| Mobile performance fixtures | 300 synthetic feed entries, stable fixture IDs, content-kind markers, placeholder text/media reservations | Compare list virtualization, lazy rendering, accessibility scaling and scroll behavior | Byte-identical fixtures for Expo and Flutter; unit/widget/source-contract tests; native compile workflow | No user-generated posts, real media bytes, location metadata, camera/gallery payloads or image decode measurement. Physical-device performance remains untested |
| Source-control and CI metadata | Repository code, dependency manifests/lockfiles, commit author/committer metadata, workflow run/job logs and synthetic test output | Source control, code review and build/test validation | Private GitHub repository, pinned dependencies, lockfile-enforcing install and isolated hosted CI workflows | GitHub and package registries receive developer/code/build metadata. Vendor contractual settings, access list, region/retention, DPA and incident contacts have not been audited in this workstream |

### Explicitly absent from the inspected POC

No production user registration or identity provider; no real profile, phonebook or contacts import; no real social posts, comments, images, videos or audio; no camera/gallery permission or media upload; no production location tracking; no push token, SMS or email delivery; no real customer order, delivery address, payment instrument, KYC document or payout record; no live payment provider; no real AI prompt/model request or external AI tool; no analytics/advertising/crash-reporting SDK was identified in the inspected Expo and Flutter package manifests.

These absences describe the inspected POC only. They do not mean the future product can omit privacy, security, moderation or regulatory design.

## 3. Product-planned data inventory and required design decisions

The categories below are derived from the FYNX 2.0 product and architecture scope. They are not a claim that collection has started. For each category, Product and the Project Lead must settle the feature purpose and user journey; Legal/Privacy must validate lawful basis and notices; Engineering must map the actual storage, access, retention, deletion and third-party flow before implementation.

| Planned data category | Likely elements (confirm against approved feature contract) | Primary purpose / sensitivity | Access and recipient boundary | Required controls and open decisions |
|---|---|---|---|---|
| Account, identity and recovery | Account ID; verified contact channels; display name; authentication credential material; recovery/MFA state; account status and age-policy result | Account access and fraud resistance; high impact if compromised | User; narrowly scoped identity/support/security services | Minimise fields; never store plaintext credentials; protect session secrets using platform secure storage and server-side revocation; define recovery, contact verification, MFA, account deletion and retention. Do not collect government ID/NIN unless a separately approved legal/provider purpose requires it |
| Profile and social graph | User-selected profile fields, avatar, connections/follows, privacy/audience preferences and relevant timestamps | Social discovery and user-directed sharing; may reveal sensitive relationships | Owner, explicitly permitted audience and authorized moderation/security staff | Server-side audience and blocking checks; private-by-default choices where required; deletion/visibility propagation; do not infer sensitive traits or collect precise location by default |
| User-generated content and interactions | Posts, comments, reactions, stories/groups, captions, attachments, interaction IDs, visibility and moderation status | Social publishing and interaction; content may contain sensitive personal data even when not intentionally requested | Creator, authorized audience, moderation and strictly scoped backend services | Terms acceptance before posting; content/user reporting and user blocking; moderation queues, response SLAs, evidence preservation, appeal and takedown; copyright/illegal-content controls; privacy deletion and lawful hold |
| Private messaging | Conversation membership, message body, attachments, sender, timestamps, delivery/read state and abuse reports | Private communication; potentially sensitive personal data | Conversation participants; limited safety/support access only under approved policy | Decide E2EE before freezing design; authorize subscription and each delivery; retention, backup, report-evidence and deletion rules; prevent private message content from leaking into logs, analytics or AI context |
| Media and file storage | Image/video/audio bytes, thumbnail/transcode, object key, owner/audience, MIME/size/duration, EXIF/GPS metadata and scanning result | User-generated media and sharing; location and biometric/sensitive inferences may be embedded | Owner and authorized audience; quarantine/moderation/scanning services | Private quarantine first; signed short-lived upload/download authorization; inspect file content not just extension; quotas; random object keys; malware/abuse scanning; re-encode/strip unnecessary metadata; deletion propagation to derivatives, caches and backups. Proposed R2 is not approved |
| Marketplace and Seller Centre | Shop/seller profile and verification status; product descriptions/images; SKU/variants/prices/stock; communications and listing moderation | Discovery and commerce; seller identity and transaction records may have legal retention needs | Seller’s authorized staff, buyer for intended public data, support/moderation and backend | Separate public listing facts from private seller data; server-owned price/stock/order facts; verification purpose and vendor; consumer disclosures; listing/report/prohibited-goods enforcement; no assumed public disclosure of private seller details |
| Orders, fulfilment and complaints | Buyer/seller IDs; immutable order/price/tax/fee snapshots; item/quantity; address/contact/delivery state; support, cancellation, returns, refund and dispute evidence | Contract/fulfilment and consumer protection; may be high impact | Buyer, seller only to the extent needed, logistics/processor recipients and support | Purpose-limited access; least privilege; immutable facts and state machines; retention schedule by record class; data-subject deletion exceptions must be counsel-approved and clearly disclosed; recipient/vendor inventory |
| Payment processing and provider references | Provider customer/reference IDs, transaction amount/currency/status, webhook identity/signature outcome, reconciliation and refund state; avoid storing full card credentials | Payment and reconciliation; financial data | Approved regulated/provider service, restricted finance operations and security/audit staff | Provider must be selected and written scope confirmed; verify signature, event, amount, currency, merchant/account, order ownership and idempotency; separate payment state from order, inventory and ledger; never store card security code or provider secret in clients |
| Wallet, ledger and protected funds | Account/journal IDs, debit/credit, currency, immutable posting, reversals, available/held balance and reconciliation; KYC/AML data only if a lawful/provider-approved model requires it | Financial records and potentially regulated service | Segregated finance/security roles and regulated provider structures | No live Wallet funding, withdrawal, transfer, custody, escrow or payout under DEC-025/DEC-020. Confirm legal entity, licence perimeter, market and provider written approval first. Never imply split settlement equals escrow/custody |
| AI prompts, context and tool events | User prompt, attached content, conversation context, retrieval references, model output, tool arguments/results, confirmation and safety/audit event | AI assistance; prompts may contain sensitive or third-party information | User and tightly scoped server/model provider only where approved | Choose provider only after DPA, region, retention, training-use, deletion, subprocessor and incident review; minimise/redact context; permission-check every tool at execution; prompt-injection tests; explicit confirmation for consequential actions; decide whether messages can be AI context |
| Notifications and device endpoints | Push token, platform/device metadata, notification preference, template/event, delivery result, phone/email only if an approved channel needs it | User-directed notifications and account security | Notification provider receives only minimum destination and payload | No sensitive message/payment data in push previews by default; consent/permission and preferences; token rotation/deletion; provider retention/region and opt-out; notification event deduplication |
| Analytics, diagnostics and fraud/security telemetry | Event name, timestamps, app version, device/OS, crash traces, IP/risk signals, rate-limit results and security event metadata | Reliability, abuse prevention and product measurement; can become personal data when linked | Restricted engineering/security team and approved telemetry vendors | Define a minimal event catalogue and lawful purpose; avoid full message bodies, auth tokens, payment credentials and unnecessary device identifiers; access/retention controls, redaction, vendor and SDK review; do not add tracking by default |
| Age, safety, moderation and support | Age-screening result or age band if justified; user/content report; block; moderation decision/reason; appeal; support case and evidence | Safety, lawful age access and dispute handling; may include vulnerable persons or sensitive content | Trained, role-limited safety/support staff; escalation to authorities only under valid process | Age policy and permitted markets are unresolved; determine whether exact date of birth is necessary; restricted access and evidence retention; child-safety escalation, reporting, appeals and moderation staffing must be operational before UGC release |
| Consent, privacy notice and data-subject requests | Notice/policy version, locale, timestamp, purpose-specific consent/withdrawal where consent is the lawful basis, request identity verification, export/deletion/rectification/portability request and outcome | Accountability and rights handling | Data subject; restricted privacy/legal team and relevant processors | Consent must not be used as a blanket basis. Keep notice acknowledgement separate from optional consent. Build request tracking and verify identity proportionately; propagate deletion/rectification to databases, search, object stores, queues, vendors and caches; retain only documented lawful holds |
| Staff/admin access and incident evidence | Staff identity/role, ticket/case, target record, action, reason, approval, audit timestamp, incident evidence and access review | Prevent privileged misuse and enable accountability | Security, compliance and independently authorized administrators | Strong authentication/MFA; least privilege and time-bounded access; append-only/tamper-evident logs; no broad staff access to private communications; periodic review and incident-response runbooks |

### Required data-flow map before a real-user pilot

For each feature, the implementation record must show the actual route across: mobile permission/collection point → client memory/cache/secure store → API request → authentication and server authorization → owning module/table → queue/outbox/worker → media/search/notification/AI processor (if any) → audit/telemetry → backup/restore → data-subject export/deletion.

Every arrow must have a purpose, data category, security boundary, owner, processing location, retention rule and processor/recipient. "Stored in the cloud" is not an adequate data-flow description. Unknown regions or subprocessor access are blockers to vendor approval, not empty fields to fill by guess.

## 4. Vendor, processor, SDK and infrastructure register

### 4.1 Services observed in the current POC

| Service / component | Observed use | Data exposed in the current setup | Status and checks still needed |
|---|---|---|---|
| GitHub repository and GitHub Actions | Private source control, pull requests and hosted CI | Source code, synthetic fixtures, contributor commit metadata and build/test logs; no production user data is intended in the repo | **ACTUAL DEVELOPER/CI PROVIDER.** Review organization access, branch protections, runner permissions, artifact retention, log redaction, organization security settings, applicable GitHub terms/DPA, data location and incident contact before any personal-data or confidential production workload is placed in Actions |
| npm package registry and Node package ecosystem | Resolve pinned backend/Expo dependencies in CI | Package manifests, lockfiles, package download and CI network metadata; no app user payload in the current package install flow | **ACTUAL SOFTWARE SUPPLY-CHAIN DEPENDENCY, NOT APPROVED USER-DATA PROCESSOR.** Continue lockfiles, dependency review, provenance/licence/vulnerability scanning where available; vet any package that introduces runtime telemetry/network transfer |
| Flutter SDK / pub.dev ecosystem | Flutter toolchain and locked dependencies in CI | Dependency manifests/lockfile and package download metadata; no app user payload in current tests | **ACTUAL SOFTWARE SUPPLY-CHAIN DEPENDENCY.** Inspect new Flutter packages for network/data collection, permissions, licence and maintenance before adoption |
| PostgreSQL 17.6 and Redis 8.2.1 CI service containers | Ephemeral services in GitHub Actions for synthetic integration/queue tests | Synthetic sessions, memberships, messages, catalogue, ledger and queue fixtures | **ACTUAL EPHEMERAL TEST INFRASTRUCTURE ONLY.** Containers are job-scoped; no production DB endpoint, backup, live data or paid DB service is configured by this POC. Confirm cleanup and do not inject production secrets/data |
| Expo SDK / React Native and Flutter framework | Client build/runtime frameworks; no EAS or other Expo hosted service was observed | Current app fixtures and local runtime state | **FRAMEWORKS, NOT A SELECTED CLOUD DATA PROCESSOR.** Review any later SDK or plugin that transmits app/user/device data; maintain platform permission, privacy manifest and store disclosure parity |

The current manifests observed are Expo 54 / React Native 0.81.4 / React 19.1.0 and Flutter 3.38.1 / Dart 3.10.0; backend POC dependencies include NestJS, pg, pg-boss, BullMQ and ioredis. Their presence in package manifests is not proof that every capability is active or that a library has been approved as a privacy-safe runtime processor.

### 4.2 Proposed or discussed vendors — not selected or provisioned

| Vendor / category | Proposed role | Personal data potentially exposed if later adopted | Current decision |
|---|---|---|---|
| Neon | Managed PostgreSQL | Account, profile, message, marketplace, order and financial records depending on schema | **PROPOSED ONLY.** No project/branch/production data provisioned under DEC-025; no region, DPA, access, retention, backup or transfer review completed |
| Railway | API and worker hosting | Request data and application logs, secrets/configuration metadata, potentially all API data processed by the hosted service | **PROPOSED ONLY.** No service/environment or paid resource provisioned under DEC-025; assess region, network, secrets, logs, backup, incident response, availability, contract and exit plan |
| Cloudflare R2 | Private media/object storage | User media, object metadata, access logs and possibly EXIF/embedded personal information | **PROPOSED ONLY.** No bucket provisioned; assess region/location controls, access logs, signed URLs, encryption, lifecycle, deletion/backup, DPA and subprocessors |
| Paystack / payment processor | Candidate payment processing integration discussed in research | Provider references, payment amounts/status, merchant/seller details and relevant transaction data | **INVESTIGATED CANDIDATE, NOT SELECTED OR APPROVED.** POC uses mock payment behavior only. Reconfirm exact licensed entity, permitted product/marketplace model, settlement, refund/reserve/payout roles and written provider approval; general payment processing status does not approve wallet custody or escrow |
| AI model / inference provider | Future AI Assistant / Studio capability | Prompts, context, output, attachments, user identifiers, tool calls and feedback | **NOT SELECTED.** No model API/SDK or provider transfer in the inspected POC. Require DPA, region, subprocessors, retention, training-use, abuse/safety, deletion, security and model/tool terms review before any personal data is sent |
| Push, SMS and email services | Account verification and user notifications | Phone/email, push token, notification content, account/event identifiers | **NOT SELECTED.** No live OTP or notification provider integration observed. Decide purpose, minimum payload, retention, deliverability, consent, region, subprocessor and incident controls |
| Analytics, advertising, crash reporting and product telemetry | Future measurement/diagnostics only if justified | Device/app identifiers, IP, event metadata, crash traces and potentially user/content identifiers | **NOT SELECTED.** No such runtime SDK was identified in inspected client manifests. Do not add by default. Require SDK inventory and privacy/Data safety/App Privacy review before integration |
| Search, maps, video/audio and media-processing providers | Future feature-specific infrastructure, if approved | Search queries, location, uploaded media, device and event metadata | **NOT SELECTED.** No provider may receive live user data until the processing purpose, jurisdiction, terms, region, DPA, retention, security and exit path are recorded |

### 4.3 Mandatory approval record for every future provider or SDK

Before adoption, the vendor owner must record: legal entity and product; purpose/feature IDs; SDK/API/version; exact data elements and data-subject categories; controller/processor/subprocessor roles; processing locations and transfers; data retention/deletion and backup expiry; model-training or secondary-use terms (AI); security certifications/evidence and breach-notice commitments; DPA and international transfer instrument; access control and support access; incident escalation; availability, service limits and cost; portability/termination; licence and app-store compatibility; approval by Legal/Privacy, Security and Product Owner as required.

A public policy page, listing in a payment-provider directory, popular SDK or technical availability is not approval.

## 5. Conditional Nigeria privacy and compliance screening

The launch market is still unselected. The Nigeria Data Protection Act 2023 and NDPC instruments must therefore be treated as a material conditional requirement, not a final legal conclusion. The GAID 2025 describes its territorial scope and contains implementation requirements; counsel must assess the actual FYNX legal entity, processing roles, data subjects, operating model and locations before launch.

### 5.1 High-priority legal applicability questions

1. **Territorial scope and roles:** determine whether FYNX is a controller, processor or joint controller for each product flow, whether the NDP Act applies to the entity or Nigeria data subjects, and which vendors act as processors/subprocessors.
2. **Data Controllers/Processors of Major Importance (DCPMI):** Schedule 7 of the GAID names the e-commerce sector as a class of particular significance; it also includes public social-media app developers/proprietors, payment gateway service providers and fintechs among specified UHL categories. The guidance also contains data-subject-count and other classification criteria. FYNX combines social and commerce ambitions, so a Nigerian DCPMI/UHL assessment is a **launch blocker for qualified local counsel and NDPC-facing review**. Do not assume a small early user count alone removes the issue, and do not register or pay a fee based only on this engineering note.
3. **DPIA:** GAID Article 28 identifies mandatory DPIA circumstances including profiling/scoring, systematic monitoring, sensitive/highly personal data, vulnerable data subjects, innovative/high-risk technology, software developed to enable communication with data subjects, digital financial services and e-commerce. For an in-scope Nigerian service, prepare and obtain the appropriate qualified/certified DPO review and required filing before the relevant personal-data processing begins. The isolated synthetic POC is not a production DPIA and must not be represented as one.
4. **Lawful basis and transparency:** document a lawful basis per purpose, data minimization, notices, recipients, user rights and withdrawal where consent is the basis. Legitimate interest requires a documented assessment where relied upon; consent must not be used as a blanket fallback.
5. **Data-subject rights:** design accessible identity-verified workflows for access, correction, portability, objection/withdrawal where applicable, complaint and deletion. Record response deadlines, exemptions and any legally necessary retention with counsel.
6. **Security and breach response:** maintain access control, encryption, security monitoring, incident ownership and an evidence log. GAID Article 33 reflects notification to the Commission within 72 hours after awareness for a breach likely to risk rights/freedoms and immediate notification to affected data subjects where high risk applies. Build an incident assessment/escalation clock and counsel-led decision process; do not treat the 72-hour period as a general grace period for every incident.
7. **International transfers:** identify all destinations and subprocessors before choosing hosting, AI, analytics, messaging or media vendors. NDPA sections 41–43 and GAID Article 45 require an applicable transfer safeguard or statutory ground; document the country, data class, transfer instrument/legal ground, risk assessment and onward-transfer controls.
8. **DPO and governance:** determine whether and which DPO registration/qualification/appointment and compliance-audit/return obligations apply based on the entity's classification. Assign named organisational owners and calendar review once the operating company and launch date are known.

**Practical decision:** before a Nigerian real-user pilot, commission a written DCPMI/UHL applicability determination and a DPIA requirement assessment from qualified Nigerian privacy counsel and an appropriately accredited/certified DPO. Product/Engineering should continue only synthetic POC work until those gates are resolved.

### 5.2 Security/privacy controls to implement in the architecture

- Maintain a versioned ROPA/data inventory with purpose, categories, legal basis, recipients, location, retention, deletion and feature owner.
- Keep public, private, sensitive and financial data domains separate; enforce resource/tenant authorization server-side.
- Use purpose-specific consent only where consent is the correct legal basis; preserve policy/notice version and user event.
- Build a deletion orchestrator with task state, retries and per-system evidence across relational DB, object storage, search, cache, queues, AI vendors, notification destinations and processors. Backups need an expiry/restore-overwrite rule, not a promise of instantaneous physical erasure.
- Avoid secrets, message contents, full access tokens, card/payment credentials and unnecessary sensitive data in telemetry and error logs.
- Keep privileged staff/admin access time-bounded, approved, attributable and audited.
- Establish breach detection, containment, evidence preservation, legal assessment, regulator/data-subject notice, processor coordination, recovery and post-incident regression procedures.
- Document retention separately by record type: security/session, messages, financial/ledger, orders/consumer complaints, moderation evidence, support and legal holds. Do not invent a single universal retention period.

### 5.3 Nigeria marketplace and financial-services boundaries

The provider and licensing question is not limited to identifying an available payment API. Counsel must classify each intended activity: merchant acquiring/payment acceptance, split settlement, marketplace payouts, stored value, transfers, wallet balance, custody, escrow/protected funds, remittance or lending. Check the current CBN payment-system licensing categories and the exact provider entity/permission for the chosen flow.

DEC-020 remains controlling: no live Wallet funding, withdrawal, transfer, custody/escrow or payout until jurisdiction-specific legal review and the required written provider approval are recorded. Payment processing for a physical-goods checkout is not automatically permission to hold funds or represent a balance as redeemable. No customer funds may be introduced in the current POC.

If crypto or non-security virtual asset functionality is ever proposed, it needs a separate feature decision and current CBN/SEC perimeter review; no such feature is in the authorized POC.

## 6. App-store and platform screening

These are current policy design constraints, not evidence of submission approval. Recheck the applicable version and storefront when the actual app and monetized SKU are ready for submission.

| Platform / policy area | Relevant requirement for FYNX scope | Architecture and UX acceptance consequence | Status |
|---|---|---|---|
| Apple — UGC Guideline 1.2 | UGC apps need objectionable-content filtering, reporting with timely response, user blocking and published contact information; apps must address violating content | Reporting/blocking/moderation must be connected to real backend workflows, staffing, appeals/takedown and audit—not decorative controls | DESIGN REQUIRED; no production moderation workflow evidenced in current mobile POC |
| Google Play — UGC | Requires accepted terms/user policy before UGC creation, prohibited-content definitions, ongoing moderation and in-app report/block functions. 1:1 communication needs user blocking; public social UGC needs report content/users and block users | Model moderation and policy acceptance per content type and interaction; create response ownership and enforcement runbooks | DESIGN REQUIRED; not yet a production system |
| Apple — privacy and data collection | Privacy policy link in store metadata and in-app; disclose collection, use, sharing, third parties, retention/deletion and consent withdrawal; account creation requires in-app deletion | Privacy notices and collection inventory must match actual app traffic and SDKs; implement account deletion end-to-end | NOT READY FOR SUBMISSION |
| Google Play — Data safety and privacy | Accurate Data safety declarations including SDK collection/sharing; privacy policy accessible in-app and via Play Console, with data handling and retention/deletion disclosures | Maintain an SDK/vendor register and compare declared data with actual network behavior; no unreviewed telemetry/advertising SDK | NOT READY FOR SUBMISSION |
| Apple / Google — account deletion | Apple requires in-app account deletion where account creation is supported. Google requires an in-app route and an external web deletion resource, and deletion of associated account data subject to disclosed lawful retention | A deletion journey, public web entry point, propagation worker and evidence of processor/backup handling are release gates | NOT IMPLEMENTED IN POC |
| Age and child safety | Store policies and applicable laws impose additional requirements for child-directed or child-accessible services and UGC safety | Decide permitted age ranges, age assurance/screening, guardian controls, moderation escalation and SDK restrictions before opening registration | PRODUCT/LEGAL DECISION OPEN |
| Store billing | Digital app functionality/content/subscriptions and physical-goods purchases are treated differently; regional rules/entitlements can change | Map every monetized SKU to storefront, benefit delivered, purchase mechanism, receipt/refund, restore and regional constraints | SKU and market decisions open; no live billing integration |

## 7. AI, messaging and UGC-specific unresolved controls

- **E2EE decision:** unresolved. E2EE affects message content visibility to servers, reporting evidence, moderation, search, AI context, backup, recovery and multi-device support. Do not silently design one side of this trade-off into a production contract.
- **AI data boundary:** no AI provider is selected. Before integration, document whether prompts/context may include profile, message, marketplace, media or financial data; define an allowlist of tool data, purpose and scopes. The model must not receive broad database credentials or act as the user.
- **Consequential actions:** any AI-triggered financial, account, publishing, moderation or external action needs server-side authorization, a preview and explicit user confirmation; log the confirmation and executed tool result without retaining unnecessary prompt content.
- **UGC moderation:** define report categories, user/content identifiers, triage severity, response target, moderator authority, evidence access, appeal, repeat-offender controls, child-safety escalation and prohibited-content policy. Apple and Google UGC rules require operational response, not just a UI.
- **Deletion and AI vendors:** if AI providers later receive user data, deletion/retention and model-training terms must be reviewed. Never promise deletion from model training or backups without contractual/technical evidence.

## 8. Prioritized compliance and engineering backlog

| Priority | Required action | Owner role | Acceptance evidence / exit gate |
|---|---|---|---|
| P0 | Confirm legal entity, launch jurisdictions, first-release country/currency and user age policy | Project Owner / Product Lead with Legal | Written scope decision in canonical decision record |
| P0 | Obtain Nigerian DCPMI/UHL applicability opinion for intended social + e-commerce model; clarify registration and DPO obligations | Qualified Nigerian counsel / accredited DPO | Written applicability conclusion and named accountable compliance owner |
| P0 | Conduct required DPIA before real-user communication/e-commerce or other in-scope high-risk personal-data processing | Controller / accredited DPO with Engineering and Product | Approved/filed DPIA as legally required; risk treatments implemented or accepted |
| P0 | Define E2EE and AI access to message/context data | Product Owner with Architecture/Security/Privacy | Decision and data-flow/retention/abuse consequences recorded |
| P0 | Confirm wallet/payment/payout/custody product semantics and provider's written permitted role | Project Owner / Legal / Finance | Legal memo, provider approval and feature capability gate; otherwise remain disabled |
| P1 | Complete ROPA/data map and lawful-basis/notice mapping for every release feature | Privacy owner / Product / Engineering | Reviewed inventory linked to Feature Register and APIs/tables/vendors |
| P1 | Decide retention, deletion, account export/rectification and backup-expiry schedules | Privacy/Legal with data owners | Per-category schedule and tested deletion propagation plan |
| P1 | Vendor/SDK due diligence for every chosen host, DB, media, AI, analytics, messaging, push and payment provider | Named vendor owner / Security / Legal | Completed vendor record, DPA/transfer checks and approval |
| P1 | Implement UGC terms, filtering, report/block, moderation, complaints and appeals operational flow | Trust & Safety / Product / Engineering | Feature tests plus trained operator, escalation process and response runbook |
| P1 | Build incident/breach and privileged-access runbooks, including regulator/subject notification decision path | Security / Privacy / Operations | Tabletop exercise, evidence log template, access audit and regression scenarios |
| P2 | Reconcile iOS/Android privacy manifests, App Privacy, Data safety, permissions, billing classification and deletion links | Mobile / Release / Privacy | Exact app build, SDK inventory, traffic review and storefront-ready declarations |
| P2 | Define periodic compliance, security and vendor review cadence | Compliance / Security / Vendor owners | Calendar, evidence register and assigned reviewers |

## 9. Open decision and approval register

| ID | Open decision / approval | Why it matters | Current state |
|---|---|---|---|
| COM-01 | Initial launch jurisdictions and legal operating entity | Determines regulatory scope, transfers, consumers and payment permissions | UNKNOWN / PROJECT OWNER DECISION |
| COM-02 | Age range and child/minor eligibility | Determines collection, age controls, parental/guardian obligations, moderation and SDK restrictions | UNKNOWN / PRODUCT + LEGAL |
| COM-03 | Nigerian DCPMI/UHL classification and DPO requirements | GAID Schedule 7 specifically names e-commerce and public social-media app classes among relevant designations | LEGAL REVIEW REQUIRED |
| COM-04 | DPIA requirement, scope and filing before personal-data pilot | GAID Article 28 lists communication software and e-commerce among mandatory DPIA circumstances | LEGAL / ACCREDITED DPO |
| COM-05 | Messaging E2EE, retention, reporting and AI access | Changes server architecture, privacy and user safety | PRODUCT OWNER DECISION |
| COM-06 | Wallet semantics, custody, escrow, transfer and payout model | Determines regulated activity and provider approval needs | LEGAL / PROVIDER / PROJECT OWNER |
| COM-07 | Monetized SKU and app-store billing classifications | Determines IAP/Play Billing or permitted physical-goods payment path | PRODUCT / STORE REVIEW |
| COM-08 | Moderation operator, complaint handling, response SLA and child-safety contact | Store policies require ongoing operational moderation | TRUST & SAFETY OWNER NOT ASSIGNED |
| COM-09 | Hosting/media/AI/payment/notification vendors and regions | Determines processors, transfers, DPA and security requirements | NOT SELECTED |
| COM-10 | Data retention/deletion and legal-hold schedule | Needed for rights, safety, fraud, financial and backup records | LEGAL + DOMAIN OWNERS |
| COM-11 | Controller/processor roles for seller/shop and marketplace workflows | Determines notices, contracts, access and rights responsibilities | LEGAL / PRODUCT |
| COM-12 | Cross-border transfer mechanism and onward-subprocessor review | Needed before sending personal data to non-Nigerian services | NOT ASSESSED FOR A LIVE VENDOR |

## 10. Phase 0 conclusion

The current technical POC uses synthetic records and CI-only PostgreSQL/Redis services. It does not demonstrate production personal-data processing, production vendor adoption or legal/provider approval.

The research also identifies concrete design gates that must not be deferred to store submission: a Nigerian DCPMI classification assessment for the social/e-commerce model; a DPIA assessment (and required DPIA before relevant processing); lawful-basis and data-flow records; retention/deletion; cross-border transfer assessment; operational UGC moderation; and written payment-provider/legal permission for any regulated wallet/custody/escrow/payout behavior.

**Status: P0-007 SCREENING REGISTER DELIVERED — LEGAL DETERMINATIONS, PRODUCT DECISIONS, VENDOR APPROVALS AND IMPLEMENTATION GATES OPEN.** This work does not declare FYNX compliant, registered, licensed, certified, store-approved or ready for a real-user pilot.

## 11. Primary sources and review notes

Sources checked on 2026-12-07; recheck before each release or vendor decision.

1. Nigeria Data Protection Act 2023 — official NDPC copy: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
2. Nigeria Data Protection Act — General Application and Implementation Directive (GAID) 2025 — official NDPC copy: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
   - Article 7: general compliance measures.
   - Article 28: DPIA circumstances and requirements.
   - Article 33: breach notification and risk-based communication.
   - Article 45 and Schedule 5: cross-border transfers.
   - Schedule 7: designation and classification of controllers/processors of major importance.
3. Apple App Review Guidelines, especially 1.2 (UGC), 3.1 (payments), and 5.1.1 (data collection/storage): https://developer.apple.com/app-store/review/guidelines/
4. Apple Human Interface Guidelines — Managing Accounts: https://developer.apple.com/design/human-interface-guidelines/managing-accounts
5. Google Play Developer Program Policy — current UGC requirements and policy scope (effective-date text shown on official page): https://support.google.com/googleplay/android-developer/answer/18265346
6. Google Play User Data policy — privacy, Data safety, SDK disclosure and account deletion: https://support.google.com/googleplay/android-developer/answer/10144311
7. Google Play UGC moderation guidance: https://support.google.com/googleplay/android-developer/answer/12923286
8. Central Bank of Nigeria — Payment Service Providers register and payment-system references: https://www.cbn.gov.ng/PaymentsSystem/PSPs.html

This register should be updated when any jurisdiction, age policy, E2EE, financial feature, vendor/SDK, data flow, retention rule or product scope changes.