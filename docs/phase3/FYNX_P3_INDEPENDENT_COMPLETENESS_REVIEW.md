# FYNX 2.0 — Independent Phase 3 Completeness and Gap Review

**Phase:** FYNX-P3 — Identity, Social and Content Creation  
**Original review date:** 2026-12-13  
**Governance/status update:** 2026-12-18 — P3 is ACTIVE under `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`; this review's safety and acceptance requirements remain mandatory.  
**Review status:** YELLOW — scope is directionally sound; acceptance requirements need strengthening before P3 acceptance.  
**Authority:** Existing approved Feature Register, Roadmap, Master Specification, DEC-046, DEC-048 and P3 Readiness Assessment.  
**Method:** Repository crosswalk plus current primary engineering, security, accessibility, privacy and app-store sources. This review clarifies acceptance depth of existing approved features; it does not authorize unrelated product scope.

## 1. Executive conclusion

P3 has the correct seven-task shape and covers the main user-facing capabilities. The review found no reason to replace the five-tab navigation or reorder the seven major workstreams.

However, the current readiness assessment is stronger on architecture and broad feature names than on **operational social safety, content governance, account/data rights, adversarial abuse cases and media-specific accessibility/security**. These are not optional polish. FYNX is creating a user-generated-content platform with public profiles, posts, stories, video and communities.

The most important correction is that P3 cannot implement public UGC first and leave all moderation capability until Phase 9. Phase 9 may deliver the fuller staff/admin console and scaled moderation operations, but every UGC surface enabled in P3 needs a minimum functioning safety system and an accountable response process from its first release.

**Recommendation:** Keep the approved P3 scope and seven task IDs. P3 implementation is active following the restricted P2 exit decision, but public UGC must remain disabled until the minimum safety baseline in P3-A is operating and evidenced. Do not treat phase activation as production or public-release approval.

## 2. Confirmed scope — retain

| P3 task | Existing scope | Review disposition |
|---|---|---|
| P3-001 | Registration, sign-in, verification, recovery, sessions/devices and account deletion | Retain; make security abuse controls and complete deletion/data-rights lifecycle explicit. |
| P3-002 | Personal/business profiles, editing, privacy, verification and relationships | Retain; specify business ownership/role boundaries and privacy behavior across all surfaces. |
| P3-003 | Feed, post detail, pagination, comments/replies, reactions, saves, shares, mentions, hashtags, follows/connections | Retain; specify post lifecycle, content safety, ranking controls, anti-spam and server-enforced relationship visibility. |
| P3-004 | Status/Stories audience, expiry, viewer, replies/reactions and privacy | Retain; specify reliable expiry, cache/media access revocation and privacy after block/audience changes. |
| P3-005 | Communities, discovery, create/join, membership, roles, invitations, feed and moderation | Retain; specify invite lifecycle, owner/admin/moderator/member permissions, removal/ban/appeal and group safety. Group chat transport remains Phase 4. |
| P3-006 | Create Studio, camera/gallery, drafts, preview/edit, photo/video upload and Post/Status publishing | Retain; specify rights, content filtering, metadata privacy, captions/alt text, processing, recovery and media abuse controls. |
| P3-007 | Cross-cutting privacy, moderation, notification and state-restoration tests | Retain, but do not treat this test task as a substitute for implementing underlying safety/privacy workflows in P3-001–006. |

## 3. MUST ADD TO P3 task contracts and acceptance criteria

### P3-V — Approved visual-reference coverage and screen-level design readiness

**Gap:** P3 tasks name user-facing screens and workflows, but not every route has a selected visual reference. The overall FYNX visual direction is already approved; this is not permission to invent another design. The current 20-screen catalogue and 38-page reference compilation provide partial coverage, not a complete visual specification for every P3 route.

**Visual direction that must be preserved:** pearl-white / silver / soft-metallic premium mirror-glass, restrained translucent surfaces, strong readable contrast, content-first composition and the exact five tabs Home | Discover | Create | Messages | Me. Do not use the legacy navy/blue-purple shell, the generic showcase with legacy tabs, or blank technical preview placeholders as production UI.

**Existing reference coverage relevant to P3:**
- Home feed — VIS-01; compilation pages 22–23.
- Discover — VIS-02; pages 24–25.
- Messages Inbox — VIS-06; pages 32–33.
- Me/Profile — VIS-10; page 36 (exact source asset still needs manifest matching).
- Create Studio/Camera — VIS-13; page 7.
- Edit & Compose — VIS-14; pages 8–9.
- Groups/Communities discovery — VIS-19; pages 18–19.

