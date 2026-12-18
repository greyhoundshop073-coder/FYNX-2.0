# FYNX 2.0 — Phase 3 Task Acceptance Tracker

**Phase status:** P3 active. P2 is closed for phase progression with restricted carry-forward. P4 is not authorized.  
**Branch:** `project-lead/p3-coordinated-delivery-2026-12-17`  
**Pull request:** #84 — draft, targets `appjet`, not merged.  
**Acceptance rule:** APIs or UI alone do not close a task. Exact-head tests, operational safeguards, provider readiness and required owner/device evidence must be recorded.

## P3 task status

| Task | Implemented evidence | Acceptance still required |
|---|---|---|
| P3-001 Identity and account lifecycle | Registration/login, secure session storage, session listing/revocation, backend email-verification and password-recovery workflows, TOTP enrollment/step-up backend, account deletion grace period and retention handling. Me screen connects verification, recovery, authenticator and deletion/cancellation actions. Deletion preserves the current session during the 14-day grace period while revoking other sessions; new login is blocked while deletion is pending. | Approved email delivery; MFA encryption key and recovery policy; WebAuthn relying-party setup for passkeys; owner acceptance of export/correction and public deletion intake; final privacy matrix and provider-backed end-to-end tests. |
| P3-002 Profiles and relationships | Own/public profile service, profile visibility/discoverability/message policy, follow requests, follow/unfollow, block/unblock backend routes. Mobile API response contracts now match the backend's direct `ProfileView` response; block/unblock routes use usernames. Privacy controls remain editable while public publishing is gated. | Public profile discovery/detail UI, profile reporting and moderation workflow, multi-account privacy matrix and physical-device acceptance. |
| P3-003 Feed and social content | Posts, comments, reactions, saves, shares, hashtags, stable keyset pagination, content reporting, moderation decisions, audit and appeal flows. | Operational abuse controls and staffed moderation evidence; report/block rate-limit verification; pre-publication filtering and IP/CSAM escalation process; additional end-to-end acceptance. |
| P3-004 Status / Stories | Story create/list/view/reply/reaction/delete backend and visibility rules. | Approved private media storage, access-controlled delivery, trusted scanning and retention tests; real-device story media acceptance. |
| P3-005 Communities | Group create/discover/join/leave, invitations, membership roles/status, join-request review and deletion handover foundations. | Operational moderation staffing and abuse controls; privacy/role matrix and multi-account acceptance. |
| P3-006 Create Studio | Draft lifecycle and native camera/gallery selection with local preview. | Approved upload provider, private object storage, malware/content scanning, upload retry/recovery, crop/rotate and video processing. Do not claim media is published until server confirmation. |
| P3-007 Integration and quality | Backend/mobile unit suites, PostgreSQL integration, health round trip, visual previews and Android/iOS CI workflows. | Exact latest-head PR validation; physical OPPO A5 CPH2727 acceptance; final cross-feature and accessibility review. |

## Verified validation evidence

- Backend validation on commit `a3d5d82642f4e5b5a0bcf647b59db379f751b066`: build/typecheck; **31 test suites / 228 tests passed**, including PostgreSQL integration tests.
- Mobile validation on commit `2341a11103418ae89567ba557cf2b1b256c0ddff`: **14 test files / 142 tests passed, 1 skipped**; includes profile API contract regression tests. The current workflow's preview and health jobs are tracked separately.
- Mobile validation on commit `c3f589da256e8e518f4b44cc88ab8ad373a2a434`: 139 tests passed, 1 skipped; browser preview build, 59-screen specification preview and live mobile-to-backend health round trip passed.
- Earlier full native validation on source head `eade841966a5f10b0b05404690090acabeaf4dd4`: Android standalone APK build and emulator install/launch passed; iOS simulator build/launch passed.
- Latest PR run on the newer source head must be checked before claiming native validation for that head. A prior health-round-trip job encountered an external public ECR PostgreSQL image-pull `Data limit exceeded` error before the API test could start; a separate push run passed the same health round trip.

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
