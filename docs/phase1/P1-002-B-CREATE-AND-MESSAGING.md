# FYNX 2.0 — P1-002 Buildable Specifications (B): Create and Messaging

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** CRT-001..004 (4), MSG-001..006 (6) = **10 Feature Register IDs**
**Template:** `P1-002-TEMPLATE-AND-CONVENTIONS.md` — the 17 fields and the eight states are defined there
and are not repeated here.

Create Studio and Messaging are the two places where FYNX either feels like a real product or does not.
They are also the two most likely places to lose a user's work, so the failure, offline and retry
sections below are deliberately strict.

---

## CRT-001 — Create Studio entry and mode selection

**Disposition:** CORE · **Personas:** PM, CR, BY · **Domain owner:** Create

**1. Problem and value.** The middle tab of five is `Create`, so it must open into a decision, not a
blank camera. Value: a user reaches the right creation mode in one tap, without wondering where to start.

**2. Personas and permissions.** Any verified member may create posts, videos and (R2) statuses.
Restricted accounts see the entry but are told why publishing is unavailable (SAF-002). Seller product
creation is not here — it lives in Seller Centre (MKT-009).

**3. Entry points and placement.** `Create` tab (centre of the five-tab shell); a compose action from a
profile; a "Create" prompt in empty feed/Discover states; a camera entry from the device share sheet
where the platform supports it.

**4. Primary journey.** Tap `Create` → a sheet or full screen offers Post, Video, Story (R2), Drafts →
choose Post → the composer opens with the keyboard raised and media options visible.

**5. Alternate and connected journeys.** Return to an unsaved draft from the entry screen; open Drafts to
resume or discard; from a product page a seller is routed to Seller Centre instead (explicitly, so the
user is not left in the wrong place); from a chat, share a photo into a post.

**6. Sections, controls and actions.** Mode tiles (Post, Video, Story [R2, visibly disabled with reason],
Drafts with a count badge); recent media strip; permission prompt for camera/microphone/library when first
needed; back/dismiss.

**7. States.** *Loading:* tiles render immediately from local capability, no network spinner — this screen
must work offline. *Empty:* Drafts tile shows "No drafts"; recent media shows a library prompt. *Success:*
transition into the chosen mode. *Validation:* none at entry. *Failure:* if a device permission is denied,
the tile explains what to change in system settings rather than failing silently. *Offline:* entry and
drafts fully available; mode tiles that require upload still open and queue at publish. *Retry:* N/A at
entry. *Disabled:* Story tile disabled with "Coming in a later release" — never a dead tap.

**8. Client state vs server authority.** Client owns draft storage and capability detection. Server does
not participate in entry; it is only consulted at publish. Draft count is local until a draft is synced.

**9. API contracts.** None at entry. Drafts are local-first (`CRT-002`); publish endpoints are in CRT-003
and CRT-004.

**10. Data entities.** `Draft` (localId, mode, body, mediaRefs[], updatedAt, syncState) — local store, with
an optional server mirror introduced only when cross-device drafts are approved (not R1).

**11. Auth, authorization, privacy, consent.** Camera, microphone and photo-library permissions are
requested at the point of use with an explanation, never at app launch. Media chosen is not uploaded until
the user publishes or explicitly saves a synced draft.

**12. Notifications, deep links, analytics, audit, moderation.** Deep link `fynx://create?mode=post`.
Analytics: mode selection counts (no media content). Audit: N/A. Moderation: N/A at entry.

**13. Idempotency, concurrency, abuse, recovery.** Entry is read-only. Draft writes are local and
last-write-wins per draft id. A crash during entry loses nothing.

**14. Dependencies and providers.** CRT-002, CRT-003, CRT-004, ID-002, SAF-002.

**15. Disposition.** CORE (R1); Story mode tile present but disabled until SOC-006 ships (R2).

**16. Acceptance criteria.** AC-CRT001a: `Create` opens to a usable mode decision in one tap, offline.
AC-CRT001b: an unsaved draft is never lost by navigating away from the entry screen. AC-CRT001c: a
disabled mode tile states why and does not navigate. AC-CRT001d: no camera or library permission is
requested before the user selects a mode that needs it.

**17. Test evidence.** Unit: draft store persistence. E2E: create → compose → back → draft retained.
Accessibility: mode tiles have labels and 44pt targets. Status: **NOT RUN**.

---

## CRT-002 — Composer, drafts and editing

**Disposition:** CORE · **Personas:** PM, CR, BY · **Domain owner:** Create

**1. Problem and value.** The composer is where user work lives. Losing a typed post is the fastest way to
lose a user. Value: writing, editing and abandoning are all safe, on a weak network, with a large keyboard.

