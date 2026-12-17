# FYNX 2.0 — P2 Completion Wave Plan

**Phase:** P2 — Core Platform Foundation  
**Status:** ACTIVE / PARTIAL — this plan is an execution control, not a phase-exit declaration.  
**Updated:** 2026-12-13  
**Project:** `greyhoundshop073-coder/FYNX-2.0`  
**Integration authority:** Project Lead; preserve specialist ownership and draft-PR policy.

## 1. Delivery objective

Complete every requirement that belongs to P2 as one coordinated, reviewable foundation delivery. Do not close P2 because an individual PR is green, a screen renders, or an APK compiles. P2 exit requires an integrated exact-candidate commit, end-to-end evidence, resolved hard blockers, and explicit disposition of every approved P2 and Phase 1 carry-forward requirement.

P2 does not authorize implementation of later product-domain features (full social/feed, full messaging, marketplace commerce, wallet money movement, AI product capabilities). It does require the shared shell, contracts, identity/security, media, notifications interfaces, operational controls and visual/layout foundations needed to implement those domains safely later.

## 2. Execution rules

1. Read `FYNX_READ_FIRST.md`, `AGENTS.md`, collaboration rules, engineering/delivery rules, master specification, feature register, navigation/screen map, decision log, architecture/security documents, the Phase 2 execution plan and carry-forward matrix before changing code.
2. Preserve specialist branch/file ownership. Do not overwrite another workstream's branch or merge a stale base. The Project Lead owns integration/reconciliation, not unilateral rewriting of specialist work.
3. Group related changes into coherent vertical-slice commits. Avoid cosmetic micro-commits, but do not put unrelated domains into one unreviewable mega-commit. Push each completed wave once, then let exact-head CI run and fix all failures before advancing the integrated candidate.
4. Every code change must include tests for success, denial, invalid input, retries/recovery and relevant concurrency/privacy behavior. Every UI change must include accessible states and visual evidence.
5. No fabricated users, posts, shops, products, prices, ratings, counts, messages, notifications or activity. Use real authorized data or honest loading/empty/error/offline/gated states.
6. No secret values in GitHub, logs, reports or screenshots. No destructive DB operation, production deploy, new paid resource, provider activation or financial capability without the applicable explicit approval.
7. A green specialist workflow is evidence for that specialist SHA only. It is not integrated acceptance. Pending, skipped, cancelled, stale-head or unrun checks are not passes.
8. Every requirement ends as PASS, FAIL, BLOCKED or N/A with reason, owner, exact evidence and next action. No silent carry-forward.

## 3. P2 work remaining — consolidated register

### P2-000 — Existing-resource and environment readiness
**Current:** PARTIAL / BLOCKED.

- Verify an approved FYNX 2.0 test/deployment target without repointing the old FYNX production or testing services.
- Verify Railway `DATABASE_URL` to Neon branch mapping without exposing the URL or credentials.
- Verify Cloudflare R2 account/bucket ownership, billing, lifecycle and the single selected active media provider; compare against existing Neon Object Storage and select exactly one provider.
- Verify Firebase project ownership, Android package, APNs/FCM credential scope and environment separation.
- Confirm whether an isolated recovery/test database is available and safe; do not run PITR/restore against the production-derived `fynx-testing` branch or its existing objects.
- Record the approved deployment topology, rollback target, backup source and data classification.
- Keep all providers fail-closed until ownership, scope, credentials and required legal/provider approval are verified.

**Exit evidence:** read-only inventory; owner-approved target; secret-safe branch mapping; one selected provider; isolated recovery target; no mutation to legacy production.

### P2-001 — Repository, CI/CD and supply chain
**Current:** PARTIAL.

- Reconcile the full specialist PR dependency graph and produce one linear, non-conflicting integration chain.
- Verify CODEOWNERS, required reviews, required status checks, force-push restrictions and branch protection in GitHub settings. Connector permission failures are NOT VERIFIED, not PASS.
- Resolve the 15 review-required dependency licence entries through Owner/legal disposition; preserve the 0-blocked finding and current audit evidence.
- Verify Dependabot/security alert state through an authorized repository-admin path; do not infer it from npm audit.
- Ensure reproducible lockfile installs, pinned native toolchains/actions, SBOM generation, provenance/attestation, secret-history scanning and dependency/license scans run on the final integrated candidate.
- Confirm artifact retention, artifact identity, SHA-256 and signing/release separation.

**Exit evidence:** repository-admin settings evidence; signed-off licence disposition; exact-candidate CI and supply-chain outputs; no unresolved critical/high dependency/security issue.

### P2-002 — Native app shell, navigation and design system
**Current:** PARTIAL.

