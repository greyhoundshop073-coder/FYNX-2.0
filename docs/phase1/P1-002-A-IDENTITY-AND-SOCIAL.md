# FYNX 2.0 — P1-002 Buildable Specifications (A): Identity and Social

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** ID-001..004 (4), SOC-001..007 (7) = **11 Feature Register IDs**
**Companions:** `-B` (Create, Messaging), `-C` (Marketplace core), `-D` (Marketplace gated),
`-E` (Wallet, Payments, AI), `-F` (Platform), `-G` (Safety, Admin, Business, Compliance)

Every ID uses the same 17-field template. Fields are numbered in the template legend in
`P1-002-TEMPLATE-AND-CONVENTIONS.md`. Dispositions are fixed by `P1-001-RELEASE-SCOPE-MATRIX.md`
and are not re-litigated here.

---

## Template fields (applied to every feature below)

1 Problem and user value · 2 Personas and permissions · 3 Entry points and screen placement ·
4 Primary journey · 5 Alternate and connected journeys · 6 Sections, controls and actions ·
7 States (loading/empty/success/validation/failure/offline/retry/disabled) ·
8 Client state vs server authority · 9 API contracts · 10 Data entities and lifecycle ·
11 Auth, authorization, privacy, consent · 12 Notifications, deep links, analytics, audit, moderation ·
13 Idempotency, concurrency, abuse, recovery · 14 Dependencies and external providers ·
15 Disposition · 16 Acceptance criteria · 17 Test evidence

---

## ID-001 — Registration, login, verification and recovery

**Disposition:** CORE · **Personas:** all (PM, CR, BY, SL, BO, MO, SU, AD) · **Domain owner:** Identity

**1. Problem and value.** Without a trustworthy account there is no identity, no ownership and no
recoverable access. Value: a user reaches a usable account in under two minutes on a weak network
without losing progress, and can always recover access.

**2. Personas and permissions.** Anonymous → registered member. Registration creates exactly one
personal identity (A1). Staff roles are never self-assigned; they are granted by ADM-001.

**3. Entry points and placement.** First launch gate; `Me` tab when unauthenticated; deep links to
protected routes; "Sign in" from a shared product link.

**4. Primary journey.** Open app → choose language (GLO-001) → enter phone **or** email → receive
one-time code → verify → set display name and handle → optional profile photo → accept terms and
privacy (CMP-002 records version) → land on Home.

**5. Alternate and connected journeys.** Existing user sign-in; forgotten password/code recovery;
switch device; resume an interrupted registration (the partial account is resumable, never orphaned);
a user who taps a deep link before registering is returned to that exact target after verification.

**6. Sections, controls and actions.** Identifier input with country/region selector; code entry with
resend and countdown; password field with visibility toggle and strength guidance; terms/privacy
acceptance with links; primary "Continue"; secondary "Use email instead" / "Use phone instead";
"Having trouble?" recovery entry.

**7. States.** *Loading:* button shows progress, inputs disabled, no double submit. *Empty:* not
applicable. *Success:* transition to Home with a single confirmation. *Validation:* inline, field-level,
on blur not per keystroke; identifier format errors name the fix. *Failure:* wrong code (attempts
remaining shown), expired code (resend offered), rate-limited (cooldown stated in plain language),
network failure (retry preserved, inputs retained). *Offline:* submission blocked with an honest
message; the form is never silently cleared. *Retry:* idempotent — retrying a successful registration
does not create a second account. *Disabled:* submit disabled until the identifier is plausibly valid.

**8. Client state vs server authority.** Client holds form state, resend countdown and validation
hints only. The server alone decides whether an identifier is verified, whether an account exists,
whether a code is valid, and whether the session is authenticated. Client never infers account
existence from a response shape (enumeration protection).

**9. API contracts (proposed).**
`POST /v1/auth/register/start` → `{identifier, channel, locale}` → `202 {requestId, resendAfterSeconds}` (no account-exists signal)
`POST /v1/auth/register/verify` → `{requestId, code}` → `201 {sessionToken, refreshToken, user{id,handle,displayName}, consentVersion}`
`POST /v1/auth/login` → `{identifier, credential}` → `200 {sessionToken, refreshToken, user}`
`POST /v1/auth/recovery/start` → `202 {requestId}`; `POST /v1/auth/recovery/complete` → `200 {sessionsRevoked: true}`
Errors: `400 invalid_input`, `401 invalid_credential`, `409 already_registered` (only after verification), `429 rate_limited {retryAfterSeconds}`, `503 dependency_unavailable`.

**10. Data entities.** `User` (id, handle, displayName, status, locale, timezone, createdAt, deletedAt),
`AuthIdentifier` (userId, type[phone|email], normalizedValue, verifiedAt), `VerificationRequest`
(id, identifier, channel, codeHash, expiresAt, attempts, consumedAt), `Session` (id, userId, deviceId,
issuedAt, expiresAt, revokedAt), `ConsentRecord` (userId, policyVersion, acceptedAt, ip?—minimised).
Lifecycle: registration → active → (deactivated | suspended) → deleted (soft, then hard per retention OD-26).

