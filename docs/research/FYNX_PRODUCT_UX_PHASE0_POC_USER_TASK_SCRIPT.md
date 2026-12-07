# FYNX 2.0 — Phase 0 POC Shared User Task Script

**Task ID:** PUX-P0-04  
**Owner:** Product, UX and Design workstream  
**Date:** 2026-12-06  
**Status:** Proposed shared test script for Project Lead and Architecture POC owner approval  
**Applies to:** DEC-025 isolated React Native + Expo and Flutter comparison  
**Purpose:** Supply identical user-facing tasks, expected outcomes and UX acceptance criteria to both framework candidates.

> This is a UX test contract, not POC implementation code. Architecture owns technical harnesses, instrumentation, backend spike and measured results. Product/UX owns task wording, user outcomes, route/back expectations and UX acceptance. Project Lead resolves conflicts and approves the shared baseline.

## 1. Rules for fair comparison

1. Run the same tasks, in the same order, with equivalent synthetic data, mock API behavior, test accounts, media files, device classes and network conditions on both candidates.
2. Do not give one framework a richer implementation, different API response timing or easier task path.
3. Do not score framework popularity, visual taste or raw benchmark numbers as substitutes for user-task success.
4. Record task completion, first meaningful action, wrong turns, time, state loss, errors, accessibility barriers and recovery—not just whether the app compiles.
5. Test compact and expanded layouts, large text, keyboard, system back, cold/warm deep links and interrupted network conditions.
6. A task blocked by a missing POC capability is recorded as unverified/failed for that candidate; do not quietly remove it.
7. No real user data, production service, paid cloud resource, live financial provider or production credential. Synthetic accounts and local/mock services only.
8. These tasks validate a small technical proof of concept, not the full FYNX product or launch readiness.

## 2. Shared synthetic personas and data

Use deterministic fixtures generated specifically for the POC. Do not use real people, contact lists or actual customer data.

| Fixture | Purpose | Required data |
|---|---|---|
| USER-A | Primary test user | Signed-in personal account, editable profile, own draft |
| USER-B | Other user | Public profile, one public post, one private post not visible to USER-A |
| SHOP-A | Business identity | Shop owned by USER-A, role OWNER |
| STAFF-A | Restricted shop staff | Same shop, limited role without owner-only settings |
| CONVO-A | One-to-one chat | USER-A and USER-B, persisted message history |
| PRODUCT-A | Marketplace product | Canonical listing, two variants, finite stock, seller SHOP-A |
| MEDIA-A | Synthetic media | One valid image and one deliberately invalid/oversized test file |
| NOTIF-A | Notification | A notification pointing to a valid post or conversation |
| SESSION-A | Session fixtures | Valid, expired and revoked session cases |

The Architecture POC owner may adapt fixture representation to the harness but must preserve the same user-visible permissions, relationships, state and expected results in both candidates.

## 3. Critical task scripts

### TASK-01 — Sign in and recover session

**User goal:** Enter FYNX securely and remain signed in through a normal app restart.

**Starting state:** USER-A has valid credentials and a valid session fixture.

**Steps:**
1. Open the app in a signed-out state.
2. Sign in as USER-A.
3. Confirm the authenticated Home destination.
4. Background and resume the app.
5. Restart the app and reopen it.
6. Repeat with an expired session and then a revoked session.

**Expected behavior:**
- Authenticated state is reached only after the mock server accepts the session.
- Resume/restart restores the signed-in state when valid.
- Expired/revoked session is rejected and routes through safe re-authentication.
- Intended destination is preserved only where safe; private cached content is not exposed after revocation.
- No token or credential is displayed or logged.

**Record:** completion, session restoration, expiry handling, revoked HTTP/realtime behavior, visible error clarity and private-cache exposure.

### TASK-02 — Navigate Home to profile and return

**User goal:** Open a person from the feed and return without losing place.

**Starting state:** USER-A is signed in; Home has enough synthetic posts to scroll.