**2. Personas and permissions.** Author of the draft only. A business identity may compose as the business
(ID-002 identity switch), which must be visible before typing.

**3. Entry points and placement.** `Create → Post`; `Create → Drafts → resume`; editing an existing post
where the product allows editing (R1: text edits only, within a time window — see AC).

**4. Primary journey.** Compose screen opens with keyboard → type text → attach media → attach a product
(optional) → choose audience → Post → success → the new post is visible at the top of Home.

**5. Alternate and connected journeys.** Save as draft and leave; resume a draft; discard with confirmation;
attach media from camera or library; remove an attachment; change audience after typing; editing an
existing post and saving; a failed publish that preserves everything.

**6. Sections, controls and actions.** Text field (auto-growing, character counter near the limit), media
tray with reorder and remove, "Add product" picker (seller's own products only, reference only — no price
copied), audience selector (Public, Followers, Private), Post button, Save draft, discard, keyboard-aware
toolbar, active-identity indicator.

**7. States.** *Loading:* draft hydrate from local store is instant; media thumbnails load progressively.
*Empty:* placeholder prompt, Post disabled. *Success:* composer closes and Home shows the post with a
confirmation. *Validation:* empty body with no media blocked; over-length blocked with a counter, never a
silent truncation; unsupported file type rejected with the reason and the file name. *Failure:* publish
failure keeps the composer open with the full draft and a retry action; the draft is also saved locally so
leaving does not destroy it. *Offline:* composing and saving drafts works; Post is either queued with an
explicit "will post when online" indicator or blocked with that choice stated — the user is told which.
*Retry:* publish retries are idempotent and never create a duplicate post. *Disabled:* Post disabled while
an upload is in progress, with progress shown; disabled entirely for a restricted account with a reason.

**8. Client state vs server authority.** Client owns the draft, text, media selection and audience choice.
Server decides whether the post is accepted, applies moderation, assigns the canonical id and enforces
length/media limits authoritatively. The client never assumes a queued post is published.

**9. API contracts (proposed).**
`POST /v1/posts` with `Idempotency-Key` → `{body, mediaIds[], audience, productRef?, identityId}` →
`201 {post}` | `422 content_rejected {reason}` | `429 rate_limited`
`PATCH /v1/posts/{id}` → `{body}` → `200 {post}` | `403 not_owner` | `409 edit_window_closed`
Media is uploaded first through CRT-004 and referenced by `mediaId`; the composer never sends raw bytes to
the post endpoint.

**10. Data entities.** `Draft` (localId, mode, body, mediaRefs[], audience, productRef, identityId,
updatedAt, syncState[local|queued|failed]), `Post` (id, authorId, identityId, body, audience, status,
createdAt, editedAt, deletedAt), `PostMedia` (postId, mediaId, order).

**11. Auth, authorization, privacy, consent.** Only the author edits or deletes. Audience defaults to the
last used choice for that identity, shown explicitly, never hidden. A product reference exposes only a
reference and a title, not price or stock, so a stale price is never presented as current.

**12. Notifications, deep links, analytics, audit, moderation.** Draft autosave is silent. Publish triggers
followers' feed (no push per post). Audit: `post.created`, `post.edited`, `post.deleted`. Moderation runs
before the post becomes visible to others; the author sees a clear "under review" state rather than a
post that silently does not appear.

**13. Idempotency, concurrency, abuse, recovery.** Publish is idempotent by key; a retry after a timeout
returns the same post. Autosave is debounced local write; no server round trip per keystroke. Concurrent
edit of the same draft on two devices is out of R1 scope and documented as last-write-wins locally. Abuse:
per-account posting rate limit, duplicate-body detection, media scanning (CRT-004). Recovery: a crash or
process death restores the draft on next launch.

**14. Dependencies and providers.** CRT-001, CRT-004, SOC-001, ID-002, SAF-002, GLO-001, MKT-010.

**15. Disposition.** CORE (R1). Post editing limited to text within a time window; full edit history is R2.

**16. Acceptance criteria.** AC-CRT002a: process death during composition restores the draft on relaunch.
AC-CRT002b: a failed publish leaves the composer intact with retry, and retry creates exactly one post.
AC-CRT002c: the active identity is visible before the first keystroke. AC-CRT002d: over-length text is
blocked, never truncated. AC-CRT002e: a queued offline post is labelled as queued until confirmed.

**17. Test evidence.** Unit: draft persistence, counter boundaries, idempotent publish. Integration: media
reference validation. E2E: compose → attach → publish; compose → kill → restore. Status: **NOT RUN**.

