# FYNX 2.0 — Initial Old Repository Audit
Repository: `greyhoundshop073-coder/FYNX` (public; default branch main). This is a document/configuration audit, not a complete source or runtime certification.

## Confirmed from inspected files
- README describes social/everyday app, AI, private messaging, friends, Stories, groups, money tools, planning, safety and personalization.
- AGENTS.md and reference implementation standard require inspect-before-code, measured layout, real functionality, runtime screenshots, interaction/regression testing and honest reporting.
- FYNX_BUILD_PLAN.md documents social profiles/follows, chat/groups, camera/media, marketplace protected orders, notifications, trust/safety, admin and AI flows.
- Old build plan records authenticated AI assistant conversations, attachments and voice/realtime transport.
- Source inspection found persistent AI conversation create/list/load/delete, authenticated image attachment handling, bounded history, a strict allowlisted tool registry, user-scoped data access, confirmation-gated message sending and server-side provider credentials.
- The old AI security verifier asserts that payment/refund/purchase/transfer/delete/settings actions are unavailable as AI writes, and checks abuse limits and authenticated realtime tool execution. These are source/verifier findings, not independent runtime certification.
- The old Android AI panel contains a Money Planner shortcut. That shortcut is explicitly not carried into FYNX 2.0 initial scope because Money Planner was excluded; Wallet remains separate.
- That plan excludes AI image/video generation while mentioning AI creation assistance and AI photo editor; resolve conflict for AI Studio.
- Build plan marks some integration certification complete but leaves authenticated visual certification and other runtime/release checks pending.
- Master execution checklist still has uncompleted Home, social, messaging, marketplace, camera/media and release checks. Reconcile contradictory checklists.
- Global readiness document covers locale/currency, realtime, media, privacy, weak networks and observability.
- Android app is Kotlin/Jetpack Compose (compileSdk 36, minSdk 26, Java 17) with CameraX, Firebase Messaging and WebRTC dependencies.
- The old app shell has five bottom tabs: Home, Chat, Friends, Marketplace and More. Calls, Stories, Groups, AI, Seller Center and Advertising are secondary routes. Marketplace is directly accessible; the broader route hierarchy and discoverability still need a journey audit.
- Backend package is Node.js ESM using Express, PostgreSQL, WebSockets and AWS S3 SDK.
- The old marketplace master architecture defines one canonical product identity shared across Marketplace, optional Home feed posts, business profiles, ads, buyer orders, reviews, seller chat, inventory and analytics.
- It specifies a protected buyer journey: payment, held funds, seller fulfillment, buyer inspection/confirmation and payout eligibility; disputes freeze payout/refund until authorized resolution.
- It details fee decomposition and order fee snapshots, inventory reservation/expiry, separate delivery and pickup handover, provider webhooks, refund/transfer reconciliation, seller payout controls and product/business/post advertising.
- Paystack is named in the old architecture as payment/transfer rail, but the document explicitly requires validating live custody/settlement against provider capability and Nigerian regulation. This is not approval to reuse Paystack or launch live money in FYNX 2.0.
- Source search located dedicated marketplace lifecycle/security verifier scripts and Android marketplace UI code. Their presence is evidence of implementation artifacts, not proof every scenario passes on-device.
- The old repository latest inspected main commit is ccfb41b726f2ebc722ee94f92379065c465a8073 (Cloudflare R2 EU jurisdiction endpoint). Five associated push workflows reported completed/success at inspection time. This is a snapshot, not a guarantee of current CI or app runtime correctness.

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
