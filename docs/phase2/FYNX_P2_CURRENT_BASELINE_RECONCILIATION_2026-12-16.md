# FYNX 2.0 — P2 Current-Baseline Reconciliation

> Historical snapshot as of 2026-12-16. Phase status and transition are superseded by `P2_EXIT_DECISION_2026-12-17.md`: P2 is closed for phase progression with restricted carry-forward and P3 is active. This note does not waive any technical, security, provider, owner, recovery or release gate recorded in this document.


## 0. Latest exact-candidate validation (2026-12-17)

The current PR #81 source head is `7ae0238e0f212ba14e273abe96578b7624ec267c` on `project-lead/p2-visible-shell-completion-2026-12-16`, based directly on `appjet` at `8d15de24d2b12f5ed137e6e0b11fdaa151ffa8ee` (35 commits ahead, 0 behind). GitHub's PR merge-test ref `7dc03951cea981e924a34c0f93b3983b4ade0067` was validated by workflow [50042610743](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50042610743). All **14/14 jobs succeeded**: affected-area detection, Gitleaks history scan, Home/Discover plus 59-screen previews, mobile validation, backend validation and synthetic PostgreSQL backup/restore, Expo/native Android generation, standalone APK build and attestation, Android emulator install/launch, product/governance checks, live mobile-to-backend health round trip, iOS simulator build/install/launch, dependency audit/SBOM, visual evidence gallery publication and final required-job summary.

This is exact PR merge-test CI evidence for the candidate merge ref, not a merge to `appjet`, a production deployment, or physical OPPO device acceptance. PR #81 remains draft/open/unmerged. The current source head and tested merge ref are deliberately recorded separately.