---

## CRT-003 — Media capture, editing and publish pipeline

**Disposition:** CORE · **Personas:** PM, CR, BY · **Domain owner:** Create / Media

**1. Problem and value.** Most Nigerian usage is mobile, on constrained networks, with limited storage.
Value: a user can shoot, trim and publish without the app becoming unusable on a mid-range device.

**2. Personas and permissions.** Any member may capture and edit their own media. Restricted accounts may
capture but not publish.

**3. Entry points and placement.** Composer media tray; camera tile; video mode; re-edit from a draft.

**4. Primary journey.** Tap camera → grant permission once → capture photo/video → trim or crop → apply an
optional filter → confirm → media appears in the composer tray ready to publish.

**5. Alternate and connected journeys.** Pick from the library instead of capturing; retake; remove and
re-add; capture is interrupted by a call and resumes; a large video is downscaled before upload; editing a
previously attached item.

**6. Sections, controls and actions.** Viewfinder with shutter and flip, gallery thumbnail, timer/flash,
trim timeline for video, crop/filter controls, confirm and cancel, "use original" reset.

**7. States.** *Loading:* camera warm-up shows a frame, not a black screen. *Empty:* library empty state
with a capture prompt. *Success:* attachment added with a thumbnail. *Validation:* file type, size and
duration limits enforced with a named limit and the actual value. *Failure:* camera unavailable (in use by
another app, or permission denied) shows a specific message and offers the library. *Offline:* capture and
editing fully offline; upload waits. *Retry:* a failed upload resumes rather than restarting. *Disabled:*
capture disabled when storage is critically low, with the reason.

**8. Client state vs server authority.** Client performs capture, trim, crop and compression locally.
Server validates the uploaded asset, generates derived renditions and decides moderation status. Client
never decides that a video is "ready".

**9. API contracts (proposed).** See CRT-004 for upload. Publish references `mediaId`.
`POST /v1/media/{id}/complete` → `200 {media, renditions[]}` (confirms the server received a valid asset).

**10. Data entities.** `Media` (id, ownerId, type[image|video], mimeType, bytes, width, height, durationMs,
status[uploading|processing|ready|rejected], createdAt), `MediaRendition` (mediaId, profile, url, bytes).

**11. Auth, authorization, privacy, consent.** Camera and microphone permissions requested at use with
explanation. Media is private to the owner until referenced by a published object. Location metadata is
stripped from uploaded media by default, with an explicit opt-in if ever offered (privacy default: strip).

**12. Notifications, deep links, analytics, audit, moderation.** Processing completion is silent unless it
fails. Audit: `media.uploaded`, `media.rejected`. Moderation: automated classification then human review
for flagged media before public visibility.

**13. Idempotency, concurrency, abuse, recovery.** Upload is resumable and idempotent per media id.
Concurrent capture sessions are not possible in one composer. Abuse: per-account upload quota, duration
and size caps, duplicate-file detection. Recovery: an interrupted upload resumes from the last chunk; an
app kill during processing does not orphan the asset (status is server-known).

**14. Dependencies and providers.** CRT-002, SOC-003, MKT-004, CMP-003, CMP-010, OBS-002.

**15. Disposition.** CORE (R1). Client-side compression is required for R1, not optional polish.

**16. Acceptance criteria.** AC-CRT003a: a 60-second video from a mid-range device uploads without
exhausting memory. AC-CRT003b: an interrupted upload resumes instead of restarting. AC-CRT003c: a rejected
file names the limit and the actual value. AC-CRT003d: EXIF location is absent from the stored asset by
default. AC-CRT003e: permission denial never produces a silent no-op.

**17. Test evidence.** Unit: limit validation, EXIF stripping. Integration: resumable upload across a
forced disconnect. Device: capture on a real mid-range Android device — **NOT PERFORMED** in Phase 1.
Status: **NOT RUN**.

---

## CRT-004 — Media upload, storage and deletion

**Disposition:** CORE · **Personas:** all creators · **Domain owner:** Media / Platform

**1. Problem and value.** Upload is the single largest source of failed publishes. Value: a publish either
succeeds with a durable asset or fails visibly with resumable progress.

**2. Personas and permissions.** The owner uploads and deletes their own media. Staff never receive raw
media access outside a documented moderation or legal process (CMP-005, OD-19).

**3. Entry points and placement.** Invoked by the composer and by video/product publishing; not a
user-facing screen.

**4. Primary journey.** Composer requests an upload target → client uploads in resumable chunks → server
validates → server produces renditions → client receives `ready` and publishes.

