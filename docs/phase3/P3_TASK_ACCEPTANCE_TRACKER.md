# FYNX 2.0 — Phase 3 Task Acceptance Tracker

**Phase status:** P3 active; expanded by Owner DEC-051 on 2026-12-20; not accepted or complete. P2 is closed for phase progression with restricted carry-forward. No separate P4/P5 phase activation is authorized.  
**Branch:** `project-lead/p3-coordinated-delivery-2026-12-17`  
**Pull request:** [#84](https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/84) — draft, targets `appjet`, not merged.  
**Latest validated source head:** `72d905057955b26a339a76eca53295d93cf3fd61`  
**Latest exact-head PR validation:** [run #1159](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50484725066) — 14/14 jobs passed.  
**Acceptance rule:** APIs or UI alone do not close a task. Exact-head tests, operational safeguards, provider readiness and required owner/device evidence must be recorded.

## P3 task status

| Task | Verified implementation present | Remaining acceptance / engineering work |
|---|---|---|
| P3-001 Identity and account lifecycle | Registration/login, secure session storage, session listing/revocation, backend email-verification and password-recovery workflows, TOTP enrollment/step-up backend, account deletion grace period and retention handling. Me screen connects verification, recovery, authenticator and deletion/cancellation actions. Deletion preserves the current session during the 14-day grace period while revoking other sessions; new login is blocked while deletion is pending. | Approved email delivery; MFA encryption key and recovery policy; WebAuthn relying-party setup for passkeys; owner acceptance of export/correction and public deletion intake; final privacy matrix and provider-backed end-to-end tests. |
| P3-002 Profiles and relationships | Own/public profile service, profile visibility/discoverability/message policy, username-based profile discovery, follow/unfollow, block/unblock and profile reporting integrated into Discover. Dedicated server-side username discovery hides undiscoverable accounts while preserving direct-link visibility/follower rules and owner access. | Exact-head tests for undiscoverable, owner, private non-follower, accepted follower and blocked actor; wider multi-account privacy matrix; report-abuse rate-limit and operational moderation evidence; physical-device acceptance. |
| P3-003 Feed and social content | Posts, comments, reactions, saves, shares, hashtags, stable keyset pagination, content reporting, moderation decisions, audit and appeal flows. Home renders actual post text/hashtags/engagement with honest media-readiness messaging. Discover mounts saved-post and hashtag panels; these are not absent screens. | Creator identity enrichment in the feed contract; moderation abuse/rate-limit and pre-publication filtering evidence; approved IP/CSAM escalation process; additional end-to-end acceptance. Product tagging remains out of scope until the canonical Marketplace product/collection contract and seller authorization exist. |
| P3-004 Status / Stories | Story create/list/view/reply/reaction/delete backend and visibility rules; native Stories viewer and interaction surface. | Approved private media storage, access-controlled delivery, trusted scanning and retention tests; author identity/media delivery integration; real-device story media acceptance. |
| P3-005 Communities | Group create/discover/join/leave, invitations, membership roles/status, join-request review and deletion handover foundations. The mobile code includes a community administration panel with invitation, join-request, member-role and member-status controls. | Verify that all management routes are reachable for authorized roles; exact-head server authorization tests for owner/moderator/member and banned states; privacy/role matrix; operational moderation staffing and abuse controls. Group chat/realtime remains Phase 4. |
| P3-006 Create Studio | Draft lifecycle and native camera/gallery selection with local preview. | Approved upload provider, private object storage, malware/content scanning, upload retry/recovery, crop/rotate and video processing. Do not claim media is published until server confirmation. |
| P3-007 Integration and quality | Backend/mobile unit suites, PostgreSQL integration, health round trip, visual previews and Android/iOS CI workflows. Home follows the DEC-050 hierarchy: For You/Following → Stories → FYNX AI → Social feed. Discover retains Marketplace → Trending Topics → Trending Reels & Live → Nearby Businesses & Shops → Curated Collections & Picks, followed by profile/community/saved-post destinations. Unavailable category filters/search and empty commerce/video destinations remain visibly gated rather than fabricated. | Exact-head cross-feature privacy matrix, block/unfollow/leave-group permission changes, moderation/report/appeal, account/session lifecycle, notification privacy, state restoration, offline/retry/idempotency, rate-limit and accessibility acceptance; physical OPPO A5 CPH2727 review. |

## Latest exact-head validation

Source head: `72d905057955b26a339a76eca53295d93cf3fd61`  
Run: [PR validation #1159](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50484725066)

All **14/14 jobs passed**, including:
- Mobile shell install, typecheck, tests and build.
- Backend install, typecheck, build and tests.
- Synthetic PostgreSQL backup/restore verification.
- 59-screen specification preview and actual Home/Discover shell preview.
- Live mobile-to-backend health round trip.
- Android standalone APK compilation and emulator install/launch.
- iOS simulator build and launch.
- Dependency/license audit, SBOM generation and attestation.
- Repository secret-history scan and governance validation.

This run proves the workflow's checks passed at this exact source head. It does **not** prove every P3 acceptance criterion is met, and emulator/simulator success is not physical OPPO device acceptance. The earlier workflow run #1158 is not used as evidence because substantive jobs were skipped.

## Binding external and owner gates

1. Owner-approved Terms of Use and Community Standards URLs/version.
2. Public support contact, named and staffed moderation response owner, incident escalation and approved IP/CSAM process.
3. Evidence that reporting, blocking, filtering and rate limits are operational—not merely environment flags.
4. Approved email delivery, MFA encryption key, passkey/WebAuthn configuration and Firebase/APNs push credentials.
5. Approved private media storage, scanner/processor and retention policy.
6. Legal approval and implementation for public data export/correction/deletion intake and retention disposition.
7. Physical acceptance on the owner's OPPO A5 CPH2727. Emulator/simulator results are not a substitute.

## Release and governance restrictions

- Keep public UGC publishing fail-closed until every required operational safety control is verified.
- No fake upload, scan, moderation, email delivery, notification or payment success.
- No live wallet funding, withdrawal, custody, escrow, transfers or payouts without separate provider/legal authorization.
- Do not merge this PR to `main`, deploy production services or activate P4 without explicit owner authorization.


## Project Lead exact-head reconciliation — 2026-12-20

**Current source head reviewed:** `a0877e1ed0074818a6e8ffcde0d6bdff81c4b1fa`  
**Exact-head full PR validation:** [run #50533538983](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50533538983) — completed successfully, all 14 required jobs passed.  
**Exact-head push validation:** [run #50533534885](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50533534885) — backend typecheck/build, 31 suites / 261 tests, PostgreSQL backup/restore, secret-history scan and live mobile/backend health round trip passed.

The earlier status rows above are historical snapshots and are superseded by this exact-head review:

- P3-002/P3-003 creator identity is no longer an unimplemented contract gap. Content consumes the Profiles-owned `SocialAccess.getPublicIdentitySummaries` contract; the contract returns minimal username, display name, account type and avatar media ID only when neither account has blocked the other. Feed/post/comment/story/community member surfaces use this profile-owned identity path. Content does not query Profiles tables directly.
- Post detail renders the creator display name and username, and has an explicit load-error retry. Stories distinguish loading, signed-out, empty and failed states and support retry; notification deep links fetch the target Story by ID and still pass server visibility/expiry checks.
- Community administration exposes invitation, join-request and member controls. Banned-member details remain manager-only; managers can restore members. Join/invitation flows enforce block relationships, manager authorization and block-aware notification behavior.
- Mention notifications are audience-limited (public, eligible followers or group members); private posts do not fan out mention notifications. Share tracking occurs only after the native share sheet reports a completed share.
- Create Studio supports private draft editing before policy acceptance; publishing remains subject to the server policy and media-readiness gates.

**Still open for P3 acceptance:** full cross-account privacy and relationship-change matrix; profile/account reporting UX and end-to-end abuse-response evidence; operational moderation staffing and policy publication; provider-backed media upload/inspection/delivery/deletion; public data-rights intake and retention sign-off; accessibility/assistive-technology checks; offline/reconnect/idempotency and load/abuse testing; and physical OPPO A5 CPH2727 acceptance. Emulator and simulator success is not physical-device acceptance.

The current PR remains draft and unmerged. This validation does not authorize production deployment, public UGC activation, wallet/payment operations or P4.


## Project Lead exact-head reconciliation — 2026-12-20 (current branch head)

**Reviewed source head:** `a60b872310d98e6b6bba0605b1bf29946c69957f`  
**Exact-head push validation:** [run #50560964033](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50560964033) — completed successfully. This documentation-only push selected governance and secret-history checks; native/backend jobs were skipped by the workflow's path classifier and are not claimed as having run in this push workflow.  
**Exact-head PR validation:** [run #50560967478](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50560967478) — completed successfully. The full PR run included backend/mobile validation, live mobile-to-backend health round trip, visual previews, Android APK build plus emulator install/launch, iOS simulator build/launch, dependency/license/SBOM checks, secret-history scan and governance checks.

### Reconciliation of earlier review findings against current source and decisions

- **Discover ordering:** current `DiscoverScreen.tsx` follows Marketplace/categories → Trending Topics → Reels & Live → Nearby Businesses & Shops → Curated Collections & Picks, with profile discovery, communities and saved posts after the approved first-screen hierarchy.
- **Username discoverability:** the current Profiles service exposes `discoverProfile`, the controller exposes the dedicated discovery route, and the mobile profile-discovery panel calls the discoverable-profile API. The unit suite includes undiscoverable-account denial, owner access, private-profile follower rules and blocked-actor denial. Keep this regression coverage.
- **Home composition:** DEC-050 and section 8 of `FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md` govern the current Home layout. Home is social-first; do not reintroduce generic Marketplace categories, featured-business carousels or generic product shelves. P3 does not own the canonical Marketplace product/collection contract, so product tagging and shoppable catalogue cards remain deferred to the Marketplace phase. The current Home feed uses actual post records and honest media-readiness messaging; private media delivery remains gated.
- **Current evidence is not P3 acceptance:** successful CI, emulator launch and simulator launch do not replace physical OPPO A5 acceptance, accessibility/assistive-technology review, the full cross-account privacy/relationship-change matrix, operational UGC moderation/support, public data-rights intake and legal retention disposition, or approved private-media storage/inspection/delivery.

PR #84 remains open and unmerged. No provider activation, production deployment, public UGC activation or P4 work is authorized by this reconciliation.


## Owner-issued complete mobile application scope — DEC-051 (2026-12-20)

The original P3-001–P3-007 rows above describe the previous source snapshot. The new Owner-authorized P3 backlog adds the following, and neither is currently accepted:

| Task | Scope | Verified current source state | Required implementation/acceptance |
|---|---|---|---|
| P3-008 — Messaging and in-app notifications | Direct/group conversations, message requests, persistent send/receive/history, search, delivery/read state where supported, active-session updates, retry/reconnect, in-app notification centre and safe routing. | **Not implemented end-to-end.** There is no Messaging backend domain module in the current repository; Messages is a shell and does not persist real conversations. | Domain contracts and migrations; secure request/conversation lifecycle; ordering/idempotency; membership, block and report enforcement; cross-account privacy; retry/reconnect; notification records/privacy/deep links; wired mobile UI; end-to-end tests. Attachments/push stay provider-gated where appropriate. |
| P3-009 — Discover/search/Marketplace/Seller Centre | Permission-aware search; people/content/groups/products/shops; Marketplace categories/catalogue/product detail; shopfront; basic seller setup; listing create/edit/unlist and inventory. | **Partially present visually only.** Discover contains some social discovery panels, but no universal search or verified product/shop catalogue. There is no Marketplace backend domain module; Marketplace/Seller Centre screens are empty shells. | Catalogue and seller domain models/migrations; search/catalogue APIs; seller ownership/roles; listing/inventory lifecycle; product detail and stock consistency; permission-aware search/pagination; functional mobile journeys and tests. |
| P3-010 — Integrated app acceptance | Complete end-to-end journeys across identity, social, Create, Messages, Discover, Marketplace and Seller Centre. | **Not accepted.** Current CI covers selected existing slices, not the expanded complete-app scope. | Exact-head unit/API/DB/privacy/E2E/security/accessibility/offline-retry tests; Android ARM APK/emulator; iOS simulator; physical OPPO A5 acceptance and final evidence review. |

### DEC-051 exclusions and binding gates

- Checkout, payment processing, protected-fund order state, custody/escrow, fees/settlement and Wallet funding/transfers/withdrawals/payouts remain gated and must not be presented as operational.
- Conventional voice/video calling, seller advertising and advanced seller analytics remain future/gated.
- Email delivery, MFA/passkey configuration, FCM/APNs and private-media byte transfer/scanning/delivery/deletion require approved existing-provider configuration and verification.
- Public UGC publishing remains fail-closed until terms/policy, report/block/filter, moderation response ownership, appeal/support and applicable escalation controls are operational.
- No fake conversations, people, products, shopfronts, prices, stock, reviews, orders, uploads, moderation or notification success.
- PR #84 remains on the existing coordinated branch/base; no main merge, production deployment or separate P4/P5 activation is authorized.

The scope record and active task contracts are in `docs/phase3/FYNX_P3_COMPLETE_MOBILE_APPLICATION_DELIVERY.md`. The browser smoke script was also corrected in commit `57039c559f34411a822c944550370da435cab977` to expect the actual `Photo and video` Create label; exact-head CI is pending and no artifact from a failed/cancelled run is accepted.