- Complete the approved five-action shell: Home | Discover | Create | Messages | Me; Create remains the center modal action, Marketplace remains nested in Discover, Seller Centre nested in Marketplace.
- Replace generic placeholder compositions on every P2-owned shell surface with the approved visual structure and shared design tokens. Home and Discover must match the latest supplied reference images; other screens must follow their own approved references and canonical route contracts.
- Validate all P2-owned routes, tab-stack preservation, Back behavior, deep links, modal dismissal, safe areas, scroll behavior, keyboard handling, loading/empty/error/offline/gated states and state restoration.
- Ensure typography, touch targets, spacing, card dimensions, image ratios, clipping, contrast, dynamic text and accessibility semantics are correct at compact and standard widths.
- Include Settings, Profile/Me, Messages shell, Create sheet, Marketplace entry, Seller Centre entry and all shared headers/menus only to the extent they are P2 shell responsibilities. Do not implement P3/P4/P5 product behavior prematurely.
- Commit the approved reference image assets and manifest/checksums to the repository before screenshot comparison; Library-only references are not a CI-accessible source.
- Add deterministic visual regression captures for supported preview/emulator sizes; compare against approved images, not a newly invented theme.

**Exit evidence:** complete route inventory; reference-to-screen map; repository-hosted source assets; exact-build screenshots; automated route/layout/accessibility tests; Android and iOS build/install/launch; Owner-run OPPO A5 CPH2727 fit check remains an explicit external acceptance gate.

### P2-003 — Backend modular foundation
**Current:** PARTIAL.

- Reconcile the backend branch chain and ensure all accepted modules/migrations are present in one integrated lineage.
- Verify PostgreSQL migration ordering, clean install, upgrade from prior schema, rollback/forward-recovery procedure and migration idempotency.
- Verify module boundaries, DTO/schema validation, versioned API envelopes, cursor pagination, idempotency, transaction boundaries and consistent error semantics.
- Verify PostgreSQL transactional outbox lease/claim/ack/retry/dead-letter behavior, worker shutdown/restart, duplicate and out-of-order delivery, concurrency and poison-message handling.
- Retain PostgreSQL as durable source of truth; Redis/BullMQ remain deferred under DEC-047 unless a new measured decision is approved.
- Establish realistic load baselines and resource limits; synthetic benchmark figures are not production SLOs.
- Verify authenticated client-to-API-to-PostgreSQL round trips and server-side ownership enforcement.

**Exit evidence:** clean/upgrade migration tests; integration/contract tests; worker crash/restart and concurrency tests; exact integrated mobile/API round trip; measured baseline and capacity assumptions.

### P2-004 — Identity, sessions and authorization
**Current:** PARTIAL.

- Integrate the current identity/session implementation and test registration, login, token/session digest storage, expiry, rotation, logout/revocation and concurrent independent sessions.
- Verify role assignment is server-owned; reject role/permission injection and cross-user/tenant object access.
- Complete account verification and recovery only where the approved provider and delivery path are verified; otherwise keep gated and document.
- Complete session/device listing and revocation behavior; verify secure token storage and logout on physical Android/iOS.
- Define MFA/passkey and privileged step-up boundary; privileged/admin operations remain inaccessible until step-up and audit requirements are implemented.
- Add abuse/rate-limit tests across replicas, lockout/recovery safety and audit events without leaking credentials or personal context.

**Exit evidence:** integration tests against PostgreSQL; negative authorization tests; session lifecycle matrix; secure-storage/device evidence; explicit provider/step-up disposition.

### P2-005 — Media lifecycle
**Current:** PARTIAL / BLOCKED on real provider and scanner.

- Keep uploads fail-closed until exactly one existing provider is selected and verified.
- Implement and test upload-intent ownership, signed upload grants, expiry, required SHA-256 binding, independent provider checksum verification, size/type limits, object HEAD/GET/DELETE, authorization and owner isolation.
- Implement processing/inspection adapter with a real verified scanner before any untrusted object is accepted for publication; fake inspectors are test doubles only.
- Implement cancellation, retries/backoff, timeout handling, orphan cleanup, retention/deletion jobs and auditable failure states.
- Verify storage lifecycle rules, private bucket policy, least-privilege credentials, regional/data-transfer implications and provider failure recovery.
- Test real object bytes in an isolated test bucket with cross-user denial and delete/retention verification.

**Exit evidence:** provider and scanner ownership/approval; signed PUT/GET/HEAD/DELETE integration; checksum/scan verification; lifecycle worker tests; isolated physical object E2E. No real provider means this task remains BLOCKED and affected upload capabilities stay disabled.

### P2-006 — Observability and operational readiness
**Current:** PARTIAL.

