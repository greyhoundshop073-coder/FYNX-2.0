# FYNX 2.0 — Phase 3 Task Acceptance Tracker

**Phase status:** P3 active. P2 is closed for phase progression with restricted carry-forward. P4 is not authorized.  
**Branch:** `project-lead/p3-coordinated-delivery-2026-12-17`  
**Pull request:** #84 — draft, targets `appjet`, not merged.  
**Acceptance rule:** APIs or UI alone do not close a task. Exact-head tests, operational safeguards, provider readiness and required owner/device evidence must be recorded.

## P3 task status

| Task | Implemented evidence | Acceptance still required |
|---|---|---|
| P3-001 Identity and account lifecycle | Registration/login, secure session storage, session listing/revocation, backend email-verification and password-recovery workflows, TOTP enrollment/step-up backend, account deletion grace period and retention handling. Me screen connects verification, recovery, authenticator and deletion/cancellation actions. Deletion preserves the current session during the 14-day grace period while revoking other sessions; new login is blocked while deletion is pending. | Approved email delivery; MFA encryption key and recovery policy; WebAuthn relying-party setup for passkeys; owner acceptance of export/correction and public deletion intake; final privacy matrix and provider-backed end-to-end tests. |
| P3-002 Profiles and relationships | Own/public profile service, profile visibility/discoverability/message policy, username-based profile discovery, follow/unfollow, block/unblock and profile reporting integrated into Discover. Search now uses a dedicated server-side `GET /profiles/discover/:username` contract that hides undiscoverable accounts while preserving direct-link visibility/follower rules and owner access. | Exact-head backend tests for undiscoverable, owner, private non-follower, accepted follower and blocked actor; operational moderation queue/staffing and report-abuse rate limits, wider multi-account privacy matrix and physical-device acceptance. |
| P3-003 Feed and social content | Posts, comments, reactions, saves, shares, hashtags, stable keyset pagination, content reporting, moderation decisions, audit and appeal flows. Home now restores the social-feed hierarchy and renders actual post text/hashtags/engagement with honest media readiness messaging. Current `ContentPost` contract still lacks creator display identity and product-tag/price fields, so complete shoppable post cards remain outstanding rather than fabricated. | Operational abuse controls and staffed moderation evidence; report/block rate-limit verification; pre-publication filtering and IP/CSAM escalation process; additional end-to-end acceptance. |
| P3-004 Status / Stories | Story create/list/view/reply/reaction/delete backend and visibility rules. | Approved private media storage, access-controlled delivery, trusted scanning and retention tests; real-device story media acceptance. |
| P3-005 Communities | Group create/discover/join/leave, invitations, membership roles/status, join-request review and deletion handover foundations. | Operational moderation staffing and abuse controls; privacy/role matrix and multi-account acceptance. |
| P3-006 Create Studio | Draft lifecycle and native camera/gallery selection with local preview. | Approved upload provider, private object storage, malware/content scanning, upload retry/recovery, crop/rotate and video processing. Do not claim media is published until server confirmation. |
| P3-007 Integration and quality | Backend/mobile unit suites, PostgreSQL integration, health round trip, visual previews and Android/iOS CI workflows. Home now follows the DEC-050 social-first hierarchy: For You/Following → Stories → FYNX AI → Social feed. Broad business and product discovery shelves were removed from Home because they duplicate Discover and conflict with the Home/Discover contract. Discover retains Marketplace → Trending Topics → Trending Reels & Live → Nearby Businesses & Shops → Curated Collections & Picks before secondary profile/community/saved-post panels. The Discover business/product surfaces now show one honest empty state each; category labels without working filters are disabled. Reels/Live remain empty because no approved media/live-session source is connected. | Exact latest-head tests and CI; creator identity/product-tag API work; verified business/product listing data; physical OPPO A5 CPH2727 acceptance; final cross-feature and accessibility review. | Exact latest-head PR validation; physical OPPO A5 CPH2727 acceptance; final cross-feature and accessibility review. |

## Verified validation evidence

- Backend validation on commit `6b29b1c6362a7dc2ed311dcd584cb380a9b83cc3`: build/typecheck; **31 test suites / 232 tests passed**, including profile-reporting and PostgreSQL integration tests; synthetic PostgreSQL backup/restore passed with exact markers, index and CHECK constraint restored.
- Mobile validation on commit `fb4bbb70c15adae80d39525fdd78262c4c1b3f05`: **14 test files / 142 tests passed, 1 skipped**; includes profile API and username-based discovery/report UI type validation. The current workflow's preview and health jobs are tracked separately.
- Mobile validation on commit `c3f589da256e8e518f4b44cc88ab8ad373a2a434`: 139 tests passed, 1 skipped; browser preview build, 59-screen specification preview and live mobile-to-backend health round trip passed.
- Earlier full native validation on source head `eade841966a5f10b0b05404690090acabeaf4dd4`: Android standalone APK build and emulator install/launch passed; iOS simulator build/launch passed.
- Latest PR run on the newer source head must be checked before claiming native validation for that head. The latest health-round-trip job encountered an external public ECR PostgreSQL image-pull `Data limit exceeded` error before the API test could start; an earlier push run passed the same health round trip. Re-run the failed health job when registry quota recovers.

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
