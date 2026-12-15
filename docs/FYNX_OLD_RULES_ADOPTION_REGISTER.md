# FYNX 2.0 — Old Rules Adoption Register
Date: 2026-12-06
Source repository: greyhoundshop073-coder/FYNX, main, inspected source commit ccfb41b726f2ebc722ee94f92379065c465a8073.
Purpose: retain important lessons and product rules from the old FYNX project without importing instructions that conflict with the approved fresh-start FYNX 2.0 decision.

## Adopted as FYNX 2.0 governing rules
| Old source | Important rule carried forward | FYNX 2.0 destination |
|---|---|---|
| AGENTS.md | Inspect parent components, measure references, define criteria, test actual app, compare exact-build screenshots, report honestly | FYNX_ENGINEERING_AND_DELIVERY_RULES.md |
| REFERENCE_TO_IMPLEMENTATION_STANDARD.md | Whole-layout planning, real controls, responsive/accessibility checks, automated tests, runtime verification and no unsupported completion claims | FYNX_ENGINEERING_AND_DELIVERY_RULES.md |
| FYNX_REALITY_AUDIT_CODEX_INSTRUCTIONS.md | Trace full user journeys, investigate before/after push, fix root causes, no fake data, backend authority, navigation is part of feature, RED stops sequence | FYNX_ENGINEERING_AND_DELIVERY_RULES.md |
| FYNX_NAVIGATION_VISUAL_CONTINUITY_RULES.md | Predictable back, restore previous state, safe insets, z-order/touch checks, theme consistency, error/retry states | FYNX_UI_NAVIGATION_INTERACTION_RULES.md |
| interaction-positioning-rules.md | Home Create = Post/Status/Marketplace; Status is separate temporary-sharing flow; chat composer-first; profile/privacy rules; marketplace listings distinct from normal posts; shared camera flow; exact deep-link destination | FYNX_UI_NAVIGATION_INTERACTION_RULES.md |
| FYNX_MASTER_UI_GUIDELINES.md | Coherent FYNX visual identity, consistent tokens, native screen family, no fake data, all screen states | Adapted in FYNX_DESIGN_SYSTEM.md and FYNX_UI_NAVIGATION_INTERACTION_RULES.md |
| FYNX_SECURITY_REVIEW.md | Secrets, authenticated transport, backend authorization, validated input/media, private data protection, secure local storage, TLS, dependency review and safe errors | FYNX_SECURITY_PRIVACY_AI_RULES.md |
| FYNX_AI_EXTENSION_CONTRACT.md | Authenticated backend boundary, server-side providers, one capability registry, READ/DISCOVER/PREPARE/EXECUTE/MEDIA/REALTIME, confirmation gates, scoped tools, mocked provider/security tests | FYNX_SECURITY_PRIVACY_AI_RULES.md and FYNX_AI_SPECIFICATION.md |
| FYNX_MARKETPLACE_MASTER_ARCHITECTURE.md | Canonical product identity; protected transaction; distinct order/payment/escrow/inventory/fulfillment/dispute/payout state; fee snapshots; webhook verification/idempotency; audit/reconciliation; role-based admin | FYNX_MARKETPLACE_PRODUCT_EXPERIENCE.md and FYNX_SECURITY_PRIVACY_AI_RULES.md |

## Adapted rather than copied verbatim
- Old FYNX UI was based on dark navy/blue-black surfaces and blue/purple accents. FYNX 2.0 has a newer agreed clean premium mirror-glass direction. Keep the old palette as brand-reference material only; do not copy old screens or create a second design system.
- Old implementation guidance preferred preserving existing old app code. FYNX 2.0 is deliberately a fresh start. Old code is evidence/reference only; reuse an asset, contract or algorithm only after inspection, licensing/security review and explicit approval.
- Old reality audit was Android APK-centric. FYNX 2.0 targets Android and iOS; retain real-device evidence but apply platform-specific build, accessibility, navigation and release checks to both.
- Old source refers to Paystack. This is historical architecture, not a confirmed FYNX 2.0 payment provider or permission to launch escrow/custody. Reassess provider/legal requirements for the launch country.
- Old source included Money Planner and daily planning. These are explicitly excluded from FYNX 2.0 initial scope; Wallet is not excluded.
- Old source contains old AI implementation details/providers. Reuse architecture concepts only; providers, models, credentials, cost, data processing and retention require fresh review.