**Steps:**
1. Open Home.
2. Scroll to a known feed item by USER-B.
3. Open USER-B's profile.
4. Inspect the public post list.
5. Press device Back/gesture Back.
6. Confirm return to Home.

**Expected behavior:**
- Profile opens from the selected author.
- Private USER-B content is not exposed.
- Back returns to the same feed position and preserves meaningful state.
- No generic fallback to Home is used when the originating route is another source.

**Record:** task completion, route clarity, scroll restoration, back correctness and privacy result.

### TASK-03 — Open and edit own profile

**User goal:** Read and update profile details.

**Starting state:** USER-A signed in with editable profile fixture.

**Steps:**
1. Open own profile from the approved entry point.
2. Enter edit profile.
3. Change a harmless synthetic bio field.
4. Save.
5. Navigate away and return.
6. Repeat with invalid input and a simulated server failure.

**Expected behavior:**
- Only USER-A can edit USER-A's profile.
- Validation is understandable and field-specific.
- Save state remains pending until server acknowledgement.
- Failed save does not falsely show success or discard user input.
- Returning profile reflects authoritative saved data.

**Record:** permission boundary, validation, save/retry, data persistence and return state.

### TASK-04 — Select media, preview and recover upload

**User goal:** Attach a photo to a draft without losing it during a network interruption.

**Starting state:** USER-A signed in; MEDIA-A available in synthetic test source; mock upload endpoint.

**Steps:**
1. Open the Post composer.
2. Request/select media using the platform-supported picker.
3. Preview MEDIA-A.
4. Remove and re-add the media.
5. Start upload.
6. Interrupt network during upload.
7. Restore network and retry or resume.
8. Cancel once and confirm the draft remains safe.

**Expected behavior:**
- Permission is requested only when needed.
- Denied permission has a clear recovery path.
- Preview/removal is reliable.
- Upload progress reflects real mock transfer state.
- Retry/resume does not create duplicate attachments.
- Cancellation does not claim successful upload or leave an exposed orphan.
- The composer draft remains available.

**Record:** picker behavior, permission UX, preview correctness, upload progress, interruption recovery, duplicate prevention and cleanup behavior.

### TASK-05 — Create and publish a social post

**User goal:** Publish a durable post with a selected audience.

**Starting state:** USER-A signed in; mock post API and media service available.

**Steps:**
1. Open Create → Post.
2. Enter synthetic text.
3. Attach MEDIA-A.
4. Select a restricted test audience if the UI supports the approved audience model.
5. Preview.
6. Publish once.
7. Simulate a delayed response and rapid repeated publish tap in a separate run.
8. Open the resulting post and return to the feed.

**Expected behavior:**
- Post and Status remain distinct journeys.
- Audience is visible before publishing.
- Publish remains pending until server acceptance.
- Duplicate tap does not create duplicate posts.
- Post detail reflects the canonical server-created post.
- Back returns to the correct prior route with no unexpected duplicate submission.

**Record:** completion, validation, audience clarity, idempotency, authoritative state and route restoration.

### TASK-06 — One-to-one message, reconnect and deduplicate

**User goal:** Send and receive a private message reliably through a temporary connection loss.

**Starting state:** USER-A and USER-B are permitted to message in CONVO-A; mock persistent message API and realtime harness.

**Steps:**
1. Open Messages and CONVO-A.
2. Send a unique synthetic text message.
3. Confirm it appears as pending then accepted.
4. Interrupt connection.
5. Send one message while offline if the candidate supports an offline queue; otherwise record the disabled/error behavior.
6. Restore connection and reconnect.
7. Trigger replay/duplicate event delivery from the test harness.
8. Open conversation details and return.

**Expected behavior:**
- Server persistence precedes broadcast/accepted status.
- Message identity/order is stable.
- Retry/replay does not duplicate the business message.
- Reconnect catches up missed events.
- Offline behavior is explicit and never falsely reports delivery.
- Back restores the inbox/conversation state safely.

**Record:** send latency, pending/accepted clarity, ordering, duplicate prevention, reconnect recovery and privacy.