**11. Auth, authorization, privacy, consent.** Registration is the only unauthenticated write path
besides recovery. Codes are hashed at rest, single-use, short-lived, and rate-limited per identifier
and per IP. Consent is recorded with an explicit policy version; no pre-ticked boxes. Identifiers are
normalised (E.164 / lowercase email) before storage. No PII in URLs or logs.

**12. Notifications, deep links, analytics, audit, moderation.** Verification and recovery messages
are transactional and not user-mutable (OD-20). Audit events: `account.created`,
`account.login_succeeded`, `account.login_failed`, `account.recovery_completed`, `account.consent_recorded`.
Analytics records funnel steps without identifiers. Deep links requiring auth are held, not dropped.

**13. Idempotency, concurrency, abuse, recovery.** `register/start` and `register/verify` accept an
`Idempotency-Key`; a repeated verify with the same key returns the original session. Concurrent
verification of the same code succeeds once. Abuse controls: per-identifier and per-IP limits, escalating
cooldown, code attempt cap (then invalidate), bot-resistance at the provider boundary. Recovery revokes
all sessions on completion and notifies the account owner.

**14. Dependencies and providers.** SMS/email delivery provider (CMP-007 inventory), ID-003 (sessions),
CMP-002 (consent), GLO-001 (locale). External: an SMS aggregator — selection gated under vendor review.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-001a: a new user completes registration on a 2G-class connection without
losing entered data. AC-001b: no response reveals whether an account exists before verification.
AC-001c: a wrong code five times invalidates the code and offers resend. AC-001d: every registration
stores a consent version. AC-001e: retrying a completed registration creates no duplicate account.

**17. Test evidence.** Unit: identifier normalisation, code hashing, attempt counting. Contract: the five
endpoints above including error shapes. Integration: real database uniqueness on normalised identifier.
E2E: registration → Home. Security: enumeration probing, rate-limit enforcement, session fixation.
Status: **NOT RUN** (no implementation exists in Phase 1).

---

## ID-002 — Profile, identity and role switching

**Disposition:** CORE · **Personas:** PM, CR, BY, SL, BO · **Domain owner:** Identity

**1. Problem and value.** Users need a truthful representation of themselves and, for sellers, a
separate business face. Value: one account, clearly presented identities, no accidental posting as
the wrong party.

**2. Personas and permissions.** A member edits only their own profile. A business profile is edited by
its owner and permitted staff (OD-17/OD-18). Moderators may not edit profiles; they may restrict them.

**3. Entry points and placement.** `Me` tab header; profile from any avatar tap; post/comment author
tap; seller identity from a product card (MKT-004).

**4. Primary journey.** Open `Me` → tap Edit → change photo, display name, handle, bio, links →
save → profile reflects the change everywhere it is referenced.

**5. Alternate and connected journeys.** Switch active identity when a user owns a business profile;
view another user's profile from a feed item; view a shop from a seller link; block/report from a
profile (SAF-001); message from a profile (MSG-001).

**6. Sections, controls and actions.** Header (avatar, name, handle, identity switch); stats (posts,
followers, following); primary actions (Edit / Follow / Message); content tabs; business section when
applicable; overflow (share, block, report, copy handle).

**7. States.** *Loading:* skeleton header and first content row. *Empty:* "No posts yet" with a Create
prompt for own profile, nothing for others. *Success:* optimistic update with server confirmation and
rollback on failure. *Validation:* handle format, uniqueness, reserved words. *Failure:* inline error,
entered values preserved. *Offline:* cached profile readable; edits queued or blocked with a clear
message — never a false "saved". *Disabled:* restricted profile shows a reason, not a blank screen.

**8. Client state vs server authority.** Client caches the last-known profile for offline reading.
Server decides handle uniqueness, permission to edit, restriction status and which identity the session
may act as.

**9. API contracts (proposed).**
`GET /v1/users/{handle}` → `200 {profile, identity, permissions}`
`PATCH /v1/me/profile` → `{displayName?, bio?, avatarMediaId?, links?}` → `200 {profile}`
`PATCH /v1/me/handle` → `{handle}` → `200` | `409 handle_taken` | `422 reserved_handle`
`POST /v1/me/identity/switch` → `{identityId}` → `200 {sessionContext}`

**10. Data entities.** `Profile` (userId, displayName, bio, avatarMediaId, links[]),
`Handle` (value, userId, changedAt, history), `BusinessProfile` (id, ownerUserId, name, category,
verificationStatus), `IdentityMembership` (businessProfileId, userId, role).

**11. Auth, authorization, privacy, consent.** Profile visibility is a privacy control: public,
followers-only or private, with private profiles requiring approval to follow. Email and phone are
never public. Handle changes are rate-limited and recorded historically to prevent impersonation.
Business identity requires BIZ-001 verification before showing verified status.

**12. Notifications, deep links, analytics, audit, moderation.** Follow requests (NTF-003), profile
mentions, verification decisions. Deep link `/u/{handle}` and `/b/{slug}` with deleted/private/
unauthorized fallbacks (P1-003). Audit: `profile.updated`, `handle.changed`, `identity.switched`.
Moderation: profile fields enter the same UGC pipeline as posts (CMP-003).

