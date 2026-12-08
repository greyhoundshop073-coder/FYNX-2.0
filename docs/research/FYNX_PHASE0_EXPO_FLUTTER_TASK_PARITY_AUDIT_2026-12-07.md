# FYNX 2.0 — Expo / Flutter Shared Task-Lab Parity Audit

**Date:** 2026-12-07  
**Status:** YELLOW — source-level parity review; device/user acceptance not performed  
**Inputs:** Product/UX PUX-P0-04 task script; PR #4 technical POC mobile source at `5a8553ab4de32e8684766d08a80db356fd264cef`

> This audit checks whether the two experimental clients expose the same scripted task IDs and broad task intent. It is not a usability study, native-device test, framework recommendation or production acceptance.

## 1. Result

Both experimental clients contain all twelve shared task identifiers, TASK-01 through TASK-12, with matching task titles:

| Task | Shared intent | Source-level presence |
|---|---|---|
| 01 | Sign in and recover session | Expo + Flutter |
| 02 | Navigate to another profile and return | Expo + Flutter |
| 03 | Edit own profile and recover save | Expo + Flutter |
| 04 | Select media, preview and recover upload | Expo + Flutter |
| 05 | Create and publish a social post | Expo + Flutter |
| 06 | Message, reconnect and deduplicate | Expo + Flutter |
| 07 | Open a notification deep link | Expo + Flutter |
| 08 | Switch personal/business identity | Expo + Flutter |
| 09 | Product detail and contextual seller chat | Expo + Flutter |
| 10 | Atomic inventory reservation under contention | Expo + Flutter |
| 11 | Permission denial and revoked access | Expo + Flutter |
| 12 | Large text and accessible responsive controls | Expo + Flutter |

This confirms task-ID/title coverage in source, not equivalent task completion or equal implementation depth.

## 2. Important parity limitations

1. **Local mock behavior:** Both apps explicitly identify themselves as local deterministic task labs. Their session, profile, post, media and message interactions are predominantly client-side state simulations, not end-to-end flows against the NestJS API.
2. **Task 10 is not a mobile interaction:** Inventory contention is represented by explanatory text in the mobile task lab. The actual contention/idempotency proof runs separately in PostgreSQL integration tests. Do not score this as a mobile task completed by either framework.
3. **Media is simulated:** Selecting a fixture, preview, upload, interruption and retry are represented in local state. Actual OS photo picker/camera permission, signed upload, object storage, cancellation and cross-device recovery remain unverified.
4. **Messaging is simulated in the clients:** Local message IDs and duplicate-event suppression do not prove server-backed send, WebSocket delivery, outbox dispatch, push, multi-device sync or real offline queue behavior.
5. **Deep links are simulated:** Buttons mutate an in-memory route stack. Actual Android/iOS intent/universal-link registration, cold-start OS delivery, warm-start delivery and malformed-link handling remain unverified.
6. **Navigation parity is limited:** Both task labs expose a local route stack and a Back action. This does not prove framework-native navigation behavior, Android system-back integration, iOS gestures, nested tab-state retention or restoration after process death.
7. **Accessibility evidence is incomplete:** The clients expose accessibility labels/roles and a large-text toggle in source, but no screen-reader audit, real OS font scaling, keyboard/focus test, contrast audit or compact-device test has been recorded.
8. **Task-lab UI is not a production screen specification:** A single scrollable task runner is a test harness, not the proposed FYNX screen hierarchy or approved navigation shell.

## 3. What CI currently proves

For the reviewed PR #4 head, workflow run [47707759246](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47707759246) completed with all four jobs successful: backend, Expo, Flutter and PostgreSQL/Redis.

The recorded checks include Expo TypeScript and Android JavaScript bundle export, and Flutter static analysis/widget tests. These are useful automated checks. They are not native release builds, physical-device testing or proof that the twelve tasks pass end-to-end.

## 4. Required next parity work

Before using this POC to recommend a production mobile framework:

- Replace task-lab-only state mutations for selected critical tasks with equivalent calls to the same mock/backend API contract in both clients.
- Execute the same twelve tasks in the same order with the same fixtures and record per-task pass/fail, evidence, device, OS, app build and exact commit.
- Add native deep-link registration and test cold/warm start, invalid/deleted target and safe return behavior.
- Add real platform media selection and a shared authenticated test-upload contract with retry/cancel behavior.
- Add server-backed messaging send/history/reconnect for both clients; explicitly mark WebSocket/push as unimplemented until delivered and tested.
- Test Android system back, iOS back gesture, nested navigation and process recreation on physical or supported emulated devices.
- Run screen reader, 200% OS text scaling, keyboard/focus, contrast, compact-width and expanded-layout checks.
- Keep UX shell comparison (five tabs versus six tabs) separate from the Expo-versus-Flutter framework score; it is a distinct Product/UX question.

## 5. Recommendation and guardrail

**Do not select Expo or Flutter from the current task-lab source or CI pass alone.** The current evidence shows that both candidates can host a twelve-task synthetic harness and pass their configured automated checks. The deciding comparative evidence—equivalent API-backed journeys, native behavior, accessibility and device results—has not yet been collected.

Product/UX owns task wording and expected user outcomes. Architecture owns technical instrumentation and reproducible measurements. Project Lead alone approves the final framework and closes Phase 0.
