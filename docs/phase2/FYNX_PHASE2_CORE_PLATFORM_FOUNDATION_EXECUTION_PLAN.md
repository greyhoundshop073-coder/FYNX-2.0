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


## 7. Reuse-first infrastructure gate — mandatory before implementation/provisioning (DEC-045)

**Current inventory:** [`FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md`](FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md). The first read-only audit is recorded there. P2-000 remains PARTIAL until the database endpoint mapping, Cloudflare R2 bucket/usage/billing, active media-provider selector and provider credential/configuration checks are safely verified. Do not proceed to provisioning or migrations while these items remain unresolved.

The Owner's clarification controls this execution plan. The existing FYNX 2.0 architecture is a logical target, not authorization to duplicate any service already owned or used by old FYNX.

### Old FYNX capabilities already identified from repository evidence

- Existing Node.js/Express backend and PostgreSQL client/shared pool.
- PostgreSQL-backed background-job queue and worker implementation.
- Gemini AI provider integration.
- Firebase FCM push-notification integration.
- Media adapter supporting PostgreSQL BYTEA, Neon Object Storage and Cloudflare R2 provider markers.
- Railway documented as primary backend host; Render documented only as fallback.
- Existing Neon project documented. The old storage rollout's 2026-11-08 snapshot reports Neon Object Storage enabled on branches but no bucket provisioned then. The Owner confirms existing Cloudflare resources; verify the actual R2 bucket/account state rather than assuming it is configured or active.

### Required decisions before relevant work starts

| Area | Required action | Prohibited default |
|---|---|---|
| Railway | Inspect existing project/service/environment/deployments and capacity; reuse if suitable | Creating another hosting service/provider by default |
| Neon/PostgreSQL | Inspect existing project, branches, database, connection, backup and billing; reuse suitable database | Buying another PostgreSQL service because the architecture says PostgreSQL |
| Cloudflare R2 / Neon Object Storage | Verify existing Cloudflare bucket and compare with existing Neon object-storage state; select one suitable active store | Running both as duplicate active media stores or creating a second bucket without approval |
| Gemini | Reuse and assess existing integration, model/API compatibility and terms | Adding another AI provider by default |
| Firebase FCM | Reuse existing token registration and delivery integration | Adding a second push provider for the same purpose |
| NestJS/Express | Assess adapting the existing Express backend into the approved NestJS-with-Express direction, preserving working modules and contracts where sound | Wholesale rewrite merely to change framework |
| Background worker | Reuse/adapt PostgreSQL-backed jobs; determine whether a separate process is needed and run it on existing Railway capacity if suitable | Treating a separate worker as a requirement for a new paid host |
| Redis | Benchmark existing job/cache needs and alternatives first | Provisioning Redis by default |

### Inventory deliverable and gate

Create a Phase 2 infrastructure reuse inventory with each resource's provider, exact project/service/branch/bucket identifiers, environment, status/health, region, ownership, billing/cost, backup/recovery state, consumers, suitability and evidence date. Do not include credentials or secret values. Classify each item REUSE, ADAPT, REPLACE (with evidence-based technical/security/reliability rationale) or NOT USED.

No implementation step may provision or activate a new paid provider/resource until the inventory demonstrates a genuine gap, records reuse/adaptation alternatives and expected cost, and the Project Owner explicitly approves it. The worker may be a separate process on existing Railway capacity. Redis remains optional. PostgreSQL is the database technology; Neon is the existing managed database service, not an additional database to purchase. Cloudflare and Neon Object Storage are alternative media-storage choices, not two stores to activate by default.

This gate does not cancel Phase 2 authorization. It changes the execution order: **audit existing resources first, then reuse/adapt, then implement the approved foundation.** No new paid provisioning is authorized by DEC-044.


### FYNX-P2-000 — Existing-resource audit (precondition)
- **Status:** PARTIAL — repository, Railway and Neon inventory recorded; Cloudflare-side and safe active-provider mapping remain open.
- **Evidence:** `docs/phase2/FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md`.
- **Next:** resolve only the outstanding verification items listed in that inventory. Preserve all current resources and staged changes. No deletion, provisioning, migration, secret rotation or deployment is authorized by this audit.


### FYNX-P2-001 — Repository, CI/CD and supply-chain foundation

- **Status:** PARTIAL — repository and current CI audited; app-specific CI, ownership mapping and branch-protection evidence remain open.
- **Audit:** `docs/phase2/FYNX_PHASE2_REPOSITORY_CI_AUDIT.md`.
- The existing repository currently contains documentation/preview tooling, not an Expo app or FYNX API. `server.mjs` is a documentation server; no app/backend package manifests or lockfiles exist yet.
- The existing foundation workflow currently validates governance and renders the 59-screen Phase 1 preview. It is not mobile/backend build CI. Its action references are pinned to immutable commit SHAs and its run label is corrected to `FYNX GOVERNANCE — ALL PHASES`.
- The stale phase-state assertion in `scripts/phase1_validate.py` was updated to reflect the Owner-approved Phase 2 state. Exact PR validation run `48512640079` passed both the governance validator and the 59-screen preview job on merge-test SHA `46e365afcf39a391a4a960cecb0053e296cece14`. The later workflow/README updates require their own exact-head run before this task can advance.
- `.github/CODEOWNERS` is absent. The rulesets API returned an empty list; classic branch-protection inspection was denied to this connection (HTTP 403), so protection status is **UNVERIFIED**, not absent or confirmed. No repository settings were changed.
- **Next:** obtain Owner-side confirmation of classic protection for `main` and `appjet`, establish actual CODEOWNERS identities, then add mobile/backend CI once P2-002/P2-003 create real app manifests. Do not add empty placeholder jobs or report unrun application tests as green.