**13. Idempotency, concurrency, abuse, recovery.** Handle change is transactional and unique-constrained.
Concurrent edits last-write-wins with a version field to detect conflicts. Impersonation abuse is
mitigated by handle history, reserved-name protection and report flow. Avatar upload reuses CRT-004.

**14. Dependencies and providers.** ID-001, CRT-004, BIZ-001, SAF-001, NTF-003.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-002a: a handle change either fully succeeds or leaves the old handle
valid. AC-002b: a private profile exposes no post content to a non-follower. AC-002c: identity switching
changes the actor on the next write and is visible in the UI before the write. AC-002d: offline profile
view never presents stale data as fresh.

**17. Test evidence.** Unit: handle validation, visibility rules. Contract: endpoints above. Integration:
handle uniqueness under concurrency. E2E: edit profile, switch identity, post as business. Accessibility:
profile header focus order and screen-reader labels. Status: **NOT RUN**.

---

## ID-003 — Sessions, devices and active-login control

**Disposition:** CORE · **Personas:** all authenticated · **Domain owner:** Identity

**1. Problem and value.** Users share devices and lose phones. Value: the user can see and revoke
access, and a stolen session is not permanent.

**2. Personas and permissions.** A user manages only their own sessions. Support may trigger a forced
logout with an audit record, never inspect message content (A3, OD-19).

**3. Entry points and placement.** `Me → Settings → Security → Active sessions`.

**4. Primary journey.** Open Security → see devices with last-active time and approximate location →
recognise an unknown device → revoke it → confirm.

**5. Alternate and connected journeys.** "Log out everywhere" after a password/code reset; new-device
sign-in sends a security notice; a revoked device's next request fails with a clear re-auth prompt.

**6. Sections, controls and actions.** Device list (name, platform, last active, current-device badge);
per-device Revoke; "Sign out all other devices"; current session details.

**7. States.** *Loading:* list skeleton. *Empty:* impossible for an authenticated user (current device
always listed) — if empty, show an error, not a false empty state. *Success:* revoked device removed
with confirmation. *Validation:* not applicable. *Failure:* revoke fails → device stays listed with a
retry, never optimistically removed without confirmation. *Offline:* list served from cache marked
stale; revoke disabled with explanation. *Disabled:* revoking the current device signs out with a warning.

**8. Client state vs server authority.** Server is the only authority on session validity. Client
treats a `401 session_revoked` as a hard sign-out, not a retryable error.

**9. API contracts (proposed).**
`GET /v1/me/sessions` → `200 {sessions[{id, deviceName, platform, lastActiveAt, approximateLocation, current}]}`
`DELETE /v1/me/sessions/{id}` → `204` | `403 not_owner`
`POST /v1/me/sessions/revoke-others` → `200 {revokedCount}`

**10. Data entities.** `Session` (id, userId, deviceId, refreshTokenHash, issuedAt, lastSeenAt,
expiresAt, revokedAt, revokeReason), `Device` (id, userId, name, platform, firstSeenAt).

**11. Auth, authorization, privacy, consent.** Approximate location is derived and coarsened, never
precise. Session tokens are rotated on refresh; refresh tokens are stored hashed. Revocation is
immediate at the authorization layer, not merely at expiry.

**12. Notifications, deep links, analytics, audit, moderation.** Security notice on new device
(non-mutable, OD-20). Audit: `session.created`, `session.revoked`, `session.revoked_all`. Deep link
`/settings/security/sessions`.

**13. Idempotency, concurrency, abuse, recovery.** Revoking an already-revoked session returns `204`
(idempotent). Concurrent refresh with a rotated token must not create two valid sessions. Abuse:
impossible-travel and rapid-revocation patterns raise SAF-003 risk signals.

**14. Dependencies and providers.** ID-001, NTF-003, SAF-003.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-003a: a revoked session cannot make an authenticated request. AC-003b:
the current device is always identifiable. AC-003c: "revoke others" leaves exactly one session. AC-003d:
location shown is coarse, not GPS-precise.

**17. Test evidence.** Unit: token rotation. Integration: revocation propagation. Security: replay of a
revoked token, concurrent refresh. Status: **NOT RUN**.

---

## ID-004 — Account security and verification hardening

**Disposition:** CORE · **Personas:** all · **Domain owner:** Identity / Security

**1. Problem and value.** Account takeover is the highest-impact failure in a social marketplace.
Value: strong defaults the user does not have to configure.

**2. Personas and permissions.** Users manage their own security settings. Admins may enforce policy
(ADM-001) but cannot read credentials.

**3. Entry points and placement.** `Me → Settings → Security` (password, two-step, trusted devices);
prompted contextually after risky events.

**4. Primary journey.** Enable two-step → verify current credential → confirm a second factor →
receive recovery codes → acknowledge.

**5. Alternate and connected journeys.** Change password (revokes other sessions); disable two-step
(requires re-authentication); recovery when the second factor is lost (identity check path); security
alert resolution after a suspicious login.

**6. Sections, controls and actions.** Password change; two-step toggle with method choice; recovery
codes (view, regenerate, copy); trusted devices; recent security activity; "sign out everywhere".

