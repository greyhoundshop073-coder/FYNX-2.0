# FYNX 2.0 — Phase 2 Core Platform Foundation Execution Plan

**Phase:** 2 — Core Platform Foundation  
**Phase ID:** FYNX-P2  
**Status:** ACTIVE — OWNER AUTHORIZED 2026-12-10 (DEC-044)  
**Project Lead:** ChatGPT  
**Primary implementation executor:** AppJet, under explicit task/file ownership  
**Integration branch:** appjet  
**Source of truth:** FYNX_READ_FIRST.md, docs/FYNX_ROADMAP.md, docs/FYNX_DECISION_LOG.md and the approved Phase 1 blueprint.

## 1. Authorization and boundaries

The Project Owner explicitly approved the visual design, approved the architecture and authorized Phase 2 on 2026-12-10. Phase 1 is CLOSED — ACCEPTED WITH CARRY-FORWARD GATES. This plan starts only the Phase 2 Core Platform Foundation; it does not authorize building every product domain in Phase 2 or later phases.

Approved starting architecture (DEC-043):
- Mobile: Expo + React Native + TypeScript; custom Expo development builds and React Native New Architecture.
- Backend: NestJS 11.1.6 using the tested default Express adapter. Do not claim Fastify or Drizzle was validated.
- Durable data: PostgreSQL is authoritative.
- Redis: queue/cache/rate-limit/presence or other ephemeral/derived workloads only where justified; never the durable source of truth.
- Topology: modular monolith plus separately deployed worker process(es), not premature microservices.

The Phase 0 comparative mobile POC remains PARTIAL. The architecture baseline is selected, but native/runtime and operational evidence remains mandatory. Use exact pinned versions only after compatibility checks; do not guess dependency versions.

## 2. Phase 1 carry-forward gates

The task-by-task Phase 0/Phase 1 history, accepted boundaries, residual evidence and current CI snapshots are maintained in `FYNX_PHASE0_PHASE1_CARRY_FORWARD_MATRIX.md`. Read and update that matrix alongside this execution plan; it is the cross-phase traceability companion, not a replacement for specialist evidence documents.

These are accepted residuals, not closed work:
- P1-004 visual/native: the supplied reference PDF contains 18 embedded screenshots although its cover states 27; the extracted images are not yet repository-hosted. Reconcile the source package, map each reference to canonical screens, and retain the Owner-approved pearl-white/mirror-glass layout and positioning. The browser wireframes are not pixel-perfect native proof.
- P1-004 accessibility/device: native rendering, screen-reader acceptance and the Owner's OPPO A5 CPH2727 physical validation remain outstanding. The Owner performs physical testing; do not claim it passed.
- P1-005 mobile: TASK-01–TASK-12 evidence, native dependency compatibility, reproducible Android/iOS development builds, navigation/back/deep links, media, messaging/reconnect, notifications, accessibility, localization and measured performance remain acceptance gates.
- P1-005 backend/platform: media lifecycle, migration coverage, backup/restore, secrets, metrics/traces/alerts, deployment/recovery and operational evidence remain acceptance gates.
- Never use invented users, products, avatars, prices, messages, ratings, counts, notifications or activity to fill reference layouts. Use authorized records; otherwise show honest empty/loading/error/offline states or layout-matched skeletons.

## 3. Work packages

### FYNX-P2-001 — Repository, CI/CD and supply-chain foundation
- Verify repository governance, protected integration boundaries, code ownership and branch rules.
- Establish reproducible CI for formatting, lint, strict type checks, unit/integration/contract tests, security/dependency scanning and native builds.
- Record artifact provenance, exact SHA and environment/toolchain versions.
- No merge to main under this authorization.

### FYNX-P2-002 — Native app shell and design system
- Establish Expo custom development builds and React Native New Architecture.
- Implement the five-tab shell: Home | Discover | Create | Messages | Me.
- Build measured semantic design tokens and shared components from the Owner-approved mirror-glass/pearl-white references.
- Validate safe areas, compact/standard/large viewports, text scaling, touch targets, reduced motion and screenshot regression.
- Marketplace remains prominent inside Discover and reachable from Home; Seller Centre stays inside Marketplace.
- No synthetic production-like content.

### FYNX-P2-003 — Backend modular foundation
- Establish NestJS 11.1.6 with the tested Express adapter and explicit module boundaries.
- Establish PostgreSQL schema/migration conventions, transaction ownership and contract tests.
- Establish worker process and idempotent job/outbox patterns; choose queue implementation only after measured tests and decision record.
- Enforce PostgreSQL as durable source of truth; Redis is supporting infrastructure only.
- No premature microservices or unapproved provider integrations.

