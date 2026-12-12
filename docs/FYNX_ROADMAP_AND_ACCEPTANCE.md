# FYNX 2.0 — Roadmap and Acceptance Gates

**Status:** The authoritative numbered lifecycle is `docs/FYNX_ROADMAP.md`. This document is retained as a short acceptance reference; it is not a second phase plan or competing 16-step sequence.

## Canonical delivery sequence

Use the approved phase and task IDs in `docs/FYNX_ROADMAP.md`. The supporting research and feature crosswalk are in `docs/research/FYNX_PHASED_DELIVERY_STRUCTURE_AUDIT.md`.

DEC-029 and the Phase 0–12 structure are approved by the Project Owner. **Phase state per DEC-044 (2026-12-10): Phase 0 is CLOSED; Phase 1 is CLOSED — ACCEPTED WITH CARRY-FORWARD GATES; Phase 2 — Core Platform Foundation is ACTIVE — OWNER AUTHORIZED.** DEC-025 remains the historical Phase 0 technical POC authorization. Phase 2 is bounded by its execution plan and does not authorize production deployment, paid resource provisioning, production credentials, real customer data, live financial operations or merge to `main`.

## Feature acceptance — mandatory for every feature

A feature is complete only when all applicable items are evidenced on the exact commit:

1. Approved user problem, persona, entry point, complete primary/alternate journey and acceptance criteria.
2. Canonical screen/route placement, forward/back/deep-link behavior and state restoration.
3. Real client, API, domain, persistence and authorized backend behavior; no fake or disconnected controls.
4. Server-side identity, role, ownership, privacy, consent, retention/deletion and audit behavior.
5. Loading, empty, partial, error, retry, offline/stale, permission-denied, disabled and success states as applicable.
6. Abuse, concurrency, idempotency, duplicate, timeout, provider-failure and recovery cases.
7. Unit, integration, contract, regression, security and risk-appropriate end-to-end tests.
8. Responsive layout, accessibility, localization and exact-build visual/device evidence.
9. Analytics, notifications, observability, support/runbook and migration/compatibility artifacts where applicable.
10. Old FYNX evidence classified ADOPT / ADAPT / REJECT / INVESTIGATE where relevant.
11. Exact commit SHA, CI workflow URLs, tested environment/device, known defects and limitations.
12. Dashboard update and phase/task record.

## Phase exit acceptance

A phase is not DONE because code or documents have been pushed. Every mandatory phase task must be DONE with reviewable evidence; required checks must pass on the exact commit; unresolved critical/high risks must be resolved or explicitly approved within the current release boundary; the Project Lead must complete the evidence review; and the Project Owner must approve GO.

Failed, skipped, missing, pending or untested mandatory checks are not passes. If later work reveals a missed earlier-phase requirement, formally reopen that phase and rerun the affected gates.

## Release acceptance

Before Phase 11 release approval, critical journeys must pass end to end; security/privacy/dependency review must be complete; device, accessibility, performance and recovery gates must be satisfied; backups/restore, monitoring/alerts and incident processes must be tested; privacy/terms/support/data deletion/export must match actual behavior; provider and app-store requirements for the selected release scope must be satisfied; and rollback/kill-switch readiness must be demonstrated.

**Important:** live Wallet, protected funds/escrow, Marketplace checkout, refunds, seller payouts and other regulated capabilities remain disabled until the selected jurisdiction, legal model and provider approvals are documented. A mock or sandbox test is not live-money readiness.
