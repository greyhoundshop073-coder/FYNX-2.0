# FYNX 2.0 — Phase 0 Isolated Technical POC Authorization

**Decision:** APPROVED WITH BOUNDARIES  
**Decision ID:** DEC-025  
**Date:** 2026-12-06  
**Authority:** Project Lead / Control Tower  
**Related proposals:** PR #1, PR #2, PR #3  
**Authorization scope:** Historical Phase 0 isolated technical experiments only; not production implementation or an active Phase 1 work authorization.

## 1. Decision

The Architecture, Security and Compliance workstream is authorized to begin the Phase 0 isolated technical POC. The approval covers comparative mobile framework spikes (React Native + Expo and Flutter), a NestJS modular-monolith API/worker spike, and a measured queue comparison. It does not select the final production stack.

The three reviewed PRs remain draft proposals and are not merged by this decision. Their configured foundation workflows passed; that validates the repository's configured documentation checks only, not the proposed technology or application behavior.

## 2. Ownership and non-duplication

- **Architecture, Security and Compliance workstream (POC owner):** owns POC code, technical harnesses, pinned toolchains, backend contracts used only by the spike, security tests, build/test evidence, queue measurements and the technical recommendation.
- **Product, UX and Design workstream:** owns the product task scripts, route/journey expectations, navigation candidate evaluation and UX acceptance criteria. It does not duplicate the mobile framework benchmark or own POC backend code. It supplies/reviews the shared task list before final comparative scoring.
- **Project Lead / Control Tower:** owns cross-workstream coordination, resolves shared-contract conflicts, reviews evidence and diffs, decides what is accepted, and alone updates canonical production decisions.
- No workstream may edit another workstream's owned files or change shared production contracts without coordination and approval.

## 3. Approved POC scope

### A. Mobile framework comparison

Build equivalent, deliberately small experiments for:
1. React Native + Expo + TypeScript.
2. Flutter + Dart.

Test only the agreed critical capabilities:
- Clean setup and reproducible Android/iOS builds.
- Authentication/session lifecycle against a mock API: sign-in, refresh, expiry, logout and revocation.
- Nested navigation, deep links, cold/warm start, system back and state restoration.
- Profile read/edit with validation and loading/empty/error states.
- Representative feed scrolling and media rendering.
- Camera/gallery selection, preview, upload abstraction, retry and cancellation. Use synthetic media and a local/mock storage endpoint.
- One-to-one messaging persistence, realtime simulation or local test service, reconnect/catch-up and duplicate prevention.
- Push routing feasibility; use documented test configuration or a mock harness. No production push credentials.
- Accessibility semantics, 200% text scaling, keyboard, safe areas, compact/expanded layouts and localization stress strings (including Hausa, Igbo and Yorùbá samples).

Use the same task scripts and comparable test devices/configuration for both candidates. Product/UX owns the user-task definitions; Architecture owns technical instrumentation and results. Do not decide navigation tabs from framework performance.

### B. Backend/API and worker spike

Test a NestJS modular monolith with separately runnable API and worker processes from one codebase. Fastify may be evaluated as an HTTP adapter only if the comparison is documented.

Minimum isolated modules:
- Identity/session and resource authorization.
- Profiles.
- Media upload authorization abstraction.
- Persistent messaging and idempotent delivery.
- Notification job and retry/deduplication.
- Catalogue/inventory with atomic reservation.
- Minimal order state machine.
- Mock payment adapter and signed test webhook.
- Append-only balanced ledger demonstration using synthetic records only.
- Audit events for sensitive actions.

### C. Queue comparison

Compare a PostgreSQL-backed job approach with Redis/BullMQ under the same synthetic workload. Measure throughput, latency, retries, duplicate handling, scheduling needs, worker restart/recovery, observability and operational burden. Do not add Redis to the production architecture by default.

### D. Security and reliability tests

At minimum:
- Cross-user and cross-shop access attempts are denied.
- Expired/revoked sessions are rejected by HTTP and realtime paths.
- Duplicate/out-of-order webhook events cause one business effect only.
- Invalid webhook signatures are rejected; secrets and sensitive payloads are not logged.
- Concurrent reservation cannot oversell the final inventory unit.
- Ledger entries balance, posted entries are immutable, corrections use reversals.
- Job retry/restart does not duplicate business effects.
- Database outage produces safe failure and recovery without false success.
- Consequential AI tool action is denied without authenticated scope and explicit confirmation.

## 4. Isolation and safety rules

