# FYNX 2.0 — P3 Complete Mobile Application Delivery

**Authority:** Project Owner written assignment, 2026-12-20; DEC-051
**Phase:** P3 active; no separate P4/P5 activation
**Repository:** greyhoundshop073-coder/FYNX-2.0
**Branch:** project-lead/p3-coordinated-delivery-2026-12-17
**PR:** #84, base appjet; do not merge without separate authorization.

## Mission

Transform the existing FYNX 2.0 application into a coherent mobile product that real users can install, register on, navigate and use. Improve the existing application; do not create a replacement. This is an implementation assignment, not a report-only exercise.

Work continuously through P3-001–P3-010. Build vertical slices across mobile, APIs, database, authorization, failure handling and tests. Do not stop at plans, wireframes, screenshots or a green compile.

## Stage 1 — Inspect and repair the complete app

Read FYNX_READ_FIRST.md, AGENTS.md, collaboration/engineering rules, professional standard, phase-readiness standard, roadmap, decision log, Master Specification, feature register, route/screen map, design system, visual authority, security/privacy/AI and compliance rules, accepted P2 exit/carry-forward records, and current P3 contracts. Audit every screen and relevant backend module for complete/partial/placeholder status, dead controls, missing APIs, broken routes, failure states, privacy/security/accessibility and acceptance evidence. Start fixing defects as they are found; do not stop at the inventory.

## Stage 2 — Identity and account experience (P3-001)

Complete registration, sign-in, session restoration, verification/recovery where configured, profile setup/editing, account settings, secure sessions, username discovery, QR/share entry points and supported account lifecycle actions. Provider-dependent delivery and passkey/MFA activation remain gated until verified.

## Stage 3 — Home and social (P3-002–P3-005)

Complete real feed loading/pagination, post detail, supported text content, comments/replies, reactions, saves, sharing, follows/relationships, Stories viewer/actions, groups/communities, invitations/membership and reporting/blocking/appeals. Follow DEC-050: Home is social-first; broad exploration and Marketplace belong in Discover. Do not create fake feed items or engagement.

## Stage 4 — Discover and search (P3-009)

Implement people, post, hashtag, community, product, shop and category discovery with permission-aware universal search, query/filter state, useful loading/empty/error/retry states and canonical navigation. Do not render active-looking controls for unsupported features.

## Stage 5 — Messages and communication (P3-008)

Implement persistent direct and group conversations, message requests, conversation list/history, start conversation, username discovery, send/receive, search, stable ordering, idempotency, delivery/read indicators where supported, unread state, active-session updates, reconnect and retry. Enforce membership, privacy, block/report and abuse controls server-side. Attachments and voice notes only activate when the private media lifecycle is accepted. Conventional voice/video calling remains gated.

## Stage 6 — Create Studio (P3-006)

Complete text post and Story draft flows, supported camera/gallery selection, editing/preview and publishing when server-side safety and media lifecycle gates permit. Drafts must not depend on public UGC acceptance. A selected local file must never be represented as uploaded or silently discarded when it cannot be persisted. No publishing success without authoritative server confirmation.

## Stage 7 — Profiles and relationships (P3-002)

Complete profile view/edit, followers/following, follow requests, block/unblock, reporting, privacy and user content/Story navigation. Check privacy under independent accounts and after relationship changes.

## Stage 8 — Marketplace and Seller Centre (P3-009)

Implement Marketplace browsing, categories, search/filter, canonical product data, product detail, variants, stock, seller/shop identity, delivery information, supported review presentation, basic seller setup, Seller Centre listing create/edit/unlist and inventory management. Verify seller ownership and listing moderation. Marketplace remains inside Discover; Seller Centre remains inside Marketplace, not a sixth tab.

Do not activate checkout/payment, live order settlement, protected funds, custody/escrow, Wallet funding/transfers/withdrawals/payouts or seller advertising. Do not present gated controls as operational.

## Stage 9 — In-app notifications, groups and supporting experiences (P3-008/P3-010)

Connect in-app notifications to authoritative records and exact authorized routes. Preserve notification privacy when a post, Story, conversation or community target is private, deleted or no longer accessible. Implement relevant groups/settings/share/invite and report/moderation entry points. FCM/APNs push remains gated until approved credentials and device lifecycle controls are verified.

## Stage 10 — Visual design, navigation and mobile usability

Follow the approved pearl-white/silver/soft-metallic mirror-glass direction, readable charcoal typography, restrained surfaces/shadows and consistent interaction states. Preserve exactly five tabs: Home | Discover | Create | Messages | Me. Marketplace is inside Discover; Seller Centre is inside Marketplace. Validate compact layouts, safe areas, touch targets, keyboard, text scaling, screen readers, reduced motion and device lifecycle. Do not substitute old navy/blue styling.

## Stage 11 — Backend, security and reliability

Reuse the existing modular-monolith architecture and approved resources. Do not provision duplicate paid infrastructure. Define module ownership, versioned API contracts, PostgreSQL constraints/migrations, object/function authorization, idempotency, bounded pagination, rate limits, auditability, retention/deletion and observability. Add cross-account privacy, abuse, state-restoration, offline/retry, reconnect and regression tests. Never store secrets in Git.

## Stage 12 — Integrated acceptance and release candidate (P3-010)

Test real journeys: registration/profile; discover/follow; create/save and safely publish supported content; another account views/interacts; direct conversation send/receive and network interruption; product/shop discovery and detail; seller listing/inventory management; private in-app notification routing; reporting/blocking/group access changes; offline/retry/session expiry/app restart without loss of accepted work.

Run unit, API, PostgreSQL integration, contract, security, accessibility, browser visual and device tests. Fix actual failures. On the exact final candidate SHA, build an ARM-compatible standalone Android APK, verify package/signature/ABIs, install and launch on an Android emulator, build/launch iOS simulator and obtain physical OPPO A5 CPH2727 acceptance. Pending, skipped or cancelled jobs are not passes. Emulator success is not physical-device acceptance.

## Delivery controls

- Use one coordinated P3 branch and PR; make task/file ownership and shared contracts explicit.
- Implement coherent vertical slices and commit related changes together.
- Never weaken/delete tests to make CI green.
- No fake users, messages, catalogue, prices, stock, reviews, uploads, moderation, notifications or payment success.
- Classify each capability as implemented/tested, provider-gated with named dependency, or incomplete with reason/owner.
- Keep public UGC publishing fail-closed until minimum operational safety controls pass.
- Preserve DEC-020 and all financial/provider/legal/store restrictions.
- Do not merge to main, deploy production, activate live financial flows or declare P4/P5 active.

## Completion evidence

Report exact branch/SHA, changed files/migrations, delivered user journeys, tests and exact CI run IDs, screenshots/device/build identity, APK artifact and ABI, remaining provider/owner/legal dependencies, known defects and any journey still preventing real-user use. P3 is complete only after integrated acceptance passes on one exact candidate and the required Project Owner phase gate is recorded. An installable APK alone is not P3 completion.