**5. Alternate and connected journeys.** Resume after network loss; cancel and delete; a rejected asset is
replaced; an orphaned asset (never published) is garbage-collected; deleting a post deletes its media.

**6. Sections, controls and actions.** Progress indicator with bytes and cancel; retry; failure reason.
User-facing controls exist only inside the composer.

**7. States.** *Loading:* determinate progress. *Empty:* N/A. *Success:* `ready` with renditions. *Validation:*
type/size/duration/ dimensions. *Failure:* network, quota, or rejection, each with a distinct message.
*Offline:* upload paused and clearly labelled paused, not failed. *Retry:* resumes from last acknowledged
chunk. *Disabled:* upload blocked when the account is restricted or storage quota is exceeded.

**8. Client state vs server authority.** Client reports progress and can pause; the server is authoritative
on received bytes, validation outcome, renditions and moderation status.

**9. API contracts (proposed).**
`POST /v1/media/uploads` → `{type, mimeType, bytes, checksum}` → `201 {uploadId, chunkSize, expiresAt}`
`PUT /v1/media/uploads/{uploadId}/chunks/{index}` → `200 {receivedBytes}`
`POST /v1/media/uploads/{uploadId}/complete` → `201 {mediaId, status}` | `422 invalid_asset {reason}`
`DELETE /v1/media/{id}` → `204` | `409 in_use`
`GET /v1/media/{id}` → `200 {media, signedUrl}` with a short-lived signed URL.

**10. Data entities.** `Media`, `MediaRendition`, `UploadSession` (uploadId, ownerId, expectedBytes,
receivedChunks, expiresAt, completedMediaId). Lifecycle: `uploading → processing → ready → (in_use) →
deleted`, with `rejected` as a terminal failure. Orphaned `ready` media with no reference is collected after
a retention window (REL-001).

**11. Auth, authorization, privacy, consent.** Upload sessions are bound to the authenticated user and
expire. Media is private until referenced. Signed URLs are short-lived and viewer-bound. Deletion is
authoritative and removes derived renditions. Retention and hard-delete timing follow OD-26.

**12. Notifications, deep links, analytics, audit, moderation.** No user notifications for upload success.
Audit: `media.uploaded`, `media.deleted`, `media.rejected`, `moderation.media_removed`. Analytics: upload
success rate and median time (operationally important, OBS-001).

**13. Idempotency, concurrency, abuse, recovery.** Chunk PUT is idempotent per index. `complete` is
idempotent and returns the same `mediaId`. Abuse: checksum deduplication, per-account byte quota, rate
limits, and refusal of assets that fail type sniffing regardless of declared MIME. Recovery: an expired
upload session fails cleanly and the composer restarts that asset only.

**14. Dependencies and providers.** Object storage provider (CMP-007 inventory), CRT-003, SOC-001, SOC-003,
REL-001, OBS-001, OBS-002.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-CRT004a: an upload interrupted at 60% resumes and completes without
re-sending acknowledged chunks. AC-CRT004b: `complete` called twice returns one `mediaId`. AC-CRT004c:
deleting a post makes its media unreachable by URL within the deletion SLA. AC-CRT004d: a file whose bytes
contradict its declared type is rejected. AC-CRT004e: no public bucket is readable without a signed URL.

**17. Test evidence.** Unit: chunk idempotency, type sniffing, checksum. Integration: resumable upload,
deletion propagation, orphan collection. Security: unsigned URL access, cross-user upload session reuse.
Status: **NOT RUN**.

---

## MSG-001 — One-to-one messaging

**Disposition:** CORE · **Personas:** PM, CR, BY, SL, BO · **Domain owner:** Messaging

**1. Problem and value.** Trade starts in conversation: "Connect" must lead to a private channel. Value: a
buyer and seller can talk about a product without exchanging phone numbers.

**2. Personas and permissions.** Participants only. A business identity may receive messages as the
business; staff access to a business inbox requires a business role (OD-17/OD-18) and is visible to the
customer. Blocked users cannot message (SAF-001).

**3. Entry points and placement.** `Messages` tab (conversation list); "Message" on a profile; "Message
seller" on a product (MKT-003); message request from a non-follower (MSG-004); notification deep link.

**4. Primary journey.** Open Messages → tap a conversation → read history → type → send → message appears
immediately and is marked delivered/read as the recipient's client confirms.

**5. Alternate and connected journeys.** Start a new conversation from a product; reply with an image or
voice note (MSG-006); share a post or product into a chat (SOC-002); block from within the chat; report a
conversation (SAF-001); reconnect after a network drop and receive missed messages in order.

