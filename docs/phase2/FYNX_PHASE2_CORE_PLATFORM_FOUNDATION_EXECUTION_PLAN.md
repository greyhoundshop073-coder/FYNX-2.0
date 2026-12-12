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


### P2-003 queue benchmark reconciliation — 2026-12-12

Phase 0 already has a 250-job / 8-worker no-op comparison: PostgreSQL+pg-boss measured 15.61–15.62 jobs/s (p95 14.757–14.770 s), while Redis+BullMQ measured 1,488.10–1,497.01 jobs/s (p95 4 ms). The original artifact explicitly excludes durability, retry, outage-recovery and production-capacity conclusions. P2-003 now adds a separate 250-event / 8-worker / batch-8 benchmark against the actual PostgreSQL transactional outbox and dispatcher, with exact-delivery assertions and p50/p95 batch latency. Exact-head run 49022095748 is pending. Redis/BullMQ remains deferred; no new broker or paid service is approved by this measurement.
### P2-003 queue benchmark and DEC-047 — 2026-12-12

The actual P2-003 PostgreSQL transactional outbox was benchmarked on exact source SHA `57fe32e47cc1ba203c2d9c9467c19255453a781f`, workflow [49022772012](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49022772012), backend job `150788106423`. The 250-event / 8-worker / batch-8 no-op workload measured 3,206.07 jobs/s, claim p50/p95 9.39/27.35 ms and acknowledgement p50/p95 7.35/11.15 ms; all 250 events were claimed and delivered with one attempt and zero failures. The backend job passed 4 suites / 51 tests against PostgreSQL 17; the same job passed 5 mobile test files / 77 tests with one skipped.

Historical Phase 0 pg-boss/BullMQ numbers remain useful context but are not like-for-like with this custom outbox. DEC-047 records PostgreSQL transactional outbox as the Phase 2 durable queue and defers Redis/BullMQ. The current smoke result is not a production capacity guarantee; representative payloads, sustained load, failure/retry, outage recovery and operational cost must be measured before revisiting a broker. Redis provisioning still requires explicit Owner cost approval. The overall PR workflow remains in progress pending native Android/iOS jobs.
