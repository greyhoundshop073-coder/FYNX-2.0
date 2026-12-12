# FYNX 2.0 — P1-001 Feature Disposition Detail (A)

> **SUPERSEDED — HISTORICAL SNAPSHOT ONLY.** This earlier P1-001 disposition detail was superseded by the canonical Feature Register and the complete P1-002 feature behaviour specifications (P1-002-A through P1-002-G). Do not use the feature labels or ID mappings in this file for implementation, route ownership, test ownership or release disposition. Use `docs/FYNX_FEATURE_REGISTER.md` for feature identity, `docs/phase1/P1-001-RELEASE-SCOPE-MATRIX.md` for approved disposition, and P1-002-A..G for canonical behaviour. Retained for historical traceability only.


**Task:** FYNX-P1-001 · **Phase:** 1 · **Status:** DONE
**Scope of this file:** Identity (4), Social (7), Create (4), Messaging (6) = **21 Feature Register IDs**
**Companion files:** `P1-001-FEATURE-DISPOSITION-DETAIL-B.md` (Marketplace, Wallet, AI, Payments — 29 IDs), `P1-001-FEATURE-DISPOSITION-DETAIL-C.md` (Platform, Safety, Admin, Business, Compliance — 29 IDs)

Per-feature fields are mandatory and identical across all three files: purpose and user
value, personas, dependencies, release placement, rationale, accountable owner,
acceptance implications, approval required, and old-repository classification.

Old-repository classification vocabulary: **ADOPT** (concept sound, rebuild on new
architecture) · **ADAPT** (keep user value, change design/data model) · **REJECT**
(contradicts current decisions) · **INVESTIGATE** (viability unproven).

---

## Domain: Identity

### ID-001 — Registration, login, recovery, sessions
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Give every person a secure, low-friction way into the platform and a trustworthy way back in after a lost credential. Without this, no other feature is reachable.
- **Personas:** All. Primary: Personal member, Buyer, Seller, Business owner.
- **Dependencies:** None inbound. Outbound: every feature in the product.
- **Rationale:** Table stakes. Old FYNX had registration and login; the concept is sound but the session model must be rebuilt on server-side authority with device binding.
- **Acceptance implications:** Phone and email registration; verification before any social action; recovery that cannot leak account existence; session list with per-device revoke; logout-all. Rate limiting and enumeration resistance are acceptance criteria, not polish.
- **Approval:** None. Security review required (P1-006).
- **Old repo:** **ADOPT** concept, **REJECT** client-authoritative session handling.

### ID-002 — Personal/business profiles, verification, privacy
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** Let a person be a person and a business be a business, with a public identity they control and an audience they choose.
- **Personas:** Personal member, Creator, Business owner, Seller, Seller staff.
- **Dependencies:** ID-001, ID-004 (profile fields), BIZ-001 (business identity), SAF-001 (blocking affects visibility).
- **Rationale:** FYNX must support both social identity and trading identity in one account. Merging them into one profile type would force sellers to maintain two accounts — directly against the connected-platform principle.
- **Acceptance implications:** One account may hold a personal profile and one or more business profiles; switching mode does not create a second account or duplicate the message inbox; profile visibility is enforced server-side per field; verification badge eligibility is a server decision with an audited grant.
- **Approval:** Badge eligibility criteria are a Product Lead decision (OD-04).
- **Old repo:** **ADAPT** — old app conflated identity and profile.

### ID-003 — Email/phone verification, device & session management, recovery and deletion
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Prove the contact channel is real, show the user every device holding their account, and let them leave with their data.
- **Personas:** All, plus Support (assisted recovery), Moderator (session termination on compromise).
- **Dependencies:** ID-001. Deletion orchestration depends on CMP-002.
- **Rationale:** Account deletion is a compliance obligation and an abuse-control lever, not a settings nicety. Device inventory is the only credible defence against session theft.
- **Acceptance implications:** Verification codes expire and are rate-limited; recovery cannot be used to enumerate accounts; deleting an account with an active seller shop requires an explicit seller-offboarding path; deletion is asynchronous with a stated grace period and an auditable completion record.
- **Approval:** Grace period length is a Project Lead decision (OD-05).
- **Old repo:** **INVESTIGATE** — old app had logout but no device inventory or deletion flow.

### ID-004 — Profile photo/cover, bio, links, completeness, mode, badges
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** Make an identity legible at a glance — who this is, what they sell, and whether they are verified.
- **Personas:** Personal member, Creator, Seller, Business owner, Seller staff (shop-branded surface).
- **Dependencies:** CRT-002 (photo capture), CRT-004 (media lifecycle), BIZ-001.
- **Rationale:** Profile completeness drives trust in a marketplace context; the same profile is the seller's storefront header.
- **Acceptance implications:** Image upload with server-side validation and dimension limits; bio and link moderation hooks; completeness score computed server-side (never client-asserted); badge rendering driven by a server flag.
- **Approval:** Badge criteria (OD-04).
- **Old repo:** **ADAPT** — old profile lacked business mode.