**6. Sections, controls and actions.** Header (participant identity, product context chip when present,
overflow: view profile, block, report, mute), message list (bubbles with time, delivery state, reply
context), composer (text, attach, voice, send), scroll-to-latest, unread divider.

**7. States.** *Loading:* skeleton bubbles matching history shape. *Empty:* "No messages yet" with a prompt
relevant to the entry point (e.g. "Ask about this product"). *Success:* optimistic bubble with a sending
indicator, then delivered, then read. *Validation:* empty message blocked; over-length blocked with counter;
attachment limits stated. *Failure:* failed send shows a per-message retry, never a bubble that looks sent.
*Offline:* messages queue with a clear pending state and send on reconnect in order. *Retry:* per-message
idempotent send. *Disabled:* composer disabled when blocked, with the reason and no way to send.

**8. Client state vs server authority.** Client holds the local thread and optimistic messages. Server owns
ordering, delivery state, read state, membership and block enforcement. A message the server rejected is
never displayed as delivered.

**9. API contracts (proposed).**
`GET /v1/conversations?cursor=` → `200 {items[{id, participants, lastMessage, unreadCount, productRef?}], nextCursor}`
`GET /v1/conversations/{id}/messages?cursor=&before=` → `200 {items[{id, senderId, body, attachments[], sentAt, deliveryState}], nextCursor}`
`POST /v1/conversations/{id}/messages` (Idempotency-Key) → `{body?, attachmentIds?, replyToId?}` → `201 {message}`
`POST /v1/conversations` → `{participantId, productRef?}` → `200 {conversation}` (existing conversation reused, never duplicated)
`POST /v1/conversations/{id}/read` → `{lastReadMessageId}` → `204`
Errors: `403 blocked`, `403 not_participant`, `422 empty_message`, `429 rate_limited`.

**10. Data entities.** `Conversation` (id, type[direct|group], createdAt, lastMessageAt),
`ConversationParticipant` (conversationId, userId, identityId, role, joinedAt, lastReadAt, mutedUntil),
`Message` (id, conversationId, senderId, body, replyToId, sentAt, editedAt, deletedAt, deliveryState),
`MessageAttachment` (messageId, mediaId, kind[image|file|voice], durationMs?), `MessageReceipt`
(messageId, userId, deliveredAt, readAt).

**11. Auth, authorization, privacy, consent.** Only participants read a conversation. Server-side
authorization on every request; a guessed conversation id returns `404`. Messages are not end-to-end
encrypted in R1 — this is stated honestly in the privacy policy and must not be implied otherwise (OD-19).
Blocking removes the conversation from the blocker's list and prevents new messages. Message content is
accessible to staff only under a documented process, never by default.

**12. Notifications, deep links, analytics, audit, moderation.** Push for new messages unless muted
(NTF-003); unread badges on the `Messages` tab. Deep link `/m/{conversationId}` and `/m/{id}?message={id}`
with not-participant fallback. Audit: `conversation.created`, `message.reported`, `moderation.message_removed`.
Analytics: delivery latency, not content. Moderation: reported messages enter the queue; proactive scanning
is limited and disclosed.

**13. Idempotency, concurrency, abuse, recovery.** Send is idempotent by key so a retry after timeout does
not duplicate. Ordering is server-assigned monotonic sequence per conversation; client reorders on sync.
Read state is monotonic (never moves backwards). Abuse: per-account message rate limits, spam and link
velocity signals (SAF-003), message requests for non-followers (MSG-004). Recovery: reconnect fetches
messages after the last known sequence, so a dropped socket loses nothing.

**14. Dependencies and providers.** ID-002, ID-003, SAF-001, SAF-003, NTF-003, MSG-004, MSG-006, CRT-004,
MKT-003, OBS-001. Realtime transport is a P1-005 decision.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-MSG001a: a message sent while offline is delivered exactly once on
reconnect. AC-MSG001b: a blocked user cannot send and the composer explains why. AC-MSG001c: read state is
monotonic and reflected in the other participant's UI. AC-MSG001d: opening a conversation from a product
carries product context and reuses an existing thread rather than creating a duplicate. AC-MSG001e: a
non-participant receives `404`, not `403`, for a guessed conversation id.

**17. Test evidence.** Unit: sequence ordering, monotonic read state, idempotent send. Integration:
reconnect gap fill against a real datastore. Contract: five endpoints including error shapes. E2E: two
users exchange messages including an offline send. Security: unauthorized conversation access, block
enforcement. Status: **NOT RUN**.

---

## MSG-002 — Group messaging

