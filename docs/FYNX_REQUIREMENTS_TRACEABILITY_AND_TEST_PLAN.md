# FYNX 2.0 — Requirements Traceability and Test Plan

**Document ID:** QA-001  
**Status:** Phase 1 test blueprint standard — traceability matrix and test cases to be populated  
**Version:** 0.1 · 2026-12-11  
**Purpose:** Make every requirement traceable to implementation and objective evidence, and prevent “looks finished” or green compilation from being treated as feature completion.

## 1. Traceability chain

Every approved requirement must trace through:

Feature Register ID → SRS requirement ID → persona/journey → route/screen/component ID → API operation/event → domain/data owner → permission/security control → test case → exact commit/build/device/environment evidence.

A requirement may map to multiple downstream artifacts. Every link must be real and current. Missing links are visible gaps, not silently assumed coverage. Deferred/gated features remain in the matrix with their gate and must not be reported as implemented.

## 2. Verification levels

| Level | Purpose | Minimum evidence |
|---|---|---|
| Static/format/lint/type | Catch structural and maintainability defects | Exact command, tool version, exit status and CI run. |
| Unit | Domain rules, reducers, validators and calculations | Deterministic test and coverage of boundary cases. |
| Component/UI | Layout, states, accessibility semantics and interactions | Component test plus screenshot where visual. |
| API/contract | Request/response, authorization and schema compatibility | OpenAPI validation and contract tests. |
| Integration | Database, queue, storage, push and provider adapters | Isolated environment, controlled fixtures and failure injection. |
| End-to-end | Complete user journeys across client/backend | Repeatable scenario and persisted authoritative state. |
| Security/privacy | Abuse, access-control, leakage, threat mitigations | Negative tests, security review and evidence. |
| Accessibility | Screen reader, focus, text scaling, contrast, touch targets | Manual and automated checks on supported platforms. |
| Performance/reliability | Latency, scrolling, upload, reconnect, load and recovery | Measured device/network/workload with approved target. |
| Device/runtime | Actual app behavior on supported device classes | Build SHA, OS/device, screen size, density, font scale, screenshots/video and result. |
| Release/operations | Deploy, observe, rollback, backup/restore and incident readiness | Staging evidence, runbook execution and approval. |

## 3. Test design rules

For every feature, include:
- Happy path and alternate valid paths.
- Empty, loading, stale, offline, timeout, server error and retry states.
- Invalid input, unauthorized user, wrong tenant/shop, blocked/restricted account and deleted/unavailable target.
- Duplicate tap/request, replay, concurrent update and app restart where applicable.
- Accessibility and localization/text expansion.
- Abuse, rate limit and moderation behavior for user-generated content.
- Data persistence and cross-surface consistency.
- Backward compatibility and migration behavior for schema/API changes.

Financial/order tests additionally cover duplicate callbacks, amount/currency mismatch, replay, partial failure, reconciliation, inventory race, refund/payout conflict, dispute pause, ledger invariants and compensating actions. Use sandbox/test fixtures only unless separately authorized.

## 4. Visual regression and screen fidelity

A visual screen is accepted only when:
1. The exact reference image/version and target route are identified.
2. The reference's visible hierarchy, alignment, content order and control placement are mapped to component IDs.
3. A responsive layout rule explains how the design adapts rather than hard-coding screenshot coordinates.
4. Screenshots are captured at defined device/window classes and compared against the reference and design tokens.
5. Critical controls are visible, reachable and not clipped/covered by keyboard, system bars, gesture insets or bottom navigation.
6. Dynamic text, long labels, localization, empty/error states and accessibility settings are reviewed.
7. Any intentional difference from the reference is recorded with reason and approval.

Screenshot evidence must include device/model, OS, viewport dimensions, density/window class, font scale, locale, theme, app build SHA and capture date. A screenshot from an emulator does not prove behavior on every physical device.

## 5. Device and network coverage

Maintain a supported-device matrix from actual POC findings and intended audience. At minimum validate:
- compact Android handset, representative mid-range Android handset and a larger Android/window class;
- supported iPhone classes if iOS is in the approved release target;
- small/large font scale and screen-reader mode;
- stable Wi-Fi, typical mobile data, high latency, packet loss, intermittent connection and offline recovery.

The user's OPPO A5 reference device must be included in visual/runtime validation when available; do not infer its exact viewport or OS capability from a model label alone. Record exact device model, OS version, resolution/density and build.

## 6. Test case format

Each test case includes ID, linked requirement IDs, feature/route, preconditions/fixture, actor/role, steps, expected UI result, expected API/data result, security assertion, cleanup, automation level, environment, owner and status. Failures must link to defects and regression tests.

## 7. Evidence and completion gate

A task report must identify exact repository, branch, commit SHA, app build SHA, environment, test commands, CI run/job, passed/failed/skipped/not-run counts, device screenshots and unresolved defects. No skipped or unavailable mandatory test is silently counted as passed. A documentation-only governance check is not an application runtime test.

A feature is VERIFIED only when all required acceptance tests pass on the exact candidate commit/build and the Project Lead accepts the evidence. Release readiness additionally requires security, compliance, accessibility, performance, operational, support and rollback gates.

## 8. Required Phase 1 outputs

- Requirement traceability matrix covering all 81 existing Feature Register IDs and all approved SRS requirements.
- Test strategy and critical-journey catalogue.
- Test case templates and initial high-risk scenarios.
- Visual regression/device matrix.
- API/contract/security/accessibility test mapping.
- Explicit test ownership and evidence retention rules.