**7. States.** *Loading:* settings skeleton with controls disabled. *Empty:* "No recovery codes
generated" with a generate action. *Success:* explicit confirmation naming what changed. *Validation:*
password policy, current-password required, code format. *Failure:* wrong current password blocks the
change without revealing policy internals. *Offline:* all security mutations blocked (never queued) —
queuing a credential change is unsafe. *Disabled:* two-step unavailable until an identifier is verified.

**8. Client state vs server authority.** Client never stores recovery codes server-side after display;
the server stores only hashes. The server enforces re-authentication windows for sensitive changes.

**9. API contracts (proposed).**
`POST /v1/me/security/password` → `{currentCredential, newCredential}` → `200 {sessionsRevoked}`
`POST /v1/me/security/two-step/start` → `200 {method, challengeId}`
`POST /v1/me/security/two-step/confirm` → `{challengeId, code}` → `201 {recoveryCodes[]}`
`DELETE /v1/me/security/two-step` → `{currentCredential}` → `204`
`GET /v1/me/security/activity` → `200 {events[]}`

**10. Data entities.** `Credential` (userId, type[password|otp], hash, updatedAt),
`SecondFactor` (userId, method, secretHash, confirmedAt, disabledAt), `RecoveryCode`
(userId, codeHash, usedAt), `SecurityEvent` (userId, type, at, deviceId, outcome).

**11. Auth, authorization, privacy, consent.** Sensitive mutations require a re-authentication window
(e.g. a recent credential proof) and are rate-limited. Secrets are hashed with a memory-hard function.
Recovery codes are shown exactly once. Security events retain minimal data (no IP beyond coarse
region where not required).

**12. Notifications, deep links, analytics, audit, moderation.** Non-mutable security notifications for
password change, two-step change, new device, recovery use. Audit: `security.password_changed`,
`security.two_step_enabled`, `security.two_step_disabled`, `security.recovery_code_used`.

**13. Idempotency, concurrency, abuse, recovery.** Password change is transactional with session
revocation. Concurrent two-step confirmations succeed once. Abuse: credential-stuffing detection,
progressive delay, notification on every failed burst threshold. Recovery path is deliberately slower
and requires out-of-band verification rather than weakening the factor.

**14. Dependencies and providers.** ID-001, ID-003, NTF-003, SAF-003, CMP-002.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-004a: a password change revokes other sessions and notifies the owner.
AC-004b: recovery codes are single-use and displayed once. AC-004c: disabling two-step requires a
current credential. AC-004d: security notifications cannot be muted.

**17. Test evidence.** Unit: hashing, code generation, re-auth window. Integration: session revocation
after password change. Security: brute-force resistance, code reuse rejection. Status: **NOT RUN**.

---

## SOC-001 — Feed, posts, comments, reactions, follows

**Disposition:** CORE · **Personas:** PM, CR, BY, BO · **Domain owner:** Social

**1. Problem and value.** This is the "Connect" half of the product promise. Value: a user sees
relevant activity from people they chose, and can contribute in seconds.

**2. Personas and permissions.** Any verified member may post, comment and react within rate limits.
Private profiles restrict reach. Blocked relationships remove content bidirectionally (SAF-001).

**3. Entry points and placement.** `Home` tab (feed); `Create` tab (compose); profile content tabs;
post detail from a notification or shared link.

**4. Primary journey.** Open Home → scroll feed → tap Create → write text, attach media → post →
post appears at the top with a success confirmation and is visible to permitted followers.

**5. Alternate and connected journeys.** Comment on a post; react; follow/unfollow from a post author;
share a post to a message (MSG-001); save a post (SOC-002 CORE portion); report or block (SAF-001);
open a product mentioned in a post (MKT-003); author profile view.

**6. Sections, controls and actions.** Feed item: author identity, timestamp, text, media, product
attachment card, action row (comment, react, share, save, overflow). Composer: text field, media
picker, audience selector, product attach, post button, draft save. Comments: list, input, reply,
like, report.

**7. States.** *Loading:* three skeleton cards, not a spinner over an empty area. *Empty:* first-run
explains follows and offers Discover; a filtered-empty state names the active filter. *Success:*
optimistic insert with server id, replaced on confirmation. *Validation:* empty post blocked; over-length
counter; unsupported media rejected with reason. *Failure:* post fails → draft preserved with retry, never
silently discarded. *Offline:* read cached feed labelled "showing saved posts"; compose allowed only with
an explicit queued-draft indicator. *Retry:* idempotent post creation. *Disabled:* posting disabled when
the account is restricted, with the reason and appeal entry (SAF-002).

**8. Client state vs server authority.** Client holds feed cache, draft text and optimistic items. The
server decides ranking, visibility, block filtering, rate limits and the canonical post body. Client
never renders a post the server would refuse to show.