### TASK-07 — Deep link to a notification target

**User goal:** Open the correct FYNX content from a notification.

**Starting state:** USER-A signed in; NOTIF-A references a valid synthetic post or conversation.

**Steps:**
1. Close the app.
2. Trigger the test deep link from a cold start.
3. Confirm the target opens.
4. Navigate Back.
5. Repeat with the app already open on another destination.
6. Repeat with a deleted/inaccessible target.

**Expected behavior:**
- Cold and warm links reach the same canonical target.
- A safe parent stack is created for cold start.
- Warm-start navigation follows the documented stack rule.
- Back behavior is predictable and does not expose unrelated prior-user state.
- Deleted/inaccessible targets show a safe unavailable state.

**Record:** cold/warm success, route correctness, stack correctness, invalid-target behavior and privacy.

### TASK-08 — Switch personal/business acting identity

**User goal:** Understand which identity is acting before opening a shop operation.

**Starting state:** USER-A owns SHOP-A; STAFF-A has a restricted shop role.

**Steps:**
1. Open the identity switcher or approved identity entry.
2. Switch from personal profile to SHOP-A.
3. Open Seller Centre.
4. Attempt an owner-only setting using STAFF-A in a separate run.
5. Switch back to personal identity.
6. Reopen a cached shop route.

**Expected behavior:**
- Active acting identity is clear before consequential actions.
- Role restrictions are enforced by the server, not just hidden controls.
- Unauthorized staff operation is denied.
- Switching identity refreshes/invalidates role-scoped cached data.
- No personal/shop content or permission leaks across identities.

**Record:** identity clarity, authorization, cache isolation and route restoration.

### TASK-09 — Marketplace product detail and contextual chat

**User goal:** Inspect a real synthetic listing and ask the seller about that exact item.

**Starting state:** PRODUCT-A exists with two variants and SHOP-A as seller; buyer is authorized to view it.

**Steps:**
1. Open Marketplace or an approved product result.
2. Open PRODUCT-A.
3. Select a variant.
4. Open Ask seller.
5. Inspect the conversation's product context.
6. Return to product detail and then search/results.

**Expected behavior:**
- Product detail is canonical and shows authoritative listing data.
- Variant selection reflects available stock.
- Chat carries the canonical listing reference, not an independent copied product record.
- Chat snapshot does not become authority for price, stock or order state.
- Back returns to product and then restores prior search/filter state.

**Record:** product identity consistency, context handoff, state restoration and permission checks.

### TASK-10 — Atomic inventory reservation under contention

**User goal:** Ensure two buyers cannot both reserve the final unit.

**Starting state:** PRODUCT-A variant has exactly one available unit; two synthetic buyers; isolated backend spike.

**Steps:**
1. Submit two concurrent reservation attempts using the backend test harness.
2. Inspect both authoritative results.
3. Retry one request with the same idempotency key.
4. Inspect inventory and audit state.

**Expected behavior:**
- At most one reservation succeeds for the last unit.
- Repeated idempotent request does not create a second reservation.
- Inventory remains consistent.
- UI does not claim a successful reservation based on client-only state.

**Record:** concurrency result, invariant check, duplicate behavior, transaction rollback and audit evidence.

### TASK-11 — Permission denial and revoked access

**User goal:** Ensure private resources remain private after permissions change.

**Starting state:** USER-A has a valid view to a synthetic private resource, then the server revokes access.

**Steps:**
1. Load the resource.
2. Revoke access in the mock server.
3. Attempt refresh, deep link, cached re-entry and realtime subscription.
4. Repeat after session revocation.

**Expected behavior:**
- Every server path rejects unauthorized access.
- Cached content is handled according to the defined privacy policy.
- Realtime access is closed/rejected.
- UI shows a safe state without leaking private resource details.
- No stale success state remains.

**Record:** HTTP, realtime and cached-path authorization; recovery and error clarity.

### TASK-12 — Large text, accessibility and responsive navigation