**Disposition:** CORE · **Personas:** PM, CR, BY, BO · **Domain owner:** Messaging

**1. Problem and value.** Buyers and sellers increasingly coordinate in small groups; without groups the
product forces people off-platform. Value: a bounded group conversation with clear membership control.

**2. Personas and permissions.** Group creator (owner), members. Owner may add/remove members and rename;
members may send. Business groups require the business role (OD-17).

**3. Entry points and placement.** `Messages → New group`; from a business profile ("Message shop team");
from a group invite deep link.

**4. Primary journey.** New group → select members → name the group → create → send the first message.

**5. Alternate and connected journeys.** Add a member later; leave; owner removes a member; rename; mute;
report a group; a removed member can no longer read new messages.

**6. Sections, controls and actions.** Group header with member count and member list, per-message sender
label, composer, member management sheet, leave, mute, report.

**7. States.** Standard eight apply; additionally *member removed* (history retained but no new messages)
and *group archived by moderation*.

**8. Client state vs server authority.** Server owns membership, sender attribution and ordering. Client
renders sender labels from server data, never guesses.

**9. API contracts (proposed).**
`POST /v1/conversations` with `{type: "group", name, participantIds[]}` → `201 {conversation}`
`POST /v1/conversations/{id}/participants` → `{userId}` → `204` | `403 not_owner`
`DELETE /v1/conversations/{id}/participants/{userId}` → `204`
`POST /v1/conversations/{id}/leave` → `204`
Group messages reuse `MSG-001` message endpoints.

**10. Data entities.** `Conversation` with `type=group`, `ConversationParticipant` with `role`,
`GroupInvite` (conversationId, invitedUserId, state), plus `Message`/`MessageReceipt`.

**11. Auth, authorization, privacy, consent.** Membership is required to read. A removed member keeps
prior history only if the group policy says so (R1: retains prior history, cannot read new messages) —
stated in the UI. Invites are explicit; a user is never silently added to a group.

**12. Notifications, deep links, analytics, audit, moderation.** Group push notifications unless muted;
deep link `/m/{conversationId}`; audit for membership changes and removals; moderation on report.

**13. Idempotency, concurrency, abuse, recovery.** Member add/remove is idempotent. Concurrent owner
actions resolve transactionally. Abuse: group creation limits, member caps, invite spam controls.

**14. Dependencies and providers.** MSG-001, ID-002, SAF-001, SAF-003, NTF-003, ADM-002.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-MSG002a: a removed member cannot read messages sent after removal.
AC-MSG002b: sender attribution is correct for every message. AC-MSG002c: creating a group with an
already-added member is idempotent. AC-MSG002d: leaving is immediate and reversible only by re-invite.

**17. Test evidence.** Unit: membership predicates. Integration: removal propagation to reads. E2E: create
group → send → remove → verify access. Status: **NOT RUN**.

---

## MSG-003 — Message requests and unknown senders

**Disposition:** **LATER (R2)** · **Personas:** PM, CR · **Domain owner:** Messaging

**1. Problem and value.** Unsolicited messages are the main harassment vector in a marketplace. R2 adds a
request queue so first contact is deliberate. Value when built: strangers cannot force attention.

**2. Personas and permissions.** Recipient decides; sender sees "request sent" until accepted.

**3. Entry points and placement.** `Messages → Requests` (R2); a first message from a non-follower creates
a request.

**4. Primary journey (R2).** Non-follower sends a first message → recipient sees a request with the
sender's identity and one line of context → accept (moves to inbox) or decline (blocked from further
requests).

**5. Alternate and connected journeys.** Product-context messages (buyer→seller) bypass requests when a
product is attached, because that is the intended trade path — this exception is explicit.

**6. Sections, controls and actions.** Requests list, preview text, accept, decline, block, report.

**7. States.** Standard eight; additionally *request pending*, *declined*.

**8. Client state vs server authority.** Server decides whether a message is a request and enforces the
decline permanently.

**9. API contracts (proposed, R2).** `GET /v1/message-requests`, `POST /v1/message-requests/{id}/accept`,
`POST /v1/message-requests/{id}/decline`.

**10. Data entities.** `MessageRequest` (id, conversationId, senderId, recipientId, context, state).

**11. Auth, authorization, privacy, consent.** Request previews show limited content only. Declines are
final and not disclosed to the sender as a decline (shown as "not delivered").

**12. Notifications, deep links, analytics, audit, moderation.** One notification per request, never per
message. Audit for declines. Abuse: rate limits per sender.

**13. Idempotency, concurrency, abuse, recovery.** Accept/decline idempotent; concurrent decisions
last-write-wins with a clear final state.