**9. API contracts (proposed).**
`GET /v1/feed?cursor=` → `200 {items[{id, author, body, media[], productRef?, counts, viewerState}], nextCursor}`
`POST /v1/posts` (Idempotency-Key) → `{body, mediaIds[], audience, productRef?}` → `201 {post}`
`DELETE /v1/posts/{id}` → `204` | `403 not_owner`
`POST /v1/posts/{id}/comments` → `201 {comment}`; `GET /v1/posts/{id}/comments?cursor=`
`PUT /v1/posts/{id}/reaction` → `{type}` → `200 {counts, viewerReaction}`
`POST /v1/users/{id}/follow` / `DELETE` → `204`
Errors: `422 content_rejected {reason}`, `429 rate_limited`, `403 restricted`.

**10. Data entities.** `Post` (id, authorId, body, audience, status, createdAt, editedAt, deletedAt),
`PostMedia` (postId, mediaId, order), `Comment` (id, postId, authorId, body, parentId, status),
`Reaction` (targetType, targetId, userId, type), `Follow` (followerId, followeeId, state[pending|active]),
`ProductRef` (postId, productId — reference only, no price copy).

**11. Auth, authorization, privacy, consent.** Post visibility is enforced server-side per viewer using
audience + block + privacy rules. Authors may delete their own posts; deletion is soft with a retention
window. Content enters moderation (CMP-003). No PII beyond what the author chose to publish.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications for comments, reactions,
follows, mentions (deduplicated, NTF-003). Deep link `/p/{id}` with deleted/private/blocked fallbacks.
Audit: `post.created`, `post.deleted`, `moderation.post_removed`. Analytics: impression and engagement
events without content bodies.

**13. Idempotency, concurrency, abuse, recovery.** Post creation idempotent by key. Reaction toggling is
last-write-wins per user per target. Follow state transitions are transactional. Abuse: per-user posting
rate limits, duplicate-content detection, spam/velocity signals to SAF-003, media scanning in CRT-004.

**14. Dependencies and providers.** ID-001/002, CRT-004, SAF-001, SAF-003, NTF-003, SRCH-001, GLO-001,
MKT-010 (product reference).

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-SOC001a: a blocked user's posts never appear in the blocker's feed.
AC-SOC001b: a failed post preserves the draft and offers retry. AC-SOC001c: private-profile posts are
invisible to non-followers in feed, search and deep link. AC-SOC001d: reaction counts are consistent
across feed and detail. AC-SOC001e: a restricted account sees the reason and appeal entry instead of a
silent failure.

**17. Test evidence.** Unit: visibility predicate, rate limiter, reaction toggle. Contract: feed and post
endpoints. Integration: block filtering in a real query. E2E: compose→post→comment→react. Performance:
feed page latency target. Status: **NOT RUN**.

---

## SOC-002 — Saves, sharing, Status/Stories and groups (split ID)

**Disposition:** CORE for **saves and sharing**; **LATER (R2)** for **Status/Stories** and **groups**.
This intra-ID split is recorded in `P1-001-RELEASE-SCOPE-MATRIX.md` and requires Project Lead
confirmation (**OD-03**). No new Feature Register IDs are created.

**1. Problem and value.** Saves let users keep intent (especially products); sharing extends reach;
Status and groups deepen connection but are not required for a coherent R1.

**2. Personas and permissions.** Any member may save and share. Story publishing is limited to verified
accounts when enabled; groups introduce group roles (owner, admin, member) — R2.

**3. Entry points and placement.** Save/share from the post action row and product detail (MKT-003);
saved collection at `Me → Saved`. Status rail on Home — **R2**. Groups entry inside Discover — **R2**.

**4. Primary journey (R1).** Long-press or tap Save on a product or post → confirmation → item appears
in `Me → Saved`, grouped by type. Share → choose destination (message, copy link, external share sheet).

**5. Alternate and connected journeys.** Share a product into a message (MSG-001); save from search
results; remove from Saved; share a profile; external share returns into a deep link (P1-003).

**6. Sections, controls and actions.** Save toggle with state; share sheet with destinations; Saved
screen with tabs (posts, products), removal, empty state.

**7. States.** *Loading:* toggle disabled during the request. *Empty:* Saved shows "Nothing saved yet"
with a Discover prompt. *Success:* immediate toggle confirmation. *Validation:* none. *Failure:* toggle
reverts with a brief message. *Offline:* toggles disabled with explanation; Saved readable from cache.
*Disabled:* sharing a private/deleted item is refused with a reason.

**8. Client state vs server authority.** Client may optimistically toggle but must revert on failure.
Server owns the saved collection and share-link validity.

**9. API contracts (proposed).**
`PUT /v1/saves` → `{targetType, targetId}` → `204`; `DELETE /v1/saves/{targetType}/{targetId}` → `204`
`GET /v1/me/saves?type=&cursor=` → `200 {items[], nextCursor}`
`POST /v1/share-links` → `{targetType, targetId}` → `201 {url, expiresAt?}`

**10. Data entities.** `Save` (userId, targetType, targetId, createdAt), `ShareLink` (id, targetType,
targetId, createdBy, createdAt, revokedAt), `ShareEvent` (id, linkId, channel, at) — aggregated, not
per-recipient where avoidable.

**11. Auth, authorization, privacy, consent.** Saves are private to the owner by default and never
exposed on the profile without explicit user choice. Share links respect the target's visibility at
resolution time, not creation time.