**User goal:** Complete core tasks with accessibility settings and different screen sizes.

**Starting state:** Same synthetic account and data on each candidate.

**Steps:**
1. Enable 200% text scaling.
2. Navigate Home → Profile → Back.
3. Open Create → Post and inspect composer controls.
4. Open Messages and send a test message.
5. Repeat on compact and expanded layouts.
6. Use screen reader and keyboard/focus navigation where supported by the test device.

**Expected behavior:**
- No critical clipping, overlapping controls or inaccessible primary actions.
- Focus order and labels communicate the purpose/state of controls.
- Navigation remains understandable at all tested widths.
- Keyboard does not cover the composer/send action.
- Layout adapts rather than merely shrinking text or hiding labels.

**Record:** task success, critical accessibility defects, clipped content, focus order, target size and layout behavior.

## 4. Shared run matrix

| Dimension | Required coverage |
|---|---|
| Framework | React Native + Expo; Flutter |
| Platforms | Android and iOS where the authorized POC setup supports reproducible builds |
| Layout | Compact phone; expanded/tablet-like layout |
| Text | Default; 200% scale; long Hausa/Igbo/Yorùbá stress strings |
| Network | Normal; high latency; offline; reconnect; database/mock service outage |
| Session | Valid; expired; revoked |
| Navigation | In-app push/pop; system back; gesture back; cold deep link; warm deep link |
| Data | Empty; normal; partial response; deleted; private; unauthorized |
| Repetition | Rapid taps; duplicate request; replayed realtime event; concurrent inventory reservation |

If a platform/device condition is unavailable, record it as untested with the reason. Do not convert unavailable coverage into a pass.

## 5. Scoring and evidence template

For every task and framework, record:

| Field | Required value |
|---|---|
| Task ID | TASK-01 to TASK-12 |
| Framework/build | Candidate, exact version and commit SHA |
| Device/OS | Exact model or emulator profile and OS version |
| Preconditions | Fixture IDs and server state |
| Outcome | PASS / FAIL / BLOCKED / UNTESTED |
| Completion | Completed / not completed |
| Time | Measured duration and measurement method |
| Missteps | Wrong turns, retries, unexpected taps |
| UX defects | Confusion, unclear labels, lost state |
| Technical evidence | Logs/trace/test output with secrets and personal data removed |
| Visual evidence | Screenshot/video reference where permitted |
| Defect | Repro steps, severity, owner and linked issue |
| Notes | Environment limitation or measurement caveat |

**Critical gates are not averaged away.** Any unauthorized private-data access, false financial success, duplicate business effect, critical crash, broken core navigation/back path or severe accessibility blocker is a failed gate regardless of aggregate score.

## 6. Ownership and handoff

### Product/UX owns
- User-facing task wording and desired outcomes.
- Route, entry, back and state expectations.
- UX/accessibility acceptance observations.
- Clarification of product intent where a test reveals ambiguity.

### Architecture/Security/Compliance owns
- POC implementation and test harnesses.
- Equivalent technical fixtures and mock service behavior.
- Instrumentation, logs, build/test evidence and technical measurements.
- API/data contracts used only inside the experiment.
- Security, concurrency, reliability and queue test results.

### Project Lead owns
- Approval of this shared script and resolution of conflicting requirements.
- Coordination of shared interfaces and workstream boundaries.
- Review of evidence and final POC recommendation.
- Any canonical production architecture/framework decision.

## 7. Explicit non-goals and safety

This script does not:
- select React Native, Expo, Flutter, NestJS, PostgreSQL queue or Redis/BullMQ;
- lock production navigation, release scope, launch market or backend architecture;
- authorize production implementation, production deployment or cloud provisioning;
- authorize live payments, wallet operations, escrow, custody or seller payouts;
- authorize real AI provider integrations or real user-data processing;
- claim any test has passed before the POC owner runs it and records evidence.

All work remains inside the DEC-025 isolated POC boundary. The POC owner must stop and seek separate approval if paid infrastructure, cloud resources, production credentials or real personal data become necessary.