## Explicitly not carried forward as universal rules
- Do not rebuild FYNX / continue the existing Android app — conflicts with the user's fresh-start FYNX 2.0 decision.
- Old release-stage assumptions, old payment-provider choice, old branch/commit instructions, and old Android-only acceptance checklist — replaced by FYNX 2.0 decisions.
- Any instruction that would prevent correcting a verified defect, changing a proposed design after measured testing, or making an approved architecture decision.

## Source files inspected
- AGENTS.md
- REFERENCE_TO_IMPLEMENTATION_STANDARD.md
- docs/FYNX_REALITY_AUDIT_CODEX_INSTRUCTIONS.md
- docs/FYNX_MASTER_UI_GUIDELINES.md
- docs/FYNX_NAVIGATION_VISUAL_CONTINUITY_RULES.md
- docs/interaction-positioning-rules.md
- docs/FYNX_AI_EXTENSION_CONTRACT.md
- docs/FYNX_SECURITY_REVIEW.md
- docs/FYNX_MARKETPLACE_MASTER_ARCHITECTURE.md
- backend/notificationPreferences.js (old FYNX read-only reference)
- backend/notificationDevices.js (old FYNX read-only reference)
- backend/notificationPush.js (old FYNX read-only reference)
- backend/notificationBootstrap.js (old FYNX read-only reference)
- backend/verify-notification-bootstrap-idempotency.mjs (old FYNX read-only reference)
- FynxNotificationStore.kt, FynxNotificationActivityCenter.kt, FynxNotificationDeviceManager.kt and FynxNotificationPreferencesClient.kt (old FYNX read-only reference)

The old repository's source rules are evidence of prior decisions and lessons. They are not proof that old code or old behavior is production-ready.

## Targeted Phase 1 notification carry-forward review — 2026-12-12

The old FYNX notification implementation was inspected as read-only reference material at the approved old-repository snapshot. Relevant sources reviewed include `backend/notificationPreferences.js`, `backend/notificationDevices.js`, `backend/notificationPush.js`, `backend/notificationBootstrap.js`, `backend/verify-notification-bootstrap-idempotency.mjs`, `FynxNotificationStore.kt`, `FynxNotificationActivityCenter.kt`, `FynxNotificationDeviceManager.kt`, `FynxNotificationPreferencesClient.kt` and `docs/FYNX_CHAT_PUSH_RUNBOOK.md`.

| Legacy behavior | FYNX 2.0 decision | Reason / boundary |
|---|---|---|
| Server-owned notification preferences and category controls | ADAPT | Carry forward the user outcome using FYNX 2.0's authenticated NestJS module, PostgreSQL ownership, explicit consent events and typed API; do not copy old route or schema implementation unreviewed. |
| In-app notification centre, unread state, read/read-all and exact-target navigation | ADAPT | Implement through the Phase 1 NTF-001 contract, cursor pagination, recipient ownership and the canonical route registry. Store opaque actor/target references only; do not store message bodies or user-authored notification text. |
| Device-token registration, revocation and invalid-token cleanup | ADAPT / BLOCKED | Preserve the lifecycle requirement, but defer provider registration until the existing Firebase project, owner permissions, Android/APNs credentials, privacy declarations and environment separation are verified. Do not copy old credentials. |
| FCM push dispatch and deduplication/bootstrap | ADAPT / BLOCKED | Use the FYNX 2.0 transactional outbox, stable idempotency and notification consent boundary. Do not assume the old FCM project/configuration is authorized for this backend. |
| Old Android-specific notification UI/client implementation | REJECT AS IMPLEMENTATION | FYNX 2.0 is an Expo/React Native Android+iOS application with a new navigation and design system. Retain only the approved user journeys and accessibility requirements. |
| Legacy provider configuration, secrets, service account data and old production wiring | REJECT | Old repository is read-only reference. No secrets or production integrations are carried into FYNX 2.0. |

This is a requirements/adoption classification, not proof of old runtime correctness. FYNX 2.0 NTF-001/002/003 acceptance remains open until the new implementation and tests pass.
