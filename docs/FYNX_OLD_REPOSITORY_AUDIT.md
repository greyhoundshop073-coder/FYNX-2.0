# FYNX 2.0 — Initial Old Repository Audit
Repository: `greyhoundshop073-coder/FYNX` (public; default branch main). This is a document/configuration audit, not a complete source or runtime certification.

## Confirmed from inspected files
- README describes social/everyday app, AI, private messaging, friends, Stories, groups, money tools, planning, safety and personalization.
- AGENTS.md and reference implementation standard require inspect-before-code, measured layout, real functionality, runtime screenshots, interaction/regression testing and honest reporting.
- FYNX_BUILD_PLAN.md documents social profiles/follows, chat/groups, camera/media, marketplace protected orders, notifications, trust/safety, admin and AI flows.
- Old build plan records authenticated AI assistant conversations, attachments and voice/realtime transport.
- That plan excludes AI image/video generation while mentioning AI creation assistance and AI photo editor; resolve conflict for AI Studio.
- Build plan marks some integration certification complete but leaves authenticated visual certification and other runtime/release checks pending.
- Master execution checklist still has uncompleted Home, social, messaging, marketplace, camera/media and release checks. Reconcile contradictory checklists.
- Global readiness document covers locale/currency, realtime, media, privacy, weak networks and observability.
- Android app is Kotlin/Jetpack Compose (compileSdk 36, minSdk 26, Java 17) with CameraX, Firebase Messaging and WebRTC dependencies.
- Backend package is Node.js ESM using Express, PostgreSQL, WebSockets and AWS S3 SDK.

## Risks
1. Different checklists report different completion states; verify against source, CI and runtime.
2. Marketplace protected-order docs do not prove complete buyer/seller/shipping/dispute flows.
3. AI Studio/image/video scope is ambiguous.
4. Public old repo needs secret, deployment and IP review before reuse.
5. Railway/Neon/R2 resources must be verified for ownership/environment/data boundaries before reuse.

## Reuse policy
Reuse requirements only after reconciliation; backend contracts/business logic only after code/security/tests; assets only after ownership/licensing/quality review. Do not copy old UI layout or incomplete components. Do not modify old repository.

## Next audit
Map source screens to APIs/tables/permissions/analytics/tests; inspect marketplace escrow/webhooks, AI/Studio/privacy, auth/session/deletion, CI history and latest main status; run controlled build/runtime journeys without altering old production state.
