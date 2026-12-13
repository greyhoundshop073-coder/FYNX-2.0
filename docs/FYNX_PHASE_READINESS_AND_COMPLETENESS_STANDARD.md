# FYNX 2.0 — Phase Readiness and Completeness Standard

**Document ID:** GOV-PHASE-GATE-001  
**Status:** Project Lead governing review procedure; applies to every phase (P0–P12)  
**Owner:** Project Lead / Control Tower  
**Purpose:** Prevent incomplete scope, missing dependencies, unsafe deferrals and false phase-completion claims.

This standard operationalizes the existing Professional Engineering Standard, roadmap, Master Specification, feature register, security rules, compliance register and collaboration rules. It does not replace them, change approved product scope, authorize implementation, or waive Owner/legal/provider gates.

## 1. Non-negotiable rule

Every phase receives two independent reviews:

1. **Readiness review before work:** Is the phase safe, sufficiently specified, dependency-ready, owned and testable?
2. **Acceptance review before closure:** Has the complete approved scope actually worked end to end, on the exact integrated candidate, with sufficient evidence?

A phase is not ready because its task list looks sensible. It is not complete because screens exist, code compiles, a demo works once, or a workflow is green.

The review must look for omitted work behind the visible feature: permissions, data lifecycle, abuse, failure recovery, operational ownership, legal/store rules, accessibility, compatibility, cost and user support.

## 2. Required source-of-truth review

At each phase opening and re-entry, inspect the current repository—not chat summaries—and reconcile:

- FYNX_READ_FIRST.md, AGENTS.md, collaboration and engineering delivery rules;
- docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md;
- Master Specification, Feature Register, release-scope matrix and Navigation/Screen Map;
- Roadmap, Decision Log, architecture decisions and phase-specific authorization;
- security/privacy/AI rules and compliance/platform rules;
- design system, screen/interaction specifications, route registry and relevant research;
- prior phase exit report, carry-forward register, unresolved defects and accepted exceptions;
- current branch graph, integration candidate, PR ownership, API/data/event contracts and exact-head CI.

Record the branch/ref and exact documents reviewed. If canonical sources disagree, stop the affected decision and reconcile through the Project Lead. Do not silently choose one.

## 3. Fourteen-dimension completeness review

For every feature and cross-cutting capability in the phase, assess all applicable dimensions. Use **PASS, FAIL, BLOCKED or N/A**. N/A requires a reason and approver; a blank is not N/A.

| Dimension | Questions that must be answered |
|---|---|
| 1. Product and user value | Which user problem/persona is served? Why now? What is explicitly out of scope? What does success look like? |
| 2. Journey and UX | Entry points, primary/alternate paths, permissions, validation, empty/loading/partial/error/offline/retry/success states, back/deep-link/state restoration, responsive layouts and content design? |
| 3. Feature traceability | Every approved Feature Register ID and relevant route/screen is mapped to tasks, implementation, tests and evidence? No ID silently disappears or duplicates? |
| 4. Domain and data | Authoritative owner, entities, constraints, lifecycle/state machine, concurrency, retention, deletion/export, audit, migration and recovery? |
| 5. API and integration contracts | Versioned request/response/event contracts, schema validation, idempotency, pagination, error semantics, timeouts, compatibility and ownership boundaries? |
| 6. Security and abuse | Threat model, authentication, object/function/property authorization, rate limits/quotas, anti-automation, input/file safety, least privilege, audit and adversarial tests? |
| 7. Privacy and consent | Data classification, purpose/legal basis, notice/consent, minimization, user rights, processors, cross-border transfers, retention, deletion, telemetry and privacy-safe defaults? |
| 8. Safety and trust | Reports, blocks, moderation, appeals, fraud/abuse cases, vulnerable-user/age risks, escalation, response ownership and evidence handling? |
| 9. Compliance and external dependencies | Applicable country, store, provider, SDK, IP/licensing and contractual requirements; source/date/owner; required approvals and server-side gates? |
| 10. Accessibility and inclusion | Screen readers/semantics, text scaling, contrast, touch targets, keyboard/focus where applicable, captions/alt text, reduced motion, localization and assistive technology? |
| 11. Reliability and performance | Bounded work, realistic workload, query/index plans, latency/resource budgets, offline/weak-network behavior, retries/backoff, duplicate/out-of-order events, overload and graceful degradation? |
| 12. Operations and support | Logs/metrics/traces, alerts, dashboards, runbooks, support/complaint handling, incident response, backups/restore, service owners, cost and vendor failure/exit? |
| 13. Verification and evidence | Unit, integration, contract, E2E, security, accessibility, visual, performance, resilience and regression tests; exact SHA, CI, device/runtime and reproducible evidence? |
| 14. Delivery and change control | Accountable owner, branch/file boundaries, dependencies, review, feature flags/kill switch, migration/rollback, compatibility, release notes and carry-forward/revisit trigger? |