---

## Domain: Social

### SOC-001 — Feed, posts, media, comments, reactions, follows
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** The core reason people open FYNX: see what the people and businesses they care about have posted, and respond.
- **Personas:** Personal member, Creator, Buyer, Business owner.
- **Dependencies:** ID-001, ID-004, CRT-001..004, SOC-003 (ranking), SRCH-001.
- **Rationale:** This is "Connect". It is the largest single R1 surface and the reason Discover has an audience to trade to.
- **Acceptance implications:** Post creation with text and media; paginated feed with stable cursor; comments with ordering; reaction set; follow graph; deletion and edit policy; per-post audience enforcement; content survives app restart.
- **Approval:** None. Ranking policy is a Product Lead input to SOC-003.
- **Old repo:** **ADOPT** concept, **REJECT** unranked global feed.

### SOC-002 — Stories, groups, saves, sharing, discovery
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** Let users keep what matters, push content to others, and find new accounts — the connective tissue between feed and Discover.
- **Personas:** Personal member, Creator, Buyer.
- **Dependencies:** SOC-001, SRCH-001, NTF-001.
- **Rationale:** This register ID bundles two very different capabilities. **Saves, sharing and social discovery are CORE in R1.** **Stories and groups are LATER**, specified under SOC-005 and SOC-006. The ID is not split or renumbered because the register is authoritative; the scope boundary is recorded here and honoured in P1-002.
- **Acceptance implications:** Save/unsave is idempotent and reflected in a saved-items surface; share produces a deep link resolvable by a non-user (see P1-003); discovery surfaces respect block and privacy rules. No Stories or Groups UI ships in R1.
- **Approval:** Confirm the intra-ID split with the Project Lead (OD-03).
- **Old repo:** **ADAPT** — old app had shares but no durable saves.

### SOC-003 — Home feed ranking, follower lists, friend requests, suggested connections
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Show the right content first, and give users a way to find people they know.
- **Personas:** Personal member, Creator, Business owner.
- **Dependencies:** SOC-001, SAF-001 (blocking), SRCH-002.
- **Rationale:** An unranked feed makes a new account feel empty and a mature account feel noisy. Ranking is required for R1 retention but must be explainable and privacy-respecting.
- **Acceptance implications:** Ranking is server-side and versioned; follower/following lists paginate and respect privacy; suggested connections never reveal a private contact list without consent; ranking inputs are documented for P1-006 privacy review.
- **Approval:** Ranking inputs and weights are a Product Lead decision (OD-07).
- **Old repo:** **REJECT** old chronological-only global feed.

### SOC-004 — Post detail, threaded comments, reactions, saves, reshares, mentions, hashtags, audience
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** The conversation surface. A post must be openable, shareable and discussable as a first-class destination with its own deep link.
- **Personas:** Personal member, Creator, Buyer.
- **Dependencies:** SOC-001, SRCH-001 (hashtag/mention indexing), NTF-003 (mention notifications).
- **Rationale:** Deep links into posts are the mechanism by which FYNX content spreads outside the app; without a canonical post route, sharing degrades to screenshots.
- **Acceptance implications:** Post detail is a stable route; threaded replies render in deterministic order; mentions resolve to real accounts and notify; hashtags are indexed and searchable; audience setting is enforced on every read path, not only on the feed.
- **Approval:** None.
- **Old repo:** **ADAPT**.

### SOC-005 — Stories/status
- **Disposition:** LATER · **Release:** R2 · **Owner:** ENG + DES
- **Purpose / user value:** Ephemeral, low-pressure sharing that drives daily return visits.
- **Personas:** Personal member, Creator, Business owner (product drops).
- **Dependencies:** SOC-001, CRT-002/003, media expiry job, NTF-003.
- **Rationale:** Deferred to keep R1 scope achievable. It also carries a real privacy burden (viewer lists, screenshot behaviour, expiry guarantees) that deserves its own design pass. It must not disappear from the register — the register guardrail is explicit.
- **Acceptance implications (when built):** Hard expiry enforced server-side, not by client timer; audience controls per story; viewer list visibility rules; deletion removes media from storage, not just from the feed.
- **Approval:** Re-entry requires a Project Owner decision.
- **Old repo:** **INVESTIGATE** — mentioned, not verified.

