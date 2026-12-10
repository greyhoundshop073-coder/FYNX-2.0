# P1-005-E — Architecture decision recommendation and evidence exit plan

**Task:** FYNX-P1-005 · **Phase:** Phase 1 — Product Blueprint and Architecture Lock  
**Status:** COMPLETE AS A TECHNICAL RECOMMENDATION; ADR approval remains a Project Lead / Project Owner decision  
**Authority:** P1-005-A (ADR definitions), P1-005-D (Phase 0 evidence), P1-005-B (data/API contracts)  
**Boundary:** This memo does not approve a vendor, framework, provider, production deployment, or Phase 2.

## 1. Executive recommendation

Use a **TypeScript modular monolith with a separate worker and PostgreSQL as the system of record**. Reuse the existing NestJS + PostgreSQL + Redis POC as the backend evidence baseline. Do not replace it with the currently proposed Fastify + Zod + Drizzle stack without a direct comparison: the Phase 0 POC did not test that alternative. The Project Owner has selected **Expo + React Native + TypeScript** under DEC-041 / ADR-041; this selection is a product direction decision, not a claim that comparative POC testing is complete. Keep the focused Expo/native dependency, Android/iOS build, navigation, media, messaging, notification, accessibility/localization and performance gates explicit. Keep media, push, secrets, backup/restore and production observability as explicit evidence gates.

This is the lowest-rework path because it builds on code and CI that actually ran, preserves the agreed module boundaries, and avoids treating an untested alternative as a proven improvement.

## 2. Decision-by-decision recommendation