### FYNX-P2-004 — Identity, session and authorization primitives
- Implement secure session lifecycle, token/credential handling, revocation and server-side authorization.
- Define role/ownership policies and test cross-user access boundaries.
- Add audit events for sensitive actions and least-privilege defaults.

### FYNX-P2-005 — Media foundation
- Implement authorized upload, validation, storage, processing, retry/cancel and deletion lifecycle.
- Verify object-store policy, signed upload/download authorization and failure recovery.
- Bind each upload intent to a required SHA-256 digest and reject provider objects without an independently verified matching digest.
- Keep provider credentials server-side.

### FYNX-P2-006 — Observability and operational readiness
- Add structured privacy-safe logs, request/correlation IDs, metrics, traces, health/readiness and actionable alerts.
- Define SLO candidates from measured workload; do not invent thresholds.
- Add backup/restore and incident/recovery evidence.

### FYNX-P2-007 — Shared platform services
- Define typed/versioned API and event contracts.
- Establish deep-link routing, notification interfaces, search interfaces, analytics consent boundaries, feature flags and remote configuration.
- Preserve privacy and permission boundaries across all services.

### FYNX-P2-008 — Privacy, safety and secure defaults
- Implement consent, data inventory, retention/deletion hooks, rate limits, abuse/reporting hooks and secure configuration defaults.
- Enforce privacy-aware logging and least privilege.
- Carry legal/provider/store restrictions as disabled capability gates.

## 4. First execution order

1. P2-001: verify current appjet state, READ FIRST compliance, repository/CI health and exact starting SHA.
2. P2-002 and P2-003: establish the mobile and backend skeletons with a typed, authenticated API round trip and reproducible development builds.
3. P2-004: secure identity/session/authorization foundations before feature modules consume them.
4. P2-005 through P2-008: media, observability, shared services and privacy/safety foundations with tests.
5. Integrate only after exact-SHA CI is green and regressions are checked.

Parallel work is permitted only with explicit non-overlapping file/module ownership and documented contracts. Do not split work into tiny cosmetic commits; group coherent, tested deliverables while preserving reviewability.

## 5. Acceptance and reporting

Every task must report: Phase/task ID, owner, branch, exact SHA, files/modules changed, design screenshots where UI changes, commands/tests, exact CI run, failures and root-cause fixes, unresolved risks, handoff dependencies and next task.

Phase 2 is not complete until:
- Android and iOS development builds are reproducible from pinned, compatible toolchains.
- The native shell matches the approved reference layout and measured design system.
- Authenticated API round trips, migrations, module boundaries and worker behavior are tested.
- Media authorization/lifecycle works.
- Observability, privacy, security, backup/recovery and rollback controls have evidence.
- Exact-SHA CI passes; no critical/high security or data-integrity defect remains.
- All accepted Phase 1 carry-forward gates have owners and pass before affected release acceptance.

## 6. Explicit exclusions

This authorization does not approve live checkout, custody/escrow, wallet funding, withdrawal, transfers, payouts, live financial integrations, production customer-fund movement, paid provisioning outside separately approved budget, or any legal/provider/store exception. DEC-020 remains controlling. No merge to main is authorized.


## 7. Reuse-first infrastructure gate — mandatory (DEC-045)

**Inventory:** `FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md`. P2-000 remains PARTIAL until safe Railway DATABASE_URL-to-Neon branch mapping, Cloudflare R2 bucket/usage/billing and active media-provider selection are verified. Do not create, delete, migrate, deploy or change provider settings while these checks remain unresolved.

The Owner's clarification controls this execution plan. Existing FYNX resources are the first option: Railway for hosting, Neon-managed PostgreSQL for durable data, one suitable active object store (Cloudflare R2 or Neon Object Storage), Gemini for AI and Firebase FCM for push. Old Node/Express backend and PostgreSQL-backed jobs are reuse/adaptation candidates. Redis remains optional and requires measured need and explicit cost approval. The worker may be a separate process on existing Railway capacity. NestJS adoption must preserve suitable old modules/contracts rather than trigger an unnecessary wholesale rewrite.

No new paid provider/resource may be provisioned or activated without a documented gap, reuse/adaptation alternatives, expected cost and explicit Project Owner approval. Never retrieve or commit secret values. Preserve existing production and staged configuration.