- Integrate privacy-safe structured logs, correlation/request IDs, metrics, traces and health/readiness checks without exposing tokens, request bodies, media URLs or sensitive personal data.
- Verify metrics authorization and production-safe scrape boundaries; establish durable telemetry/alert delivery rather than process-local-only counters.
- Define candidate SLOs from measured workload and error budgets; do not invent thresholds.
- Validate backup schedule, retention, restore/PITR, integrity verification, RPO/RTO evidence and isolated recovery procedure.
- Run an incident simulation: alert, triage, containment, rollback, recovery, customer-impact assessment and post-incident record.
- Ensure runbooks match actual Railway/Neon topology and named service ownership.

**Exit evidence:** live alert delivery; measured baseline/SLO proposal; successful isolated restore and verification; incident drill; current runbooks.

### P2-007 — Shared platform services and notifications
**Current:** PARTIAL.

- Integrate typed/versioned API and event contracts and verify compatibility.
- Complete notification preference, consent and in-app notification APIs; test recipient ownership, unread counts, pagination, read/read-all, idempotent event consumption and preference filtering.
- Implement native notification centre only to the approved P2 shell boundary; full Phase 4 messaging/realtime/push product behavior remains later.
- Verify FCM project ownership, credentials, Android/APNs setup and environment separation before device registration or push dispatch.
- Implement quiet-hours scheduling and delivery receipts only after approved scheduler/provider path is available; never report disabled push as delivered.
- Complete deep-link validation and destination authorization; reject credentials, PII and unsafe URL fragments/parameters.
- Keep search, analytics and remote configuration interfaces privacy-aware and disabled where their approved provider/data contract is absent.

**Exit evidence:** event-contract tests; in-app notification E2E; FCM ownership/config verification or explicit BLOCKED; quiet-hours/receipt tests if activated; deep-link auth tests.

### P2-008 — Privacy, safety and API security
**Current:** PARTIAL.

- Integrate secure headers, exact-origin CORS, trusted-proxy configuration only after the real edge/TLS boundary is verified.
- Verify authentication on every protected route and object/function/property-level authorization.
- Complete rate limits across replicas, abuse controls, request/body/file limits, validation, replay/idempotency and safe error handling.
- Complete privacy data inventory, retention/deletion/export hooks and telemetry redaction; verify deletion across primary DB, object storage, events, logs and backups according to approved retention.
- Restrict diagnostics and privileged operations to explicit least-privilege, step-up and audit controls.
- Run API/mobile threat-model-driven negative tests, dependency/security scans and privacy regression checks.
- Keep financial, custody, wallet, payout and provider-dependent capabilities disabled under DEC-020 and current approval boundaries.

**Exit evidence:** route authorization matrix; security regression suite; proxy/CORS evidence; retention/deletion evidence; privileged-action audit; no unresolved critical/high security/privacy/data-integrity defect.

## 4. Delivery waves and dependencies

| Wave | Scope | Dependency / completion condition |
|---|---|---|
| W0 — Baseline and branch control | Re-read governance; exact PR/branch/SHA map; reconcile PR bases; confirm CI workflow ownership; inventory all P2 and P1 carry-forwards. | No code integration until dependency graph and file ownership are clear. |
| W1 — Core integrated candidate | P2-001 baseline CI controls + P2-002 native shell/routes/design tokens + P2-003 API/Postgres/outbox integration. | One exact integrated branch candidate; full Android/iOS/backend/client checks. |
| W2 — Identity and shared security | P2-004 identity/session + P2-008 auth/rate-limit/privacy/security, integrated with W1 contracts. | Cross-user denial, session lifecycle and security tests pass. |
| W3 — Media and provider boundary | P2-005 media code and lifecycle; P2-000 provider verification in parallel. | Real provider/scanner tests only after approved isolated credentials and target exist; otherwise BLOCKED and upload remains disabled. |
| W4 — Notifications and shared platform | P2-007 event/notification APIs, native shell states, deep links, consent/preferences. | In-app path E2E; FCM path only after project/credential verification. |
| W5 — Operations and recovery | P2-006 telemetry, alerts, backup/restore, incident drill; P2-003 migration/worker recovery. | Isolated restore and incident evidence. |
| W6 — Full regression and acceptance | Integrate all accepted waves; route-by-route UI audit; exact integrated APK/iOS candidate; security, accessibility, resilience, performance and regression. | No critical/high defects; exact SHA green; Owner/admin/device/provider gates resolved or explicitly approved as non-blocking with safe feature disablement. |
| W7 — Formal P2 closeout | Reconcile every P2 task and P1 carry-forward; update master spec, feature register, decision log, evidence matrix and phase status. | Project Lead GO/HOLD/NO-GO with exact evidence. P3 activation only after P2 exit gates pass. |

## 5. Current evidence snapshot — 2026-12-13

This is a starting snapshot, not a substitute for rechecking exact heads before integration:

- PR #65 is open/draft; latest recorded PR merge-ref workflow run 49095017832 completed SUCCESS with all 10 jobs passed. This verifies that PR's current merge-ref workflow, not the entire P2 integration.
- PR #68 is open/draft; workflow 49024020561 completed SUCCESS with all 8 jobs passed on the recorded navigation/CI candidate. Its automated shell tests and Android/iOS simulator/APK evidence do not prove visual reference match, full route acceptance or physical OPPO A5 acceptance.
- The source documents still classify P2-000 through P2-008 as PARTIAL or BLOCKED; successful specialist runs do not close those tasks.
- The last consolidated inventory identifies 15 review-required dependency licences, unavailable branch-protection/CODEOWNERS admin verification, no approved FYNX 2.0 Railway target, unknown Railway-to-Neon mapping, unverified R2 and Firebase ownership/configuration, real media scanner/provider not activated, live recovery not safely testable on current production-derived branch, physical OPPO A5 and assistive-technology checks, and unresolved integration branch ancestry.
- Re-run all exact-head workflows after any restack or code change. Older SHAs and merge-ref results must not be relabelled as evidence for a new source SHA.

## 6. Hard HOLDs and owner/admin actions

The following cannot be solved by writing code alone. Keep them as named gates and do not guess:

1. Repository owner/admin: confirm branch protection, required checks/reviews, CODEOWNERS identities and security alert access.
2. Project Owner/legal: disposition the 15 licence review items and any applicable legal/provider/store obligations.
3. Project Owner/account owner: authorize an isolated FYNX 2.0 Railway deployment/test target and confirm safe Neon branch mapping without sharing secret values.
4. Project Owner/account owner: verify Cloudflare R2 and Firebase ownership, billing/credential scope and choose one active media provider; no new spend without explicit approval.
5. Project Owner/device operator: install and inspect the candidate APK on OPPO A5 CPH2727, including screen reader, text scaling, gestures, keyboard and real network conditions.
6. Project Owner/security/operations: authorize an isolated restore/incident exercise target; do not mutate legacy production or production-derived data.
7. External provider/legal review: approve any feature requiring real-money custody, escrow, wallet transfers, payouts or other regulated provider behavior; these remain excluded from P2 activation.

A blocker is not silently waived because it is external. Record what can safely be completed without it, what capability stays disabled, and whether it blocks P2 exit or only a later feature release.

## 7. Final P2 acceptance checklist

- [ ] Every P2-000 through P2-008 requirement has an evidence-backed PASS/BLOCKED/FAIL/N/A disposition.
- [ ] Every P1 carry-forward affecting the P2 foundation is closed or has an approved, safe, owned carry-forward.
- [ ] All specialist PRs are integrated in a reviewed, non-conflicting dependency order; no stale branch is merged.
- [ ] One exact integrated candidate SHA passes all required CI, security, dependency, SBOM, native build, backend, client and regression jobs.
- [ ] Android standalone APK is installable and launches the FYNX app; iOS simulator app builds/installs/launches.
- [ ] All P2-owned screens/routes are checked against the approved reference and navigation contract; no fake content or decorative nonfunctional controls.
- [ ] Physical OPPO A5 and accessibility results are recorded, not assumed.
- [ ] API/database authorization, migration, worker/outbox, media, notification, privacy, deletion, observability and recovery evidence is complete.
- [ ] Critical/high security, privacy, authorization, data-integrity and crash defects are zero.
- [ ] External provider/admin/legal/device gates are explicitly resolved or formally classified with safe feature disablement and Project Owner acceptance where required.
- [ ] Master specification, feature register, decision log, route map, carry-forward matrix and runbooks match the integrated code.
- [ ] Project Lead records GO/HOLD/NO-GO. P3 remains inactive until GO.

## 8. Reporting format for every wave

Report only: wave/task IDs; branch and exact source SHA; grouped file/module changes; tests and exact workflow run; failures and root causes; artifact/screenshots; unresolved blockers with owners; next wave. Never say “complete” without the acceptance evidence above.


## Owner sequencing update — 2026-12-16

The immediate execution priority is the visible application foundation. P2-002 is being completed through current-baseline UI surfaces and exact-head preview/build evidence. P2-004 and P2-006 have additional current-baseline work in draft PR #81 (session management/current-session protection and W3C trace propagation). P2 remains HOLD pending exact-head CI, security/repository governance and Owner-only acceptance. P3 is not active.

External-provider wiring is intentionally dormant under the Owner's revised instruction. Do not create or activate Railway/Neon connections, hosted deployments, email sending, FCM/APNs, media scanning or payment/custody. Preserve code and synthetic tests. Provider-dependent capabilities remain disabled until their actual phase and approvals. The Owner's existing Cloudflare and email-receiving setup must not be recreated or changed.