## 8. Requested approval and next action

1. Project Lead approves or amends this task script as the shared UX test baseline.
2. Product/UX and Architecture confirm route/state expectations and fixture semantics before comparative runs.
3. Architecture runs equivalent tasks against both candidates and publishes raw evidence, defects and limitations.
4. Product/UX reviews usability and route/back results; it does not duplicate technical benchmarking.
5. Project Lead evaluates the complete evidence and records the final decision in canonical architecture/decision documents.

**Status: YELLOW — proposed shared task baseline; awaiting Project Lead/POC-owner confirmation.**


---

## 9. Project Lead approval record

**Decision:** APPROVED as the shared Phase 0 mobile POC user-task and UX acceptance baseline.

**Approved by:** FYNX 2.0 Project Lead  
**Decision date:** 2026-12-07  
**Approved source version:** `def7892d1f93c7b42a21c98608b84a2445969ae2`  
**Source branch:** `workstream/product-ux-phase0-route-journeys`  
**Source PR:** [#1](https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/1)

### Scope of approval

1. TASK-01 through TASK-12 are approved as the common required task set for the isolated React Native + Expo and Flutter comparison.
2. The expected user outcomes, forward/back behavior, session and privacy handling, media interruption/retry, post publishing/idempotency, messaging/reconnect/deduplication, notification deep links, acting identity/role authorization, canonical product-context chat, inventory contention, revoked-access behavior, and accessibility/responsive scenarios in Sections 1–5 are the acceptance contract.
3. Both candidates must use equivalent synthetic personas, permissions, fixture relationships, mock-service behavior, and task order. Architecture may adapt fixture representation and internal route IDs, but may not weaken or silently remove a user-visible requirement.
4. A capability unavailable in a candidate or platform is recorded BLOCKED or UNTESTED with evidence and reason; it is not treated as passed or removed from the comparison.
5. TASK-10 is a backend concurrency/integrity test exercised through the shared isolated POC harness; it need not be represented as a mobile-only UI screen.
6. The approval is limited to DEC-025 Phase 0. It does not approve production navigation, production API contracts, release scope, framework selection, production implementation, live payments, real customer data, cloud provisioning, or deployment.

### Clarifications and outstanding decisions

- No outstanding decision blocks implementation of TASK-01–TASK-12 as a Phase 0 comparison baseline.
- The script intentionally does not prescribe canonical production route IDs. Architecture should map its internal route identifiers to these named journeys and document that mapping in POC evidence; Product/UX owns changes to user-visible journey semantics.
- Platform/device coverage that cannot be run in the authorized environment must remain explicitly BLOCKED/UNTESTED. Android and iOS native build/device results must not be inferred from JS bundle export, static analysis, widget tests, or emulator-only evidence.
- Audience controls, offline message queue behavior, platform picker/deep-link capabilities, screen-reader/keyboard availability and expanded-layout support must follow the conditional wording in the relevant tasks; unsupported paths are reported honestly rather than fabricated.

### Ownership boundary

- **Product/UX owns:** this task script, user-facing task wording, expected user outcomes, route/back expectations, and UX acceptance changes. Architecture must not edit this file or the Product/UX route/screen proposal documents. Submit proposed clarifications to Product/UX and the Project Lead.
- **Architecture/Security/Compliance owns:** implementation and test harnesses under `experiments/poc/`, equivalent mock API behavior, POC-only fixture representations/contracts, backend and database spikes, security/reliability instrumentation, native build/test setup, technical measurements and evidence. Do not change the approved user-facing acceptance semantics.
- **Project Lead owns:** canonical product specifications, decision log, roadmap, governing navigation/design/engineering documents, cross-workstream contract reconciliation, approval of changes to this baseline, and final POC recommendation.

**Restored copy:** `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md` on `poc/phase0-technical-validation`. This copy preserves the Product/UX source text and appends this explicit approval record. Its restoration commit is the authoritative shared-branch approval point.