**12. Notifications, deep links, analytics, audit, moderation.** Share links resolve through P1-003
fallbacks. Analytics: share channel counts. Audit: `save.created`, `save.removed`. Shared content is
subject to the same moderation as its source.

**13. Idempotency, concurrency, abuse, recovery.** Save is idempotent (put semantics). Share-link
creation is rate-limited to prevent enumeration. Revoked links fail closed.

**14. Dependencies and providers.** SOC-001, MKT-003, MSG-001, P1-003 route registry, external share
sheet (platform API).

**15. Disposition.** CORE (saves, sharing) / LATER R2 (Status, groups).

**16. Acceptance criteria.** AC-SOC002a: a saved item survives app restart and is visible only to its
owner. AC-SOC002b: a share link to a now-private item resolves to the fallback, not the content.
AC-SOC002c: save toggling offline never reports success. AC-SOC002d: Saved empty state is actionable.

**17. Test evidence.** Unit: save toggle idempotency. Integration: visibility at link resolution.
E2E: save a product, find it in Saved, share it. Status: **NOT RUN**.

---

## SOC-003 — Short video creation and playback

**Disposition:** CORE · **Personas:** PM, CR, BY · **Domain owner:** Social / Media

**1. Problem and value.** Short video is the dominant discovery format; without it Discover has no
moving surface. Value: a creator publishes a short video that plays on a weak connection.

**2. Personas and permissions.** Any verified member may publish; private profiles restrict reach;
restricted accounts cannot publish (SAF-002).

**3. Entry points and placement.** `Discover` video surface; Home feed cards; profile video tab; entry
to creation from `Create` (CRT-003).

**4. Primary journey.** Open Discover → video plays muted with caption and author → tap to unmute →
scroll to next → react, comment, share or open the product/author.

**5. Alternate and connected journeys.** Open from a shared link; open author profile; open the attached
product (MKT-003); report a video (SAF-001); continue watching after a call interruption.

**6. Sections, controls and actions.** Player (play/pause, mute, progress, scrub), overlay (author,
caption, sound), action rail (react, comment, share, save, overflow), product chip when attached.

**7. States.** *Loading:* poster frame plus progress, never a black rectangle. *Empty:* "No videos yet"
with a Discover prompt. *Success:* autoplay next. *Validation:* upload constraints enforced before
upload begins. *Failure:* playback error offers retry and a lower-quality option. *Offline:* only
previously cached videos playable, clearly labelled. *Retry:* resumes from the last position.
*Disabled:* unavailable when data-saver mode is on — show a still with an explicit play action.

**8. Client state vs server authority.** Client controls playback, buffering and preloading of at most
one next item. Server decides eligibility, visibility and moderation status. A video removed by
moderation must not continue playing from cache without a status recheck.

**9. API contracts (proposed).**
`GET /v1/videos/feed?cursor=` → `200 {items[{id, playbackUrl, posterUrl, durationMs, author, caption, productRef?, counts}]}`
`POST /v1/videos` (Idempotency-Key) → `{mediaId, caption, productRef?}` → `201 {video, processingState}`
`GET /v1/videos/{id}` → `200 {video}` | `404 removed` | `403 restricted`

**10. Data entities.** `Video` (id, authorId, mediaId, caption, durationMs, status[processing|ready|
rejected|removed], createdAt), `VideoPlayback` (aggregated view events), `VideoAsset`
(videoId, resolution, url, bytes).

**11. Auth, authorization, privacy, consent.** Playback URLs are short-lived signed URLs bound to the
viewer, not permanent public links. Visibility follows audience + block + privacy rules. No precise
location or device identifiers in analytics.

**12. Notifications, deep links, analytics, audit, moderation.** Deep link `/v/{id}` with removed/private
fallbacks. Notifications for comments/reactions (NTF-003). Analytics: watch time buckets, completion rate.
Audit: `video.created`, `moderation.video_removed`. Moderation: automated scan then human review queue
(ADM-002) for flagged content.

**13. Idempotency, concurrency, abuse, recovery.** Upload idempotent by key; processing is asynchronous
and reports state. Abuse: per-user upload limits, duplicate detection, copyright report path (CMP-010).
Recovery: interrupted upload resumes via CRT-004's resumable protocol.

**14. Dependencies and providers.** CRT-004 (mandatory), CRT-003, SOC-001, SAF-001, CMP-003, CMP-010,
NTF-003, GLO-001.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-SOC003a: playback starts within the agreed budget on a throttled
connection or shows an honest loading state. AC-SOC003b: a moderated video stops being served within
the moderation SLA. AC-SOC003c: playback URLs cannot be reused by another viewer. AC-SOC003d: leaving
and returning restores position.

**17. Test evidence.** Unit: URL signing and expiry. Integration: processing state transitions.
E2E: publish→play→interact. Performance: startup time and buffer behaviour on throttled network.
Accessibility: captions/controls reachable. Status: **NOT RUN**.

---

## SOC-004 — Discovery ranking and recommendations

**Disposition:** CORE · **Personas:** PM, CR, BY · **Domain owner:** Discovery