For each dimension, record evidence—not a statement such as “covered”. A checklist item is PASS only when the required behavior and its verification are identifiable.

## 4. Required feature traceability record

Each feature/task must trace through:

**Feature ID → user problem/persona → entry point and route → end-to-end journey → UI states → domain rules/state machine → API/event contract → data ownership/schema → authorization/privacy → abuse/safety → analytics/notifications → failure/recovery → tests → exact evidence → owner/status.**

Use one canonical owner for each business rule and datum. Shared client/server contracts and file/module ownership must be settled before parallel work. Keep phase tasks atomic enough to assign and verify, but group dependent work into coherent vertical slices.

For old FYNX behavior, inspect source evidence and classify **ADOPT, ADAPT, REJECT or INVESTIGATE**. Do not treat old code or a visual reference as proof of correctness.

## 5. Stage gates

### Gate A — Phase intake and scope reconciliation
- Confirm active phase, authority, approved scope and explicit exclusions.
- Crosswalk every relevant feature ID, route, prior decision, old-app lesson and carry-forward item.
- Identify user journeys and critical outcomes; identify what must not be built in this phase.
- Record open decisions, risks, external dependencies and accountable owners.

### Gate B — Design and dependency readiness
- Complete the 14-dimension review for each feature and shared platform dependency.
- Approve domain boundaries, data ownership, state machines, API/event contracts and migration approach.
- Complete threat model, privacy/data-flow map, compliance applicability and accessibility review.
- Define test strategy, acceptance examples, environments, observability and failure/recovery behavior.
- Resolve critical blockers before implementation; do not let a UI-first build decide backend rules accidentally.

### Gate C — Implementation readiness
- Tasks have one owner, explicit files/modules, dependencies, acceptance criteria and evidence paths.
- Shared contracts are versioned and reviewed; branch ownership and integration order are clear.
- Required foundations/providers are available and verified, or affected capabilities are explicitly disabled and excluded from completion claims.
- CI, test data, secrets/environment controls and safe isolated test targets are ready.

### Gate D — Continuous vertical-slice verification
- Deliver one complete thin journey across UI, API, persistence, authorization and failure behavior before expanding breadth.
- Test negative and adversarial paths alongside the happy path.
- Re-run affected regression tests for every defect fix.
- Verify on supported emulators and representative physical devices; record any remaining device/assistive-technology gate.
- Review integration continuously; do not allow long-lived disconnected branches to accumulate.

### Gate E — Phase acceptance and exit
- Reconcile approved scope against implementation and tests; every ID is DONE, explicitly GATED/LATER, or formally changed by decision.
- Run full critical journeys on one exact integrated candidate SHA.
- Review exact-head CI, migration/recovery, security/privacy, accessibility, performance, resilience and operational evidence.
- Review defects, skipped tests, flaky tests, accepted risks, carry-forwards, support readiness and release restrictions.
- Project Lead issues GO / HOLD / NO-GO with evidence. Project Owner approval is required where roadmap/governance says so.

## 6. Defect and carry-forward rules