**Date:** 2026-12-17  
**Phase:** P2 — Core Platform Foundation  
**Status:** P2 engineering foundation substantially implemented; final integration review, reference-asset custody, repository governance/security review and explicit exit disposition remain — P3 NOT ACTIVE.  
**Current candidate:** [Draft PR #81](https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/81)  
**Current source baseline:** `appjet` at `8d15de24d2b12f5ed137e6e0b11fdaa151ffa8ee`  
**Candidate source head:** `9f70293722d74e2849a69e7e27e5f73944be7304`  
**Validated merge-test ref:** `7dc03951cea981e924a34c0f93b3983b4ade0067`

## 1. Owner instruction and execution boundary

The Owner has changed the immediate priority to finishing the visible application foundation. Preserve existing backend code and tests, but do not create or activate external connections merely because the services are available. Do not create/activate Railway or Neon environments, attach sources, restore archived databases, deploy services, change secrets/environment variables, activate payment/custody, email-sending, FCM/APNs or media/scanning providers, or alter Cloudflare and the existing email-receiving setup. The Owner confirms Cloudflare and email receiving are already set up. No paid infrastructure or customer data is used.

Dormant integrations are preserved, not deleted. Every deferred integration must retain a named owner, dependency, target phase and release gate. Local/synthetic tests are allowed. Any capability depending on an inactive provider remains disabled.

## 2. Current candidate scope

Draft PR #81 is based on the current appjet branch and selectively integrates the current Home/Discover UI branch with the still-needed P2-004 and P2-006 changes. It does not merge PR #75's divergent history wholesale.

### Visible mobile foundation

- Home: For You/Following, Stories, social-first empty feed and a Create a post action. Broad Marketplace shelves are not placed on Home.
- Discover: exploration, Marketplace/categories, trends, creators, Reels/Live, nearby shops and curated collections.
- Create Studio: Post, Video, Story (later release) and Drafts with honest disabled/empty states. Camera, microphone and photo-library permissions are not requested in this foundation build.
- Messages: Chats, Groups, Communities and Orders; All, Unread and Archived; active-contact and conversation empty states; gated AI Shopping Assistant.
- Me: profile/account surface and signed-in session-management panel.
- Marketplace: search/category/browse structure, featured/nearby shops and curated/product empty states, Seller Centre entry and gated checkout.
- Seller Centre: shop setup, product/order/settings tools, sales/inventory/customer sections, gated payouts and no fabricated metrics.
- Shared navigation remains Home | Discover | Create | Messages | Me. Seller Centre is nested inside Marketplace.

No fake users, posts, stories, messages, contacts, shops, products, prices, ratings, sales, orders or transaction activity are seeded.

### P2-004 identity/session sub-slice

The current AppJet backend session response is the source contract: id, nullable user-supplied deviceLabel, createdAt, lastSeenAt, expiresAt and current. The mobile API validator and signed-in Me screen are aligned to that contract. No bearer token, token hash, IP address, user-agent or device fingerprint is returned by the session-list response.

Server-side revocation of the currently authorizing session is rejected with HTTP 409. A foreign-account session ID returns 404. A malformed session ID returns 422. The UI does not offer a revoke action for the current session. This is a session-management sub-slice, not full identity acceptance; email verification delivery, recovery, MFA/passkeys, security review and physical-device acceptance remain open.

### P2-006 observability sub-slice

The candidate includes validated W3C Trace Context v00 request context, server-owned request-ID propagation, traceparent/request-ID propagation into transactional outbox headers and privacy-safe request telemetry. Telemetry must not record raw URLs/query strings, request bodies, cookies, IP addresses or user identifiers. Durable metrics/tracing storage, alert delivery/SLOs, backup/restore operations and an incident drill remain open.

## 3. P2 work-package disposition

| Work package | Status | Current evidence | Remaining acceptance / disposition |
|---|---|---|---|
| P2-000 Environment and integration readiness | PARTIAL / OWNER-DEFERRED | Owner has created/configured selected staging resources; Cloudflare and email receiving already exist. | No source connection, hosted migration, restore or deployment is authorized now. Verify mappings and credentials only when the Owner authorizes the connection phase. |
| P2-001 Repository governance and CI | PARTIAL | Candidate adds full-validation triggers, separate backend/mobile checks, native builds, supply-chain/SBOM and a visual PR gallery. | Verify repository ruleset/branch protection, permissions and license review; exact final-head CI must be green. |
| P2-002 Mobile shell and visual foundation | IMPLEMENTED / OWNER VISUAL ACCEPTANCE SEPARATE | Structured surfaces for all five tabs plus Marketplace and Seller Centre; PR merge-test run 50034003069 passed all 14 jobs, including mobile/backend checks, 59-screen and runtime previews, Android emulator launch and iOS simulator launch. Physical owner review remains separate. | Commit original reference binaries unchanged with checksum manifest. Owner's OPPO A5 CPH2727 and visual review remain a separate owner acceptance record; they do not stop engineering fixes or CI closeout. |
| P2-003 Backend foundation and data integrity | PARTIAL | Current backend modules, local health round-trip and synthetic PostgreSQL backup/restore tests. | No hosted DB connection, live migration, restore drill or production deployment. Integrate and validate current source baseline only. |
| P2-004 Identity and sessions | PARTIAL | Session API/UI, current-session 409 protection, foreign 404 and malformed 422 regression tests. | Email verification/recovery delivery, MFA/passkeys, independent security review and device acceptance. |
| P2-005 Media/object storage | PARTIAL / PROVIDER-DEFERRED | Existing contracts and fail-closed behavior preserved. | Provider activation, real object-byte transfer, scanner/processor, retention and deletion tests. Keep dependent P3 capability disabled. |
| P2-006 Observability/operations | PARTIAL | W3C trace context, request IDs, outbox propagation and privacy-safe telemetry tests. | Durable metrics/traces, alert delivery/SLOs, live backup/restore and incident-response drill. |
| P2-007 Notifications/push | PARTIAL / PROVIDER-DEFERRED | In-app notification APIs/preferences and outbox foundations retained. | FCM/APNs, device-token/OS-permission lifecycle, push delivery, quiet-hours enforcement and cold/warm push deep links. |
| P2-008 Security/privacy/compliance | PARTIAL | Server authorization/ownership checks, rate limits and secure defaults. | Trusted-proxy edge, retention/export/deletion workflows, admin/step-up review, threat review and release compliance. |

## 4. Visual evidence and reference assets

The current preview pipeline distinguishes:
1. App-shell runtime screenshots rendered from the current mobile shell via Vite + React Native Web (browser preview, not native).
2. The 59 specification-driven screen wireframes (coverage/section-order evidence, not completed native screens).
3. Android APK/emulator evidence.
4. iOS simulator evidence.
5. Physical OPPO A5 evidence.

The PR visual-gallery publisher uploads runtime captures and the 59 wireframes as separate artifacts and posts a gallery comment on the same-repository PR. Exact-head gallery/build results must be checked before acceptance.

The two original Owner reference images were retrieved from the Owner's Library and visually inspected. They remain unchanged:
- 22937.webp — Home reference — 864×1536 — SHA-256: 6d6449f856b1e99d5d871c687da73cac95e01c01b956a6a275f1549d1633de2f
- 22938.webp — Discover reference — 864×1536 — SHA-256: dea9b8d43aeef4c1d2cb48495057b476aaf0d61f7fe46b766e07bd42ccbbcfef

These hashes establish the Library source files, not repository custody. The binary assets still need to be committed unchanged with a manifest/checksum before final visual-reference acceptance. DEC-050 supersedes the older Home layout's generic Marketplace shelves; the reference remains a visual source, not authority to reintroduce those shelves.

## 5. Integration reconciliation

PR #75 is a historical candidate, not an accepted integration. Its source was 61 commits ahead / 23 behind current appjet and GitHub reported it non-mergeable. Its older identity controller/service must not overwrite the newer AppJet identity implementation. PR #81 is built from current appjet and selectively ports the session UI/API, current-session guard, trace propagation and preview tooling. Do not reset/force-push appjet or main, and do not merge draft PRs.

## 6. Exit decision and P3 handoff

**P2 EXIT: HOLD.** The final exact integrated candidate must have all mandatory checks green, no critical/high code-level security or data-integrity defects, reconciled P2 work-package evidence, repository governance verified, security/privacy review complete and Owner-only items either accepted or explicitly carried forward with a release gate. A skipped or cancelled job is not a pass.

**P3: NOT READY / NOT ACTIVE.** Do not start production P3 implementation. Once the Project Lead records P2 GO on one exact SHA, the P3 handoff must include that accepted baseline, screenshots/previews, completed/deferred task register, defects/risks, provider integrations intentionally dormant, dependencies and named owners. Media, push, payments/custody and other provider-dependent capabilities remain disabled until their own approvals and tests pass.


## 7. Project Lead execution update — exact-head validation and separation of owner acceptance (2026-12-17)

- PR #69, the grouped W0–W7 integration delivery, is **merged** into the `appjet` integration line (merge commit `a9706dfff4c6402ff4435e5ba7db93f05e4c4f2e`). This corrects earlier historical references that described it as an unmerged candidate.
- PR #81 current head is `daf14a9cae0ff7a8c9fb465d75187f5ecdea64a8`. Exact-head workflow [50020154434](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50020154434), attempt 2, completed successfully with **14/14 jobs**. Android and iOS emulator/simulator install-and-launch checks passed; backend/mobile, live API round trip, governance, secret scan, SBOM/dependency checks, visual previews and final required-job gate passed.
- The iOS cancellation in attempt 1 was a runner/job cancellation; attempt 2 completed successfully. No code change was required to address that cancellation.
- The Owner's physical OPPO A5 CPH2727 test and human visual review are recorded as owner acceptance, not as a reason to suspend engineering work. They must not be reported as passed until the Owner supplies the result.
- Original reference image binaries remain a repository-custody task. The unchanged Library source files were verified against the recorded hashes, but their commit into the repository has not yet been completed.
- Provider- and account-dependent work remains deliberately disabled where the Owner has not authorized service activation or supplied approved credentials. These items must be individually listed as explicit carry-forward/release gates; they must not be silently described as implemented or used as a blanket reason to leave all P2 engineering work idle.
- This reconciliation is evidence of progress, not a P2 GO decision. P2 exit still requires a single-source ledger refresh, a final code-level defect/security review, repository governance evidence or explicit owner disposition, and an explicit Project Lead exit decision. P3 remains inactive until that decision.


## 8. Project Lead execution update — 2026-12-17 (latest exact head)

- PR #69 W0–W7 grouped integration is already merged into `appjet` at `a9706dfff4c6402ff4435e5ba7db93f05e4c4f2e`.
- PR #81 is 32 commits ahead of `appjet` and 0 commits behind; GitHub reports it mergeable, but it remains draft and unmerged pending review of its complete 55-file integration surface.
- Latest PR source head: `9f70293722d74e2849a69e7e27e5f73944be7304`. Exact merge-test ref: `7dc03951cea981e924a34c0f93b3983b4ade0067`. Workflow [50034003069](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50034003069) completed **14/14 successful jobs**, including both Android emulator and iOS simulator launch checks, backend/mobile tests, synthetic PostgreSQL backup/restore, live API round trip, secret scan, dependency/SBOM, preview gallery and governance.
- The earlier references in this document to source heads `b30c18c`, `daf14a9` and workflow 50020154434 are historical validation records, not the latest candidate status.
- The current 55-file PR contains 2,494 additions and 549 deletions across workflow, governance/specification, P2 evidence, backend identity/trace context, mobile shell/screens/tests and preview tooling. It is not merged merely because CI is green; final code review and duplicate-PR reconciliation are still required.
- The Home and Discover source images remain verified in the Owner Library but their unchanged binary copies and checksum manifest have not yet been committed to the repository.
- The Owner's OPPO A5 CPH2727 acceptance remains an owner-only sign-off. It is not a reason to stop engineering or CI work, and it must not be represented as passed without the Owner's result.
- Provider-dependent capabilities (hosted DB/recovery, email verification/recovery delivery, MFA/passkeys, real media bytes/scanning, durable alerting/telemetry, FCM/APNs and compliance workflows) remain disabled or deferred until the Owner authorizes their providers and credentials. No production, paid service, customer data or live financial capability was activated.
- **P2 EXIT: HOLD. P3: NOT ACTIVE.** Green candidate CI is necessary but does not replace review of the 55-file diff, reference-asset custody, repository governance and security/privacy disposition, or an explicit Owner/Project Lead carry-forward decision for deferred gates.

## Grouped closeout reconciliation — 2026-12-17

The PR #81 source head immediately before this closeout batch was `7ae0238e0f212ba14e273abe96578b7624ec267c`. Workflow [50042610743](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50042610743), attempt 2, completed **14/14 jobs successfully**. The grouped closeout delivery reconciles the two governance documents from PR #78 and the unique pull-request template from PR #75 without merging either branch's divergent history. The new grouped commit requires a fresh full workflow; the previous run is historical evidence only.

The original standalone Home/Discover binaries previously recorded as `22937.webp` and `22938.webp` (864×1536) are not present in the current working container or retrievable as standalone Library files. The Library contains a 38-page visual compilation PDF whose embedded Home/Discover page images are 756×1344, not byte-identical to the recorded original binaries. Those embedded images are not substituted or relabelled as originals. Therefore original-binary repository custody and checksum-manifest acceptance remain OPEN pending recovery of the exact two files. No recreated, cropped or recompressed substitute is committed.

PR #81 remains open/draft/unmerged. `appjet` remains unchanged. Ruleset enforcement remains disabled and must only be changed by the repository owner after required checks/reviews are selected. Independent security/privacy review, licence-owner disposition, owner device/accessibility acceptance and approved provider/recovery gates remain open. P2 remains HOLD; P3 is not active.