**1. Problem and value.** "Discover" is one third of the product promise. Value: a new user with no
follows still finds something worth their time.

**2. Personas and permissions.** All members. Ranking respects block, privacy and moderation state
absolutely — a ranking model may never surface restricted content.

**3. Entry points and placement.** `Discover` tab default surface; Home "suggested" section;
empty-state recommendations after onboarding.

**4. Primary journey.** Open Discover with no follows → see a mixed surface (video, posts, products,
people) → tap a creator → follow → the surface adapts.

**5. Alternate and connected journeys.** Follow suggestions; product discovery handoff to Marketplace
(MKT-001); search handoff (SRCH-001); refresh for new content; "not interested" feedback.

**6. Sections, controls and actions.** Sectioned surface (For you, People, Videos, Products), refresh,
"not interested" on items, follow buttons, see-all entries into each domain.

**7. States.** *Loading:* section skeletons. *Empty:* cold-start surface with popular/verified content
and a clear explanation. *Success:* ranked items with a refresh affordance. *Validation:* none.
*Failure:* partial failure renders available sections and marks the failed one with retry, not a whole-page
error. *Offline:* cached surface labelled as saved. *Disabled:* data-saver mode reduces autoplay.

**8. Client state vs server authority.** Server owns ranking and eligibility. Client may cache a page
and apply "not interested" optimistically, reverting on failure.

**9. API contracts (proposed).**
`GET /v1/discover?cursor=&surface=` → `200 {sections[{id, title, items[], nextCursor}]}`
`POST /v1/discover/feedback` → `{itemType, itemId, signal[not_interested|report]}` → `204`

**10. Data entities.** `DiscoveryImpression` (userId?, itemType, itemId, at, position) — minimised,
`InterestSignal` (userId, itemType, itemId, type, at), `RankingConfig` (version, weights, activeFrom).

**11. Auth, authorization, privacy, consent.** Personalisation is opt-outable under CMP-002. Ranking
never uses protected attributes. Impression data is aggregated where possible; per-user history is
deletable. Anonymous discovery (OD-16) is bounded and rate-limited.

**12. Notifications, deep links, analytics, audit, moderation.** Every item deep-links to its canonical
route (P1-003). Analytics: section CTR and follow conversion. Audit: `ranking.config_changed` (privileged).
Moderation status is rechecked at render time.

**13. Idempotency, concurrency, abuse, recovery.** Feedback is idempotent per user per item. Ranking
degrades to reverse-chronological when the ranking service is unavailable — never to an empty surface.
Abuse: engagement manipulation signals to SAF-003.

**14. Dependencies and providers.** SOC-001, SOC-003, MKT-001, SRCH-003, SAF-001, GLO-001, OBS-001.

**15. Disposition.** CORE (R1). Ranking sophistication grows in later phases; R1 requires a correct,
explainable, fallback-safe ranker (OD-07).

**16. Acceptance criteria.** AC-SOC004a: blocked or moderated content never appears in any section.
AC-SOC004b: ranking failure degrades to chronological rather than empty. AC-SOC004c: "not interested"
removes the item from subsequent pages. AC-SOC004d: personalisation can be disabled and the surface
still works.

**17. Test evidence.** Unit: eligibility filter, fallback path. Integration: section assembly with one
failing source. E2E: cold start → follow → surface adapts. Security: privacy leakage in ranking inputs.
Status: **NOT RUN**.

---

## SOC-005 — Groups

**Disposition:** **LATER (R2)** · **Personas:** PM, CR, BO · **Domain owner:** Social

**1. Problem and value.** Groups build community but add a second permission model (group roles) and a
moderation surface. Value when built: durable communities around interests and businesses.

**2. Personas and permissions.** Group owner, group admin, member. Owner may delete; admin may moderate
members and content; member may post per group policy.

**3. Entry points and placement.** Discover → Groups; profile groups list; group invite deep link.

**4. Primary journey (R2).** Discover Groups → open a group → join (public) or request (private) →
see group feed → post within group.

**5. Alternate and connected journeys.** Invite a member; leave; report a group; group chat (MSG-002);
group-linked product collection.

**6. Sections, controls and actions.** Group header (name, member count, join state), tabs (feed, members,
about), composer, moderation menu for admins.

**7. States.** Standard set applies; additionally *join pending*, *removed from group*, *group archived*.

**8. Client state vs server authority.** Server owns membership and role; client renders only permitted
actions.

**9. API contracts (proposed, R2).** `GET /v1/groups/{id}`, `POST /v1/groups/{id}/join`,
`POST /v1/groups/{id}/posts`, `PATCH /v1/groups/{id}/members/{userId}`.

**10. Data entities.** `Group` (id, name, visibility, ownerId, createdAt), `GroupMember` (groupId, userId,
role, joinedAt, state).

**11. Auth, authorization, privacy, consent.** Private groups require approval. Group content is visible
only to members. Admin actions are audited.

**12. Notifications, deep links, analytics, audit, moderation.** Invite and post notifications; group
report path; audit for role changes and removals.

**13. Idempotency, concurrency, abuse, recovery.** Join is idempotent; role changes transactional; spam
controls per group.