Every failed, missing or unverified requirement becomes a traceable item with:
- original phase/task/feature ID;
- severity and user/security/business impact;
- reproducible evidence and root cause (or explicit unknown);
- accountable owner and target;
- fix or mitigation and regression acceptance test;
- target phase/release gate, revisit date/trigger and decision authority.

A later phase must not quietly absorb an earlier-phase omission. Reopen the original task/phase when the requirement belongs there. A carry-forward is acceptable only if it cannot invalidate the next phase's safety, data integrity, architecture or acceptance; it must remain visible and have an owner and hard release gate where appropriate.

**No averaging rule:** a high-risk failure cannot be offset by many green checklist rows. Legal, child safety, privacy, security, financial integrity, data loss and core authorization failures are hard HOLDs.

## 7. Evidence and status vocabulary

- **PASS:** requirement implemented and verified with relevant evidence on the stated commit/device/environment.
- **FAIL:** behavior is incorrect or a required check failed.
- **BLOCKED:** cannot safely verify/complete because a named dependency or authority is missing.
- **N/A:** demonstrably outside scope, with rationale and approval; it remains traceable if future applicability changes.

Task status and phase status are separate. A specialist marking a task DONE does not close the phase. Pending, skipped, cancelled, stale-head, unrun or non-reproducible tests are not passes. A green compile or screenshot alone is never feature acceptance.

## 8. Cross-phase baseline controls

These controls are revisited in every phase, even when implementation ownership sits elsewhere:

- Identity, role, tenant/object authorization and server-side policy.
- Data minimization, consent, retention, export/deletion and privacy-safe telemetry.
- Abuse, safety, report/block/moderation and support ownership appropriate to exposed functionality.
- API compatibility, idempotency, concurrency, bounded resource consumption and rate limits.
- Approved visual-reference authority, route/screen mapping, shared design tokens, responsive states, exact-build screenshot comparison and representative device evidence; never substitute a prototype or a new unapproved visual direction.
- Accessibility, localization-ready strings, weak-network behavior and device lifecycle.
- Observability, incident response, backup/restore, rollback and dependency/provider failure.
- Third-party SDK/provider, IP/licensing, app-store and jurisdiction changes.
- Security regression, dependency/SBOM/license review and exact-commit evidence.

A requirement may be implemented in a later phase only if the earlier phase does not expose the risky capability prematurely. For example, a public UGC surface cannot launch with its required reporting, blocking, filtering and operational moderation merely deferred to a later admin phase.

## 9. Review output template

Every phase review must publish:

1. Phase, branch/ref, candidate SHA and review date.
2. Authority and scope (approved IDs, exclusions, dependencies).
3. Source documents and external standards checked, including version/date.
4. Feature-to-task traceability and the 14-dimension matrix.
5. Findings grouped as HARD HOLD, MUST ADD TO PHASE, CAN DEFER SAFELY, or OWNER/LEGAL/PROVIDER DECISION.
6. Root cause and impact for every gap.
7. Required changes to tasks, contracts, acceptance tests and documentation.
8. Exact owners, dependencies and evidence required.
9. GO / HOLD / NO-GO recommendation and rationale.
10. Carry-forward register with owner, target, release gate and revisit trigger.

## 10. Reference baselines

Apply risk-based, version-pinned controls; these are reference baselines, not certification claims:

- NIST SP 800-218 SSDF: https://csrc.nist.gov/pubs/sp/800/218/final
- OWASP ASVS 5.0.0 (web/backend): https://asvs.owasp.org/
- OWASP API Security Top 10: https://owasp.org/www-project-api-security/
- OWASP MASVS / MASTG (mobile): https://mas.owasp.org/MASVS/
- WCAG 2.2 and mobile application guidance: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/TR/wcag2mobile-22/
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Google Play Developer Program Policies and UGC policy: https://support.google.com/googleplay/android-developer/answer/18977446 and https://support.google.com/googleplay/android-developer/answer/9876937
- Nigeria Data Protection Act and NDPC Guidance: https://ndpc.gov.ng/

Recheck current versions and applicability at phase opening, major scope change and release. This standard reduces omissions; it does not guarantee defect-free software or replace qualified legal/security review.