### P2-000 — Existing-resource audit
- **Status:** PARTIAL — old repository, Railway and Neon inventory recorded; safe database/provider mapping and Cloudflare-side verification remain open.
- **Evidence:** `FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md`.
- **Next:** resolve only the outstanding verification items using read-only/secret-safe checks. No deletion, provisioning, secret rotation, migration or deployment is authorized by this audit.

### P2-001 — Repository, CI/CD and supply-chain foundation
- **Status:** PARTIAL — application CI and native build workflows now exist; CODEOWNERS is proposed in PR #26; classic branch protection, dependency/security/SBOM scanning and artifact provenance remain open.
- **Evidence:** `FYNX_PHASE2_REPOSITORY_CI_AUDIT.md`.
- **Next:** verify repository protection/ownership and add supply-chain controls against the actual mobile/backend manifests. Do not add empty placeholder checks or report unrun scans as green.



### P2-005 restack and migration ordering — 2026-12-12

PR #44 restacks the authenticated media lifecycle onto the current P2-004 identity branch
(PR #35), rather than the superseded identity base used by the original media PR #30.
Identity session migration `0004_identity_sessions.sql` and login-throttle migration
`0005_identity_login_attempts.sql` are retained; media metadata is now
`0006_media_assets.sql`. The global session guard is registered with NestJS
`APP_GUARD`, protecting routes by default; only explicit `@PublicRoute()` routes
(register/login, health and the P2-003 echo probe) bypass it. Media storage remains
fail-closed until P2-000 verifies exactly one suitable existing provider. PR #44 exact-head
CI and database integration tests are pending; P2-005 remains PARTIAL.

### P2-005 upload integrity hardening — 2026-12-12

A follow-on media-integrity change requires a normalized client SHA-256 digest at upload-intent creation, binds it into the provider grant, and requires a matching provider-reported digest before an asset can enter `uploaded`. Migration `0007_media_expected_checksum.sql` introduces the expectation column and expires legacy pending intents that lack a digest. The previous optional-checksum path is no longer acceptable. The change does not choose or activate R2/Neon storage; the module remains fail-closed. Exact-head CI and PostgreSQL migration integration evidence remain pending.


### P2-006 observability restack — 2026-12-12

PR #45 carries privacy-safe HTTP request telemetry, database query telemetry,
bounded process-local HTTP metrics and the token-protected internal scrape endpoint
onto the current P2-005/P2-004/P2-003 dependency chain. Environment configuration
merges the identity rate-limit secret and optional metrics token without dropping
either contract. Metrics remain disabled when the token is absent and require a
32-character token when configured. Distributed traces, durable metrics, alert
delivery, measured SLOs, backup/restore and incident drills remain open. Exact-head
CI is pending; P2-006 remains PARTIAL.


### P2-008 API security defaults restack — 2026-12-12

PR #47 carries exact-origin, credential-free CORS and conservative HTTP security/cache
headers onto the current P2-006/P2-005/P2-004/P2-003 integration chain. It preserves
the single request-context and completion-telemetry middleware. Production browser
origins remain disabled unless explicit HTTPS origins are configured. HSTS and
forwarded client-IP trust remain disabled until the Railway TLS/proxy boundary is
verified; no IP-derived limiter trusts unverified forwarded headers. Adaptive
cross-replica auth throttling, privacy retention/deletion and exact production web
origins remain open. Exact-head CI is pending; P2-008 remains PARTIAL.


### P2-007 shared platform services — 2026-12-12

PR #48 adds typed API envelope contracts, validated cursor pagination, versioned
platform event types, default-off feature flags and a notification provider boundary.
The notification adapter is deliberately disabled until the existing Firebase FCM
project/configuration and ownership are verified; it returns an explicit disabled
result rather than fake delivery success. No FCM SDK, new provider, analytics store,
search service or remote-config vendor is added. Product flags are opt-in and
allow-listed; wallet/payment/custody capabilities are not supported by this flag
registry. Search, deep-link integration, consent-aware analytics, per-user/remote
configuration and durable notification delivery remain follow-up acceptance work.
Exact-head CI is pending; P2-007 remains PARTIAL.


### P2-007 notification preference foundation — 2026-12-12

A notifications domain module exposes authenticated GET/PATCH preference routes. Migration `0008_notification_preferences.sql` stores per-user category choices, local quiet-hours schedules with validated IANA time zones and append-only push-consent events. Mandatory security/account/financial categories are protected server-side. Push grant/opt-in stays fail-closed while the existing Firebase FCM project/configuration is unverified; withdrawal is auditable and clears push choices. No device-token registration, FCM dispatch, in-app event producer, event-time preference filter or quiet-hours scheduler is claimed. Exact-head tests and migration CI remain pending.


### P2-007 in-app notification foundation — 2026-12-12

The NTF-001 backend slice adds recipient-owned in-app notification records, authenticated cursor-paginated list/read/read-all APIs, server unread counts, fixed server-owned notification type/target contracts, event-time in-app preference filtering and idempotent transactional-outbox consumption. The consumer uses its notifications module transaction and its own event receipts plus recipient-scoped dedupe. This does not implement the native notification centre or NTF-003 deep-link routing. Device registration and FCM delivery remain disabled pending verification of the existing Firebase project, owner permissions, Android/APNs credentials and environment separation. See `P2-007_SHARED_PLATFORM_SERVICES_EVIDENCE.md`; exact-head CI and migration evidence remain mandatory.


### P2-008 least-privilege correction — 2026-12-12

The P2-003 system reference controller no longer exposes outbox records over ordinary
member sessions. HTTP outbox diagnostics are disabled pending the separate privileged
session, step-up and audit contract required by the P1-001 role matrix. The synthetic
echo endpoint is restricted to `NODE_ENV=test`. The transactional outbox/worker is
unchanged. Exact-head CI for the correction must pass before this item is marked
verified; P2-004/P2-008 remain PARTIAL for privileged session and abuse-control gates.


### P2-001/P2-002 implementation and validation carry-forward — 2026-12-12

The P2-001 supply-chain changes from PR #40 and P2-002 shared native safe-area changes
from PR #41 are being integrated into the current P2-007/P2-008 dependency line:
- full-history Gitleaks with narrow documentation-only allowlists;
- separate backend/mobile npm audits and CycloneDX SBOM validation/upload;
- Android CI AVD/ADB timeout and discovery diagnostics;
- shared `ScreenHeader` top inset via `react-native-safe-area-context`, with a nonzero-inset regression test.

Historical PR validation runs: #40 source head `ab13807283ea87c6509ccd513bdbadeca69486cb`,
run 48952650585, and #41 source head `0f41ec15215f6d0a33ca06ab9e8cf090c9090cd7`,
run 48955171518, both completed all jobs successfully. These results do not certify the
new combined source SHA. Run the full workflow after this restack; preserve P2-001 and
P2-002 as PARTIAL until their remaining repository settings, licence/provenance and
physical/accessibility/reference carry-forward gates have evidence.


### P2-004 identity session lifecycle acceptance tests — 2026-12-12

The dedicated PostgreSQL integration suite covers member-only registration despite
attempted role/permission injection, password and session-token digest storage,
protected identity reads, independent sessions, per-session logout/revocation and
missing/malformed/expired token denial. The previous source head
`bdc757014d681affd318bc3a7e6d360a8f0e0e0a` passed 18 backend suites / 132 tests in
run 48975511355, including the new suite, but its full workflow was not green because
the x86_64 Android Gradle/Kotlin plugin resolution step failed before emulator boot.
A new full workflow is required after this branch is restacked on the P2-001/P2-002
integrated PR #52 head. P2-004 remains PARTIAL until the exact-head full verification
and remaining privileged-session/account recovery gates are resolved.


### P2-004 → P2-007 real sign-in notification producer — 2026-12-12

Successful identity login now appends the fixed `security.sign_in` event to the
PostgreSQL transactional outbox in the same identity-owned transaction as session
creation, login timestamp update and audit row. The notification event excludes
credentials and personal context and uses session-scoped idempotency. P2-007's
notifications-owned consumer persists the in-app security record, with security
preferences locked and push still disabled. A real PostgreSQL integration regression
covers event payload, atomic persistence outcome, recipient record and duplicate
consumption. Exact-head CI is required before acceptance. Native notification UI,
NTF-003 deep linking and FCM lifecycle remain open.

### Exact-head verification and remaining acceptance — 2026-12-12

The current draft implementation branches PR #56–#63 have each completed all ten required workflow jobs successfully on their exact source heads. Consolidated evidence, source SHAs, run IDs and current PARTIAL/BLOCKED dispositions are in FYNX_PHASE0_PHASE1_CARRY_FORWARD_MATRIX.md. Earlier paragraphs in this plan that say these exact-head jobs are pending are historical snapshots; this section records the later verification state.

| Task | Verified implementation/automation | Current status and remaining gate |
|---|---|---|
| P2-000 | PR #57, exact head 8f49670cef9f8a4f53b411fc8df54f0081ce36b0, run 48981880272 — all 10 jobs passed. Read-only account revalidation 2026-12-12 confirms both live Railway services still point to the old FYNX repo; no connected Railway service deploys FYNX 2.0. Neon branches/buckets are inventoried, but Railway DATABASE_URL mapping is still unknown. | PARTIAL/BLOCKED: no approved FYNX 2.0 Railway target, no safe DB mapping, Cloudflare R2/billing and active media-provider verification, or Firebase ownership/credentials. Preserve old production and staged testing config. |
| P2-001 | PR #58, exact head f1db94fc03cf9d4dadcd9a7277425be090abc3c3, run 48986054953 — all 10 jobs passed; license audit, SBOM and attestations. | PARTIAL: 15 license entries require Owner/legal disposition; GitHub branch/review/secret scanning settings and native toolchain scanning remain unverified. |
| P2-002 | Included in exact-head descendant workflows #56–#63: Android emulator install/launch, iOS simulator build/install/launch, 59 preview render. | PARTIAL: OPPO A5 physical, assistive technology/dynamic text, original visual-reference audit and 38 route-acceptance cases remain open. |
| P2-003 | Live mobile/backend/PostgreSQL health and backend integration validation passed in exact-head workflows #56–#63. | PARTIAL: migration rollback, backups/restores, sustained-load baselines, distributed alerting and recovery evidence remain open. |
| P2-004 | PR #60 registration limiter (run 48984369940) and PR #61 session invalidation (run 48984987799), each all 10 jobs passed. | PARTIAL: verified email, recovery, MFA/passkeys, privileged step-up sessions and device/session management remain open. |
| P2-005 | PR #63 signed access/deletion tests (run 48985797373), all 10 jobs passed using fake provider. | PARTIAL/BLOCKED: real provider/object bytes/content scanner/worker processing and retention/cleanup remain disabled or NOT RUN. |
| P2-006 | PR #56 observability (run 48982317239) and PR #62 runbook (run 48985418299), all 10 jobs passed for each. | PARTIAL: runbook only; no actual backup/restore/incident drill, centralized metrics/trace/alerts or measured SLOs. |
| P2-007 | PR #59 notification centre/preferences descendant (run 48984471641), all 10 jobs passed. | PARTIAL: no quiet-hours scheduler, device-token/FCM delivery or full deep-link/offline/resume acceptance. |
| P2-008 | PR #60 cross-instance registration limiter (run 48984369940), all 10 jobs passed. | PARTIAL: edge trust, production configuration/secret verification, privacy retention/deletion and privileged access remain open. |

All PRs remain drafts. These successful runs do not represent an integrated appjet acceptance or phase exit. Rerun full checks on the exact consolidated integration SHA after any approved integration change. Do not merge to main, activate providers, use production credentials/data or enable live financial capabilities under DEC-044.

### P2-000 read-only resource revalidation — 2026-12-12

The connected Railway workspace was re-inspected. `FYNX-Production` and `FYNX-Isolated-Testing` both still deploy the old `greyhoundshop073-coder/FYNX` repository; the testing service has a failed latest deployment and seven staged additions. The second testing project is empty. No connected Railway service deploys `greyhoundshop073-coder/FYNX-2.0`. Do not repoint the live old production service or accept the staged testing patch.

The existing Neon PostgreSQL 18 project `patient-lab-43403708` has ready `production`, `fynx-dev-backend-20261122`, `fynx-testing` and `live-recovery-20261101` branches, plus two archived branches. Each ready branch has a private `fynx-media` bucket; the testing bucket contains seven existing objects. The project reports six-hour history retention and no snapshots were returned. A separate PostgreSQL 17 dev-reset project remains archived and has no bucket.

Railway exposes `DATABASE_URL` only as a variable name; its value was not read, so no Railway-to-Neon branch mapping is claimed. Production lists both R2 and Neon variable-name families; testing lists Neon only. Selector values and Cloudflare-side billing/bucket data remain unverified. No Firebase service-account variable names were listed on the two inspected Railway services. Keep media and FCM disabled until ownership, provider and credential scope are confirmed.

No Railway, Neon, Cloudflare or Firebase resource was mutated. P2-000 remains PARTIAL/BLOCKED on account-owner verification and an approved FYNX 2.0 deployment target. The detailed snapshot is in `FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md`.