**P3 routes that still require explicit screen-level contracts or a clearly identified reference:** welcome/register/sign-in/verification/recovery/session/device management; profile edit and privacy settings; social post detail/comments/reaction/share/report; Status audience selector/viewer/reply/expiry states; group detail/create/member roles/moderation/invite/appeal; report/block/mute/restrict/appeal/support; and any P3-specific empty/error/permission-denied/offline/restore state not covered by the selected reference.

Before a P3 screen is implemented, the owning task must map its stable route ID to a VIS reference or mark it **written-spec-only**, record the source image/page and approval status, define the hierarchy/component/control inventory, shared tokens, responsive and accessibility behavior, state variants and interaction destinations. No pixel dimensions or exact colours may be guessed from a screenshot. A written-only route still needs a complete screen contract and must not be represented as having an approved screenshot.

**Hard acceptance rule:** the exact approved source references must be available to every contributor and version-controlled in the repository with an asset manifest and checksums before the relevant visual workstream begins. The current compilation and comparison image are still in the Project Owner's working Library rather than the repository; this is an explicit asset-custody task, not a reason to substitute a new design.

**Device verification:** compare the running exact-commit implementation on the reference OPPO A5 CPH2727 (6 GB RAM, Android 16) and representative iOS/Android targets. A design screenshot, emulator-only screenshot or P1-004 placeholder preview is not production visual acceptance.


### P3-A — Minimum UGC safety and moderation at launch (HARD HOLD for enabled public UGC)

**Gap:** P3 names moderation and SOC-007, but the implementation tasks do not explicitly require the complete minimum UGC safety workflow. Phase 9 owns expanded admin/moderation capability; that must not leave P3's posts, videos, profiles, Status or groups without working safeguards.

**Required within existing ID SOC-007 and relevant P3 tasks:**
- Terms of Use and Community Standards acceptance/version recording before a user creates or uploads UGC.
- In-app report flows for content and accounts; contextual reporting for profiles, posts/comments, Status, groups and media where those surfaces exist.
- Block behavior enforced server-side across profile discovery, feed, search, comments, mentions, follows, group invitations and media access; define mute/restrict/hide separately from block.
- Pre-publication filtering or a documented risk-appropriate moderation gate; content must not become broadly visible while a required inspection state is pending/rejected.
- Moderator review/action capability with least privilege, audit history, escalation, repeat-offender handling and user notification where appropriate.
- Appeals or review requests for moderation actions, with clear status and contact/support path.
- Published support/contact information and an operational response owner/process; a report button with no staffed response path is not complete.
- Copyright/IP complaint and non-consensual intimate imagery escalation; child sexual abuse material (CSAM) handling/reporting process consistent with applicable law and platform requirements.
- Rate limits and abuse detection for follows, mentions, comments, reports, group invites and mass posting.

**Phase boundary:** P3 implements minimum end-user controls, server enforcement and an operational moderation workflow for the UGC surfaces it enables. Phase 9 may add the full staff console, advanced queues, analytics, policy automation and scaled operations. Until that baseline is operating, public UGC capability must remain disabled or limited to a safe, explicitly approved test cohort.

### P3-B — Account security, recovery and deletion/data rights

**Gap:** Account deletion is named, but required end-to-end deletion semantics and abuse-resistant account lifecycle are not enumerated.

**Required within ID-001/ID-003:**
- Account enumeration-resistant responses; rate limits and abuse controls for registration, login, OTP, resend, recovery and verification.
- Secure password storage and credential handling, OTP expiry/replay protection, session rotation/revocation, logout-all-devices and lost-device recovery.
- Explicit account state machine: pending/unverified, active, restricted/suspended, deletion requested, deletion in progress, deleted, with legal hold/retention exceptions documented.
- In-app deletion initiation and a public web request path for account/data deletion; Google Play requires both when accounts can be created.
- Deletion propagation plan for profiles, posts, comments, media, stories, group memberships, search/cache/derived data, analytics/processor copies and backups, with lawful exceptions and completion status.
- Clear distinction between deactivation and deletion; no false completion before backend jobs finish.
- Data access/export/correction request intake and a rights-handling process appropriate to Nigerian law and other launch jurisdictions.
- Re-authentication/step-up for sensitive account actions and clear notification of security-sensitive changes.

### P3-C — Privacy graph and visibility matrix