### SOC-006 — Groups/communities
- **Disposition:** LATER · **Release:** R2 · **Owner:** ENG + OPS
- **Purpose / user value:** Persistent interest communities with their own feed, membership and moderation.
- **Personas:** Personal member, Creator, Moderator, Business owner.
- **Dependencies:** SOC-001, MSG-005 (group chat), SAF-002 (group moderation), ADM-002.
- **Rationale:** Groups multiply every moderation surface in the product. Shipping them before moderation tooling is proven would be irresponsible. Deferred as a coherent cluster with MSG-005.
- **Acceptance implications (when built):** Public/private membership rules; role hierarchy with audited actions; invite links with revocation; group-level moderation and reporting; leaving must not delete shared content others depend on.
- **Approval:** Re-entry requires a Project Owner decision.
- **Old repo:** **INVESTIGATE**.

### SOC-007 — Block/mute/restrict, hide content, comment controls, report, appeals
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** Give users direct control over who reaches them, and a way to escalate harm.
- **Personas:** All. Especially Personal member, Moderator, Support.
- **Dependencies:** SOC-001, SAF-001, SAF-002, NTF-003.
- **Rationale:** Safety controls are not optional in a product that carries user-generated content and commerce. They must ship with the feed, not after it.
- **Acceptance implications:** Block is bidirectional and enforced across feed, search, messaging, product pages and profiles; mute is one-directional and silent; comment controls are per-post; every report creates a case ID the user can reference; appeal path exists and is tracked.
- **Approval:** Escalation policy ownership (OD-08).
- **Old repo:** **ADAPT**.

---

## Domain: Create

### CRT-001 — Composer, camera/gallery, drafts, media editing
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** The Create tab is one of five primary destinations. It must be the fastest path from intent to published content.
- **Personas:** Personal member, Creator, Seller (product media), Business owner.
- **Dependencies:** CRT-002..004, ID-004, SOC-001.
- **Rationale:** The five-tab shell makes Create a permanent top-level destination, so it must justify its place with a real composer, not a stub.
- **Acceptance implications:** Draft persistence survives process death; camera and gallery both reachable; publishing is atomic from the user's point of view (either the post exists or it does not); discard is confirmed; drafts are private and never visible to others.
- **Approval:** None.
- **Old repo:** **ADAPT**.

### CRT-002 — Camera/gallery permissions, capture, upload progress, crop/rotate/text
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Take or pick an image and make it presentable before publishing.
- **Personas:** Personal member, Creator, Seller.
- **Dependencies:** CRT-004 (processing), REL-001 (resume), OS permission model.
- **Rationale:** Permission denial is the first wall a new user hits. It must be handled as a designed state, not an error.
- **Acceptance implications:** Explicit permission request with rationale; denied and permanently-denied states both designed; upload progress with cancel; crop/rotate/text non-destructive until publish; interrupted upload resumes rather than restarts.
- **Approval:** None.
- **Old repo:** **ADOPT** capture, **ADAPT** editing.

### CRT-003 — Video capture/upload, trimming, captions, thumbnail, playback, compression, recovery
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Short video is the highest-engagement discovery format and a required part of the product direction.
- **Personas:** Creator, Personal member, Seller (product demos).
- **Dependencies:** CRT-004, REL-001, ffmpeg-class processing, storage budget.
- **Rationale:** Video is in scope for R1 but **deliberately limited to practical tools**: capture, upload, trim, captions, thumbnail, playback, compression. Advanced effects and music are excluded (§5 of the matrix).
- **Acceptance implications:** Client-side compression with server-side validation; duration and size limits enforced server-side; thumbnail selection; playback must not block the feed; failed uploads are resumable and never silently lost; transcoding status is visible.
- **Approval:** Duration/size limits are a Project Lead decision (OD-09).
- **Old repo:** **INVESTIGATE** — old app claimed video without verified pipeline.

### CRT-004 — Media library, reuse, processing, transcoding, thumbnails, storage lifecycle
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** One place media lives, so a seller can reuse a product photo across a listing, a post and a message without re-uploading.
- **Personas:** Seller, Creator, Business owner, Personal member.
- **Dependencies:** Object storage, processing workers, deletion orchestration (CMP-002).
- **Rationale:** Without a media library, every surface duplicates uploads and storage cost grows unpredictably. It is also the only place where deletion can be guaranteed to reach every derived asset.
- **Acceptance implications:** Content-addressed storage; derivative generation (thumbnail, variants) tracked per asset; deleting a post must not orphan storage; storage lifecycle and retention documented for P1-006; storage cost ceiling is a real constraint, not an afterthought.
- **Approval:** Storage budget and retention window (OD-10).
- **Old repo:** **INVESTIGATE**.

---

## Domain: Messaging