- Work only on a dedicated branch: `poc/phase0-technical-validation`.
- Keep all experimental code under `experiments/poc/` with separate mobile and backend subdirectories. Do not create production app directories or merge POC dependencies into production defaults.
- Do not merge this branch into `main` without a separate Project Lead review and explicit decision.
- Use synthetic users, synthetic media, mock payment provider and disposable local development resources. Local PostgreSQL/Redis containers are permitted for experiments.
- No real customer data, live payment, wallet funding, custody, escrow, seller payout, production database, production service, production credential or real provider secret.
- No Railway, Neon, Cloudflare R2 or other paid/cloud resource provisioning under this authorization. Any cloud test resource requires a separate cost/security approval.
- Never commit secrets. Use local ignored environment files and safe examples with placeholders.
- Do not copy source code from the old FYNX repository. It remains read-only reference material.
- Pin exact dependency/toolchain versions and commit lockfiles. Record OS/device, commands, environment assumptions and exact commit SHA.
- Do not claim a feature works based only on compilation. Provide automated test results and runtime evidence for the tested behavior.
- Stop and report immediately if the experiment requires real personal data, a live financial integration, elevated permissions, paid infrastructure or a production credential.

## 5. Required shared interfaces and coordination

Before comparative scoring:
- Product/UX supplies the versioned critical journey/task script and expected route/back behavior.
- Architecture records the API/data contracts needed by the experiment and flags any mismatch; it must not silently redefine product behavior.
- Project Lead resolves conflicts and records accepted shared contracts.
- Both mobile candidates use equivalent mock API behavior and equivalent test data.
- Backend experiments remain independently runnable and do not depend on either mobile candidate.

## 6. Professional engineering evidence added to DEC-025

The POC must also provide evidence against the governing Professional Engineering Standard, within the isolated scope:
- Demonstrate enforced module boundaries and dependency direction; include at least one automated architecture/boundary check or explain why it is not feasible in the spike.
- Demonstrate backward-compatible API/contract evolution with a versioned or additive change and a compatibility test.
- Demonstrate a safe database migration using an expand/migrate/contract sequence (or a clearly documented equivalent miniature proof), including rollback/forward-recovery reasoning. Do not perform destructive production-style migrations.
- Test retry, idempotency, timeout, partial failure, worker crash/restart and dependency outage without duplicate business effects or false success.
- Emit structured, correlated logs and basic metrics for critical flows; prove sensitive values are redacted and document how failures would be diagnosed.
- Include reproducible CI checks for formatting/lint, static/type checks, unit/integration tests, builds and dependency/security scanning where practical. Explicitly list any unavailable scanner or platform check.
- Record a small workload model and baseline for critical API/worker operations; report methodology and limitations rather than inventing scale claims.
- Include a concise threat model and operational runbook for the spike's critical paths, including recovery and data-integrity checks.

These additions do not expand DEC-025 into production authorization or permit cloud provisioning, real user data or live financial operations.

## 7. Evidence and acceptance

The handoff must include:
- Exact branch and commit SHA.
- Exact versions of Node, package manager, Expo/React Native, Flutter/Dart, NestJS and database/queue dependencies.
- Reproducible setup and build commands.
- CI workflow links and clean build results; aim for three consecutive clean builds per supported platform.
- Automated test results for every listed security/data-integrity gate.
- Device/OS matrix, screenshots or recordings where useful, performance observations and measurement method.
- Queue benchmark workload, environment, raw measurements and limitations.
- Known defects, unsupported scenarios and failed tests; no hiding failures in a weighted score.
- Recommendation with trade-offs. A weighted score cannot override any critical security, privacy, accessibility, build or data-integrity failure.

Hard gates include 100% pass of agreed critical navigation/back tests, zero unauthorized access after revocation, no critical reproducible crash, no critical clipping at 200% text scaling, authenticated/recoverable media upload, no duplicate messages after reconnect, and three consecutive clean builds per supported platform. If a gate cannot be tested in the isolated environment, mark it unverified rather than passing it.

## 7. Explicitly not approved

This decision does not authorize:
- Production application implementation or production service provisioning.
- A final React Native/Expo, Flutter, NestJS, Fastify, queue or database architecture decision.
- Final navigation, launch market, release scope, age policy or E2EE policy decisions.
- Live payment, wallet transfer, stored value, custody, escrow, split settlement or payouts.
- Production AI provider integrations or real user-data processing.
- Merging experimental code into `main`.

## 8. Completion and next gate

The POC owner must deliver a complete technical report and a clean handoff to the Project Lead. The Project Lead will review actual diffs, exact commit evidence, test results, defects and cross-workstream compatibility. Only then may the Project Lead record a recommended/approved production architecture in canonical documents.

**Original authorization status:** POC AUTHORIZED TO START under DEC-025. Phase 0 was subsequently closed with bounded GO under DEC-040 on 2026-12-09; this document remains the historical isolation and safety boundary for that POC and does not authorize new Phase 1/production work. Phase 1 is active; Phase 2 production implementation remains NOT AUTHORIZED.