**Gap:** Server-side privacy is stated generally; implementation needs an explicit matrix and exhaustive read-path list.

**Required:**
- Define public/private profiles, follow request/acceptance, follower-only visibility, group visibility, post audience, Status audience, mentions/tags, comments and reshares.
- Define what happens when a user blocks, unfollows, removes a follower, leaves a group, is removed, changes a profile to private, deletes content or changes audience after publication.
- Apply authorization consistently to API reads, feed generation, profile timelines, search/discovery, notification payloads, media grants, shared links and deep links.
- Test at least two independent accounts plus owner, follower, non-follower, group member/non-member, moderator and blocked actor roles; verify both allowed and denied paths.
- Re-check access after relationship changes; cached data or previously issued media URLs must not bypass current policy.

### P3-D — Media, creator rights and accessibility

**Gap:** The task includes photo/video upload and basic editing, but not all controls required to publish safe, usable media.

**Required within CRT-001–004 and P2-005 dependency:**
- Real private-store upload, inspection, processing/transcoding, thumbnail generation, ready/rejected state, retry/cancel and orphan cleanup; no mock scanner or client-only success.
- File-size/duration/dimension/format limits, quotas, upload timeouts, resumability strategy and low-bandwidth behavior.
- Strip or control EXIF/location metadata by default; make location sharing explicit and user-controlled.
- Validate file signatures as well as MIME/extension; protect against malformed/polyglot files, decompression bombs and malicious payloads.
- Content rights/permission confirmation for photos, video, audio and music; provide an IP complaint/takedown path. Do not assume a user owns licensed music merely because it is in the device gallery.
- Captions/subtitles for video, meaningful alt text or accessible descriptions for images where feasible, accessible playback controls, mute/autoplay/data-saver preferences and reduced-motion behavior.
- Ensure content moderation/inspection is complete before content reaches the audience promised by its privacy setting.
- Preserve drafts and publishing state across app backgrounding, termination, network loss and retry without duplicate posts.

**Hard dependency:** P3 media journeys cannot be accepted as complete until P2-005's real provider, inspection and lifecycle gates pass. A disabled media path may be carried only as an explicitly disabled capability, never shown as a completed working feature.

### P3-E — Status, feed and group lifecycle correctness

**Required:**
- Story expiry uses server-authoritative time and a reliable worker/sweeper with retry/recovery; expired stories cannot be read through cached thumbnails, old links or media grants.
- Define whether views/reactions are counted once, how owner/viewer permissions work, and how audience/block changes affect existing stories.
- Feed pagination is bounded and stable under new posts/deletions; interactions are idempotent and protected by uniqueness/concurrency constraints.
- Define post edit/delete, comment edit/delete, pin/disable comments, hide/report and reshare semantics; do not leave lifecycle actions unspecified.
- Specify baseline feed ranking inputs and user controls (e.g., following/chronological view where approved); prevent spam/engagement manipulation and document fallback when ranking is unavailable.
- Group invite links are revocable, expiring and role-limited; membership changes are auditable; group owners/admins/moderators cannot silently escalate privileges.
- Distinguish group feed/community membership (P3) from persistent group chat/realtime delivery (P4).

### P3-F — Notifications, analytics and localization boundaries

**Required:**
- P3 emits durable, versioned, deduplicated domain events for follows, comments, reactions, mentions, group invitations/moderation and Status interactions where approved.
- Notification previews must not leak private post/story/profile content on a locked screen or to an unauthorized recipient. Full push delivery remains P4/provider-gated.
- Define user notification preferences and event privacy without claiming FCM/APNs delivery before verified.
- Use privacy-safe analytics; do not collect private post/message bodies or expose individual user prompts/content to admins by default.
- All UI strings, dates, times and pluralization are localization-ready; store timestamps in UTC and render in user locale/time zone. Full Hausa, Igbo and Yorùbá language packs remain in the approved later localization phase, not silently pulled into P3.

## 4. CAN DEFER SAFELY — keep visible in the roadmap

These are not P3 acceptance blockers if their routes/capabilities are not falsely presented as working and dependencies are recorded:

- Full staff/Owner Admin console, advanced moderation queues, policy analytics and scaled moderation staffing tools — Phase 9; P3 still needs minimum UGC reporting/blocking/filtering and an operational response process.
- Persistent group chat, message transport, realtime presence and full push delivery — Phase 4.
- Universal search, trending discovery, advanced recommendations and Marketplace implementation — Phase 5. P3 must not ship fake product cards or pretend Marketplace is complete; only render real approved data and canonical entry points.
- AI Assistant, AI content generation and autonomous/contextual actions — Phase 6. Create Studio should not depend on AI.
- Full localization packs, country/currency rollout and RTL validation where applicable — Phase 9; P3 must be localization-ready.
- Live wallet, checkout, custody/escrow, transfers, withdrawals and payouts — later gated phases; never activate under P3.
- Advanced creator monetization, paid boosts, ads, live streaming and calling — only in their approved later/gated scope.

## 5. Additional phase-exit evidence required

P3 exit review must include:
1. Feature-ID/route/task traceability showing every P3 ID and every P3 route has an accepted disposition.
2. API contract tests and database constraints for authorization, uniqueness, idempotency, pagination, expiry and concurrent updates.
3. Multi-account privacy matrix covering all profile/post/story/group/media read paths and relationship changes.
4. UGC abuse tests: report, block, filtering, moderation action, appeal, repeat offender, rate limit and audit.
5. Account lifecycle tests: OTP abuse, recovery, session revocation, deletion request, deletion propagation, export/access request and legal retention exception.
6. Media tests: malicious/malformed upload, EXIF privacy, size/type/checksum, inspection pending/rejected/ready, processing failure, retry/cancel, orphan cleanup and authorized media reads.
7. Accessibility tests: TalkBack/VoiceOver, text scaling, contrast, touch targets, captions, alt text, reduced motion and compact-device layout.
8. Weak-network/offline/app-kill/resume tests for drafts, uploads, publishing and story expiry.
9. Performance/load evidence for feed pagination, media upload/playback and abusive request bursts, with measured thresholds and safe degradation.
10. Moderation and support runbook, published contact path, escalation/CSAM/IP process and named response owner.
11. Exact integrated SHA, exact-head CI, Android/iOS build/runtime evidence, physical OPPO A5 results and all known carry-forward items.

## 6. Hard dependencies and phase boundary

- P2 remains ACTIVE/PARTIAL. No P3 production implementation until P2 is formally closed on one exact integrated candidate and P3 is declared active under DEC-048.
- P2-004 identity/session security, P2-005 real media provider/inspection, P2-007 durable events and P2-008 privacy/security defaults are direct P3 dependencies.
- Do not call P3 complete while required UGC safety, account/data lifecycle, media inspection, privacy enforcement or accessibility tests are missing.
- Phase 9's wider trust/admin programme cannot be used to defer baseline safeguards needed by P3 UGC.
- Legal interpretation, age assurance, NDPA/DPIA and cross-border processing decisions require qualified privacy/legal review; this technical review is not legal advice.

## 7. External standards and primary-source basis

- OWASP ASVS 5.0.0 — backend/web security verification: https://asvs.owasp.org/
- OWASP API Security Top 10 — object/property/function authorization, resource consumption and sensitive business-flow abuse: https://owasp.org/www-project-api-security/
- OWASP MASVS/MASTG — mobile storage, auth, network, platform and privacy testing: https://mas.owasp.org/MASVS/
- NIST SP 800-218 SSDF — secure development lifecycle: https://csrc.nist.gov/pubs/sp/800/218/final
- Apple App Review Guideline 1.2 — UGC filtering, reporting, response, blocking and contact: https://developer.apple.com/app-store/review/guidelines/
- Google Play UGC policy — Terms acceptance, reporting, blocking and ongoing moderation: https://support.google.com/googleplay/android-developer/answer/9876937
- Google Play account deletion and privacy policy requirements: https://support.google.com/googleplay/android-developer/answer/18977446
- Nigeria Data Protection Act 2023 and NDPC Guidance — data rights, high-risk DPIA and cross-border processing: https://ndpc.gov.ng/
- WCAG 2.2 and mobile application guidance: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/TR/wcag2mobile-22/

These references are engineering and policy baselines, not certification or legal advice. Recheck current versions and exact applicability before release.

## 8. Final recommendation

**P3 scope: RETAIN WITH REQUIRED ACCEPTANCE-CRITERIA EXPANSION.** No new bottom tab or parallel social subsystem is recommended. Keep the seven approved tasks, but include P3-A through P3-F in the task contracts and test matrix before assigning parallel implementation. The P3-007 cross-cutting task owns integrated verification; it does not own all implementation.

**Phase status: P3 ACTIVE (2026-12-17).** P2 phase progression was accepted with restricted carry-forward. This report remains an independent acceptance-gap review, not a claim that P3 is complete or that public UGC/production release is authorized.