**14. Dependencies and providers.** MSG-001, SAF-001, SAF-003, NTF-003.

**15. Disposition.** LATER (R2). R1 mitigates with rate limits and block; this limitation is stated in R1
release notes rather than hidden.

**16. Acceptance criteria (R2).** A declined sender cannot send again without a new accepted path; a
product-context message reaches the seller without a request step.

**17. Test evidence.** Deferred; R1 asserts that first-contact spam controls exist (rate limits, block) even
though the request queue is absent.

---

## MSG-004 — Delivery, read and presence states

**Disposition:** CORE · **Personas:** all messaging · **Domain owner:** Messaging

**1. Problem and value.** In a trade conversation, "did they see it?" changes behaviour. Value: honest,
ordered delivery state without overpromising.

**2. Personas and permissions.** Participants only. Presence is opt-outable.

**3. Entry points and placement.** Message bubbles (ticks/state), conversation list (unread count, last
message state), header (typing/presence where enabled).

**4. Primary journey.** Send → bubble shows sending → delivered when the recipient's device acknowledges →
read when the recipient opens the conversation.

**5. Alternate and connected journeys.** Recipient offline for hours — delivered only on reconnect; multiple
devices — read on one device marks read for the account; presence disabled — typing indicator absent, which
is the correct behaviour rather than a fabricated state.

**6. Sections, controls and actions.** Per-message state indicator, unread divider, "mark as read", mute
(affects notifications, not read state), presence preference.

**7. States.** *Loading:* history with unknown states shows neutral, not "read". *Empty:* N/A. *Success:*
transitions sending → sent → delivered → read in order only. *Validation:* N/A. *Failure:* a message that
fails never advances its state. *Offline:* state frozen at last confirmed, labelled pending. *Retry:* state
recomputed from server on reconnect. *Disabled:* presence hidden when disabled; no fake "online".

**8. Client state vs server authority.** Server owns the authoritative state; client may optimistically show
"sending" only. States never move backwards.

**9. API contracts (proposed).**
`POST /v1/conversations/{id}/read` → `204` (monotonic)
`GET /v1/conversations/{id}/receipts?afterSequence=` → `200 {receipts[]}` (catch-up)
Realtime channel carries receipt events (P1-005 decides transport).

**10. Data entities.** `MessageReceipt` (messageId, userId, deliveredAt, readAt), `PresencePreference`
(userId, sharePresence), and per-conversation `lastReadSequence`.