| ADR | Recommendation | Evidence position | Required disposition |
|---|---|---|---|
| ADR-001 Mobile framework | **Expo + React Native + TypeScript selected by the Project Owner (DEC-041 / ADR-041).** Flutter is not the current product direction. | Phase 0 provides configured build and partial task/API evidence; it does not prove all TASK-01–TASK-12 journeys, equivalent performance, full accessibility or production readiness. | **FOCUSED ACCEPTANCE GATE.** Validate Expo native dependencies and Android/iOS builds, navigation/deep links/system Back, media picker/upload/recovery, messaging/realtime, notifications, accessibility/localization, performance and process restoration. The Owner's OPPO A5 physical pass remains Owner-owned. Do not reopen Flutter absent new material evidence or a new Owner decision. |
| ADR-002 Backend framework | Prefer the existing **NestJS POC** as the starting candidate. Do not adopt Fastify + Zod + Drizzle as though tested. | The POC pins NestJS 11.1.6 and @nestjs/platform-express 11.1.6; its bootstrap uses the default Express adapter. E1/E2/E4 ran this stack with PostgreSQL/Redis and real integration/security suites. It does not validate Fastify + Zod + Drizzle. | **LEAD/OWNER DECISION.** Accept the evidence-backed NestJS baseline or authorize a bounded comparison. If upgrading NestJS, benchmark its supported HTTP adapters against representative FYNX routes rather than relying on generic microbenchmarks. |
| ADR-003 Worker / jobs | Keep durable work intent in the PostgreSQL outbox; keep dispatch behind a worker adapter. | Retry, claims, leases, crash-window recovery, heartbeat, poison handling, replay and retention have POC evidence; production alert/capacity evidence is absent. | Select the queue adapter only after recording the POC comparison criteria and operational ownership. Preserve idempotent consumers and outbox replay. |
| ADR-004 Database | PostgreSQL is the recommended system of record. | PostgreSQL 17.6 schema, constraints, stock ledger and contention tests are recorded. | Accept as baseline; production sizing and full migration coverage remain later operational gates. |
| ADR-005 Module boundaries | Retain the 15-module, layered modular-monolith contract in P1-005-D §8. | Permitted and forbidden edges are documented; 32 forbidden-edge checks are recorded. | Accept the boundary contract; add import/DI graph enforcement before production implementation. |
| ADR-006 API | Keep versioned /v1 HTTP contracts, schema validation, cursor pagination and explicit idempotency for retried mutations. | Versioned POC routes exist; public contract tests are absent. | Add contract tests and compatibility checks before public release. |
| ADR-007 Realtime | Persist messages and authorization decisions first; treat WebSocket as delivery transport, not the source of truth. | Persistence, membership authorization, idempotency and cursor catch-up are evidenced; WebSocket, push and multi-device sync are not. | Keep reconnect/cursor catch-up as the correctness path; prove live transport and multi-device behaviour before enabling. |
| ADR-008 Media | Do not select or enable a production media pipeline yet. | Picker, signed upload, processing, deletion and recovery were simulated or absent. | **BLOCKED BY EVIDENCE.** Run a bounded synthetic upload/processing/deletion experiment before selecting storage or processing vendors. |
| ADR-009 Search / cache / notifications | Start with PostgreSQL-backed catalogue search and event-fed projections; keep push delivery disabled until verified. | Trigram search, outbox, Redis rate counters and notification targets have partial evidence; universal search, cache invalidation, push and full preferences do not. | Specify freshness/consistency targets, test invalidation and delivery retries, then choose cache/push components. |
| ADR-010 Authentication | Retain the POC's hashed-token, rotation, revocation and resource-authorization controls. | Strongest evidence set; a TOCTOU authorization defect was fixed and regression-tested. | Carry the regression tests forward; close sliding idle timeout and production key custody before release. |
| ADR-011 Migration / recovery | Use versioned, transactional, idempotent migrations with an explicit owner per module. | Selected migration paths exist; complete coverage, rollback rehearsal and backup/WAL restore are unverified. | **EVIDENCE GATE.** Produce a restore rehearsal with measured RPO/RTO and a rollback test before production. |
| ADR-012 Environments / secrets | Require separate dev/test/staging/production boundaries, managed secrets, least privilege and rotation; never commit secrets. | No environment/secret-management experiment exists. | **EVIDENCE GATE.** Prove deployment configuration and secret rotation in a non-production environment. |
| ADR-013 Observability | Standardize request/correlation IDs, structured redacted logs, metrics, traces, actionable alerts and SLOs. | Request-ID logs and dead-letter operations exist; metrics, traces, alert delivery and SLO dashboards are incomplete. | **EVIDENCE GATE.** Demonstrate one end-to-end trace and alert from a synthetic failure through on-call handling. |
| ADR-014 CI/CD | Require immutable build artifacts, automated gates, signed/promoted releases and tested rollback. | Multi-job CI exists; signing, promotion and rollback controls are not evidenced. | Keep CI as a release gate; add artifact provenance, environment promotion and rollback evidence before production. |

## 3. Coherent baseline (proposed, not approved)

- **Application shape:** modular monolith; separate worker process; no premature microservices.
- **Backend candidate:** existing NestJS POC, subject to Lead/Owner acceptance.
- **Data:** PostgreSQL as authoritative state; Redis only for explicitly ephemeral/derived concerns, never as the sole record of orders, messages, inventory or financial state.
- **Durability:** transactional outbox for asynchronous work; idempotent consumers; retry, dead-letter and replay operations.
- **Boundaries:** module-owned tables and the permitted dependency edges in P1-005-D §8; no cross-module writes.
- **Mobile:** Expo + React Native + TypeScript is the Owner-selected direction under DEC-041 / ADR-041. This is not a performance-comparison claim; focused acceptance gates remain before Phase 2.
- **Money:** wallet, custody, escrow, funding, withdrawal, payout and payment execution remain disabled under DEC-020 until applicable approvals exist.

## 4. Exact remaining evidence gates

These are not missing Phase 1 documents. They are named experiments or approvals that cannot honestly be fabricated by documentation:

1. ADR-001: focused Expo acceptance across native dependencies, Android/iOS builds, navigation/deep links/system Back, media, messaging/realtime, notifications, accessibility/localization, performance and process restoration; physical OPPO A5 validation remains with the Project Owner. The comparative mobile POC remains PARTIAL and is not represented as proof of full journey parity.
2. ADR-002: written Lead/Owner selection of NestJS, or authorization and results of a direct Fastify comparison.
3. ADR-008: real synthetic OS-picker → signed upload → processing → retrieval → deletion/retry path.
4. ADR-011: full migration inventory, rollback rehearsal and backup/WAL restore with measured RPO/RTO.
5. ADR-012: non-production environment and managed-secret rotation demonstration.
6. ADR-013: metrics, trace propagation, alert delivery and a rehearsed response path.
7. ADR-014: artifact signing/provenance, promotion and rollback exercise.
8. ADR-003/006/007/009: close the specific production alert/load, public contract, WebSocket/push/multi-device, cache invalidation and notification-preference gaps in the table above.

## 5. Phase 1 completion boundary

The architecture workstream's **documentation and evidence reconciliation are complete**: the ADRs are classified, the evidence sources are indexed, the module contract is explicit, and this memo makes the recommended path and every remaining gate actionable. P1-005 must remain **PARTIAL** until the required technical experiments and decision authority are satisfied. This is deliberate accuracy, not unfinished writing.

No ADR is marked APPROVED by this memo. Phase 2 remains NOT AUTHORIZED.

## 6. Source-level platform and adapter investigation

The source-level inspection of the actual Phase 0 backend removes an ambiguity in the earlier evidence summary:

- The POC `experiments/poc/backend/package.json` pins `@nestjs/core` and `@nestjs/platform-express` to **11.1.6**.
- Its `src/main.ts` calls `NestFactory.create(AppModule, { rawBody: true })` without passing an adapter. Under NestJS defaults, the tested POC therefore uses the **Express adapter**. It is not evidence that the Fastify adapter, Nest's newer Node adapter, Fastify + Zod + Drizzle, or an alternative backend framework was tested.
- Current [NestJS HTTP adapter/performance documentation](https://docs.nestjs.com/techniques/performance) describes Express, Fastify and Node adapters; it recommends NodeAdapter from NestJS 12.3. Its published benchmark is a plain HTTP microbenchmark on Node 24, not a FYNX database-backed workload. Do not transfer that result to this POC or assume it predicts FYNX latency. If the backend is upgraded, compare adapters with the same FYNX auth, messaging, Marketplace and PostgreSQL routes and record p50/p95/p99 latency, throughput, CPU and error rate.
- [Expo's New Architecture guidance](https://docs.expo.dev/guides/new-architecture/) states that SDK 55+ runs only on React Native's New Architecture and recommends dependency compatibility checks (Expo Doctor / React Native Directory). This strengthens the mobile acceptance checklist: verify every required native dependency against the chosen SDK before locking the framework; it does not prove FYNX-specific performance.
- [Flutter's UI performance guidance](https://docs.flutter.dev/perf/ui-performance) requires profile-mode measurement because debug-mode performance is misleading; its frame timeline identifies the 16 ms budget for 60 Hz rendering. Use profile/release-equivalent conditions for both candidates and the same journey/data/device conditions.

**Result:** the backend recommendation is now narrower and more precise: keep the tested NestJS 11 + Express POC as the proven starting point; choose or upgrade the Nest HTTP adapter only after an apples-to-apples workload benchmark. The mobile framework remains evidence-gated because the current task-lab parity and build evidence is not a comparative runtime measurement.


## Owner decision amendment — 2026-12-10 (DEC-043 / DEC-044)

The Project Owner has now approved the Phase 2 starting architecture baseline: Expo + React Native + TypeScript; NestJS 11.1.6 with the tested default Express adapter; PostgreSQL as the durable source of truth; Redis for justified queue/cache/ephemeral or derived workloads; modular monolith plus separately deployed worker(s). This supersedes the earlier 'proposed, not approved' and 'Phase 2 remains NOT AUTHORIZED' statements above. The recommendation remains evidence-bound: no Fastify/Drizzle validation is claimed, and the comparative mobile POC remains PARTIAL. P1-005 remains PARTIAL until the focused native, media, migration/restore, secrets, observability, security and operational gates are evidenced. DEC-044 authorizes Phase 2 foundation implementation, not live financial activity or waiver of these gates.