**14. Dependencies and providers.** SOC-001, MSG-002, SAF-001, CMP-003, NTF-003.

**15. Disposition.** LATER (R2).

**16. Acceptance criteria (R2).** Non-members cannot read private group content; role changes take effect
immediately; leaving removes access.

**17. Test evidence.** Deferred with the feature; the R1 test suite must assert that group routes are
absent or explicitly disabled rather than half-implemented.

---

## SOC-006 — Status / Stories

**Disposition:** **LATER (R2)** · **Personas:** PM, CR · **Domain owner:** Social

**1. Problem and value.** Ephemeral sharing increases daily engagement. Value when built: lightweight,
time-bounded self-expression without permanent profile clutter.

**2. Personas and permissions.** Any verified member; visibility per audience selector; viewers list
visible to the author.

**3. Entry points and placement.** Status rail on Home; create from `Create`; view from a profile ring.

**4. Primary journey (R2).** Tap the status rail → view full-screen → advance automatically → reply or react.

**5. Alternate and connected journeys.** Publish a status; see viewers; delete early; reply into a DM.

**6. Sections, controls and actions.** Progress segments, author header, reply field, viewer list for the
author, delete, audience selector.

**7. States.** Standard set plus *expired* and *seen/unseen*.

**8. Client state vs server authority.** Server enforces expiry and audience; client never extends
lifetime locally.

**9. API contracts (proposed, R2).** `POST /v1/statuses`, `GET /v1/statuses/rail`, `POST /v1/statuses/{id}/view`.

**10. Data entities.** `Status` (id, authorId, mediaId, audience, expiresAt, deletedAt), `StatusView`
(statusId, viewerId, at).

**11. Auth, authorization, privacy, consent.** Expiry is authoritative and enforced server-side. Viewer
lists are visible only to the author.

**12. Notifications, deep links, analytics, audit, moderation.** Expiry-based cleanup job (REL-001);
audit for deletions; moderation applies before publication.

**13. Idempotency, concurrency, abuse, recovery.** Publication idempotent; expiry sweep must be idempotent
and survive worker restart.

**14. Dependencies and providers.** CRT-004, SOC-001, MSG-001, REL-001.

**15. Disposition.** LATER (R2).

**16. Acceptance criteria (R2).** Content is unreachable after expiry from every surface including
deep links and caches.

**17. Test evidence.** Deferred; R1 asserts the feature is not partially present.

---

## SOC-007 — Profile content surfaces

**Disposition:** CORE · **Personas:** PM, CR, BY, BO · **Domain owner:** Social

**1. Problem and value.** A profile is the destination for every discovery path. Value: a visitor can
judge a person or business and act within one screen.

**2. Personas and permissions.** Visitors see permitted content; the owner sees additional controls;
business profiles expose the shop surface (MKT-004).

**3. Entry points and placement.** Avatar tap anywhere; author tap; search result; deep link `/u/{handle}`.

**4. Primary journey.** Tap an author → profile loads with header and first content → browse tabs →
follow or message.

**5. Alternate and connected journeys.** Open a post detail; open a shop from a business profile; open a
shared product; block or report; switch to the seller identity.

**6. Sections, controls and actions.** Header; tab bar (Posts, Videos, Saved [owner only], Shop [business]);
pinned item; pagination; owner overflow (edit, share profile).

**7. States.** *Loading:* header skeleton plus content skeleton. *Empty:* per-tab empty copy. *Success:*
paginated list. *Failure:* per-tab retry without losing the header. *Offline:* cached header and first
page labelled stale. *Disabled:* restricted profile shows a banner with reason.

**8. Client state vs server authority.** Server decides tab visibility and per-viewer filtering; client
never shows a tab it cannot populate.

**9. API contracts (proposed).**
`GET /v1/users/{handle}/posts?cursor=`, `GET /v1/users/{handle}/videos?cursor=`,
`GET /v1/users/{handle}/saved?cursor=` (owner only), `GET /v1/business/{slug}/shop`

**10. Data entities.** Reuses `Post`, `Video`, `Save`, `BusinessProfile`. No new entity; profile surfaces
are projections.

**11. Auth, authorization, privacy, consent.** Saved tab is owner-only. Private profiles hide content
behind an approved follow. Business verification badge reflects BIZ-001 state only.

**12. Notifications, deep links, analytics, audit, moderation.** Deep links `/u/{handle}`; analytics on
follow conversion; audit for restriction changes.

**13. Idempotency, concurrency, abuse, recovery.** Cursor pagination is stable under inserts (cursor is
position-based, not offset). Abuse: profile scraping rate limits.

**14. Dependencies and providers.** ID-002, SOC-001, SOC-003, SOC-002, MKT-004, SAF-001.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-SOC007a: each tab paginates without duplicates or gaps. AC-SOC007b: the
Saved tab is unreachable for non-owners even by direct API call. AC-SOC007c: an empty tab explains why.
AC-SOC007d: restricted profiles do not leak content through any tab.

**17. Test evidence.** Unit: cursor stability. Integration: per-viewer tab filtering. E2E: profile →
post → follow. Security: direct access to owner-only tab. Status: **NOT RUN**.