### MSG-001 — One-to-one/group chat, requests, attachments, voice notes
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** Private conversation is a primary tab. It is also the mechanism that converts a Marketplace browse into a sale conversation.
- **Personas:** Personal member, Buyer, Seller, Business owner, Seller staff.
- **Dependencies:** ID-001, ID-004, CRT-004, REL-001, SAF-001, NTF-003.
- **Rationale:** Messages is a locked bottom tab, so it must be complete for one-to-one and product-context threads in R1. Group chat membership is deferred with SOC-006, but the data model must be group-capable from the start to avoid a migration.
- **Acceptance implications:** Conversation list with unread state; send with optimistic render and server confirmation; attachments via media library; voice notes with duration and playback; blocked users cannot initiate; message requests quarantined from the inbox.
- **Approval:** None.
- **Old repo:** **ADOPT** concept, **ADAPT** to product-context threading.

### MSG-002 — Delivery/read status, retries, reconnect, search
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** A user must know whether a message arrived, and must never lose a message to a bad connection.
- **Personas:** All messaging personas.
- **Dependencies:** MSG-001, REL-001, realtime transport.
- **Rationale:** In weak-network markets this is the difference between a usable messenger and an unusable one. It is a first-class R1 requirement, not a refinement.
- **Acceptance implications:** Per-message state machine (queued → sent → delivered → read) with server timestamps; offline queue survives restart; duplicate suppression on retry via client-generated idempotency key; reconnect resynchronises missed messages by cursor; in-thread search.
- **Approval:** None.
- **Old repo:** **INVESTIGATE** — old status indicators were not verified.

### MSG-003 — Voice/video calling
- **Disposition:** LATER · **Release:** R2 · **Owner:** ENG
- **Purpose / user value:** Real-time conversation for high-trust interactions such as a seller clarifying a product.
- **Personas:** Buyer, Seller, Personal member.
- **Dependencies:** Realtime infrastructure, signalling, TURN relay, consent and recording policy.
- **Rationale:** Explicitly postponed by the register guardrail. It carries significant infrastructure cost and a safety dimension (unknown-caller abuse) that is out of proportion to R1 value. **Must not be confused with AI-004 voice capability.**
- **Acceptance implications (when built):** Call consent, block integration, no recording by default, network-fallback behaviour, cost controls.
- **Approval:** Re-entry requires a Project Owner decision.
- **Old repo:** **INVESTIGATE**.

### MSG-004 — Message requests, inbox filtering, attachments, media, voice notes, shared media
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Protect the inbox from strangers without blocking legitimate first contact from a buyer.
- **Personas:** All messaging personas; Support.
- **Dependencies:** MSG-001, SAF-003 (spam detection), SAF-001.
- **Rationale:** A marketplace guarantees inbound contact from people the user does not follow. Without requests, the inbox becomes a spam channel and the product loses trust.
- **Acceptance implications:** Requests separated from accepted threads; accept/decline/block from the request surface; spam heuristics feed a server-side decision; shared media per conversation; declining does not notify the sender.
- **Approval:** None.
- **Old repo:** **ADAPT**.

### MSG-005 — Group messaging membership/roles, invite/remove, mute, pin, search, report, leave
- **Disposition:** LATER · **Release:** R2 · **Owner:** ENG
- **Purpose / user value:** Coordinated conversation for groups and shop teams.
- **Personas:** Group member, Seller staff, Moderator.
- **Dependencies:** SOC-006 (groups), MSG-001, ADM-002.
- **Rationale:** Hard-blocked by SOC-006. Deferred as a cluster so group semantics are designed once.
- **Acceptance implications (when built):** Role hierarchy with audited actions; invite revocation; mute and pin per member; leaving preserves the member's own message history per policy.
- **Approval:** Re-entry requires a Project Owner decision.
- **Old repo:** **INVESTIGATE**.

### MSG-006 — Edit/delete policy, reply/thread, reactions, forwarding, typing/presence, receipts
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Normal conversational competence — quoting, correcting, acknowledging, reacting.
- **Personas:** All messaging personas.
- **Dependencies:** MSG-001, MSG-002.
- **Rationale:** Users judge a messenger by these small behaviours. Presence and typing indicators carry privacy implications that must be designed, not defaulted on.
- **Acceptance implications:** Edit window and tombstone policy stated explicitly; delete-for-me vs delete-for-everyone distinguished; reply threading; forwarding respects original audience; presence and typing are opt-out and never leak to blocked users; receipts configurable.
- **Approval:** Edit window and delete policy (OD-11).
- **Old repo:** **ADAPT**.

---

## Consistency notes for this file

- 21 IDs covered: ID-001..004, SOC-001..007, CRT-001..004, MSG-001..006. Matches the register.
- No ID in this file is EXCLUDED.
- Two intra-ID scope boundaries are recorded (SOC-002, MKT-009 in file B). They preserve register IDs rather than inventing new ones; Project Lead confirmation is requested as OD-03.
- Every LATER entry states its re-entry authority, so deferral cannot be mistaken for rejection.