**11. Auth, authorization, privacy, consent.** Read receipts are on by default with an opt-out that applies
symmetrically (disabling yours hides others' — stated plainly to avoid a misleading one-way setting).
Presence is opt-out. No last-seen timestamps in R1 (reduces stalking risk).

**12. Notifications, deep links, analytics, audit, moderation.** Read state drives unread badges only.
Analytics: median delivery latency. Audit: N/A for receipts (privacy-sensitive), only aggregate metrics.

**13. Idempotency, concurrency, abuse, recovery.** Read updates are monotonic and idempotent; a stale
client cannot regress state. Receipt catch-up after reconnect uses a sequence cursor. Abuse: N/A.

**14. Dependencies and providers.** MSG-001, MSG-002, NTF-003, OBS-001.

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-MSG004a: read state never moves backwards. AC-MSG004b: disabling receipts
disables viewing others' receipts, and the UI says so. AC-MSG004c: a reconnecting client recovers correct
state for all messages after its cursor. AC-MSG004d: an unconfirmed message is never shown as read.

**17. Test evidence.** Unit: monotonic transition guard. Integration: reconnect catch-up. E2E: two devices,
read on one, verify the other. Status: **NOT RUN**.

---

## MSG-005 — Voice notes and message attachments

**Disposition:** **LATER (R2)** for voice notes; **CORE (R1)** for image attachments.

**1. Problem and value.** Sellers send photos of actual stock; buyers send screenshots. Voice notes help
low-literacy users. Value: R1 supports images and files; voice notes follow.

**2. Personas and permissions.** Participants only.

**3. Entry points and placement.** Composer attach button; long-press for voice (R2).

**4. Primary journey (R1).** Attach → choose image → preview → send with optional caption → recipient sees
a thumbnail that opens full screen.

**5. Alternate and connected journeys.** Multiple images in one message; remove before send; a failed
attachment upload keeps the text; voice note record-hold-release (R2).

**6. Sections, controls and actions.** Attachment tray with per-item remove, upload progress per item,
image viewer with zoom, download/save.

**7. States.** Standard eight; additionally *uploading* per attachment and *expired attachment* if the
underlying media was deleted.

**8. Client state vs server authority.** Server validates assets (CRT-004) and owns availability.

**9. API contracts (proposed).**
Message send accepts `attachmentIds[]` referencing CRT-004 media.
`GET /v1/messages/{id}/attachments` → `200 {attachments[]}` with signed URLs.

**10. Data entities.** `MessageAttachment` (messageId, mediaId, kind, order, durationMs?).

**11. Auth, authorization, privacy, consent.** Attachments inherit conversation authorization; signed URLs
are short-lived. Forwarding a message outside the app is not blocked but is disclosed as possible.

**12. Notifications, deep links, analytics, audit, moderation.** Moderation scans attachments before display
for reported conversations; illegal-content reporting path (CMP-010). Audit for removals.

**13. Idempotency, concurrency, abuse, recovery.** Attachment upload idempotent per media id; message send
idempotent. Abuse: per-message attachment cap and byte limit.

**14. Dependencies and providers.** MSG-001, CRT-004, CMP-003, CMP-010.

**15. Disposition.** CORE for images/files; LATER (R2) for voice notes.

**16. Acceptance criteria.** AC-MSG005a: a message with a failed attachment never appears fully delivered.
AC-MSG005b: attachments are only reachable by conversation participants. AC-MSG005c: image limits are named
before upload starts.

**17. Test evidence.** Unit: attachment authorization. Integration: upload failure handling within a message.
E2E: send image → receive → open. Status: **NOT RUN**.

---

## MSG-006 — Conversation list, search and moderation surface

**Disposition:** CORE · **Personas:** all messaging · **Domain owner:** Messaging

**1. Problem and value.** A seller may hold dozens of concurrent trade threads. Value: find the right
conversation fast, and see which need attention.

**2. Personas and permissions.** Own conversations only. Business inbox visibility follows the business role
(OD-17/OD-18).

**3. Entry points and placement.** `Messages` tab root; search from the tab header.

**4. Primary journey.** Open Messages → see threads ordered by recent activity with unread counts → search a
name or product → open the thread.

**5. Alternate and connected journeys.** Filter to unread; archive a thread; mute; report; open the product
context; switch between personal and business inbox when both exist.

**6. Sections, controls and actions.** Thread rows (avatar, name, snippet, time, unread badge, muted icon,
product chip), search field, filters (All, Unread, Archived), inbox identity switcher, row overflow
(mute, archive, block, report).

**7. States.** *Loading:* row skeletons. *Empty:* "No conversations yet" with a route into Discover or a
product. *Success:* updated ordering on new message. *Validation:* search with no results names the query.
*Failure:* list fails → retry without losing scroll position. *Offline:* cached list labelled stale; opening
a cached thread shows history and blocks sending until online. *Disabled:* archived threads hidden from
All but reachable by filter.

**8. Client state vs server authority.** Server owns ordering, unread counts and archive state. Client may
optimistically mark read on open but must reconcile.

**9. API contracts (proposed).**
`GET /v1/conversations?filter=all|unread|archived&cursor=` → `200 {items[], nextCursor}`
`PATCH /v1/conversations/{id}` → `{mutedUntil?, archived?}` → `200 {conversation}`
`GET /v1/conversations/search?q=` → `200 {items[]}` (participant name and product title only in R1)

**10. Data entities.** `Conversation` (+ `archivedAt`), `ConversationParticipant` (+ `mutedUntil`,
`archivedAt`), plus `Message` for snippets.

**11. Auth, authorization, privacy, consent.** Search is scoped to the caller's conversations only. Snippets
respect block state. Archiving is per-participant, never global.

**12. Notifications, deep links, analytics, audit, moderation.** Unread badges (NTF-003). Deep link to a
thread. Audit: `conversation.archived`, `conversation.muted`, `conversation.reported`.

**13. Idempotency, concurrency, abuse, recovery.** Mute/archive are idempotent put-semantics. Ordering is
stable under rapid inserts via a sequence-based cursor.

**14. Dependencies and providers.** MSG-001, MSG-002, SAF-001, NTF-003, SRCH-001 (name search reuse).

**15. Disposition.** CORE (R1).

**16. Acceptance criteria.** AC-MSG006a: unread counts match the sum of unread messages. AC-MSG006b: search
never returns another user's conversation. AC-MSG006c: archiving on one device is reflected on another.
AC-MSG006d: opening a thread marks read once, not repeatedly.

**17. Test evidence.** Unit: unread aggregation, search scoping. Integration: ordering stability under
concurrent inserts. E2E: receive → badge → open → badge cleared. Status: **NOT RUN**.
