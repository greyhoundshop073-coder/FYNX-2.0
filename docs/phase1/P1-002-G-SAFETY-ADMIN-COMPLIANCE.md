# FYNX 2.0 — P1-002 Buildable Specifications (G): Safety, Admin, Business and Compliance

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Scope:** SAF-001..003 (3), ADM-001..005 (5), BIZ-001..002 (2), CMP-001..010 (10) = **20 Feature Register IDs**
**Template:** `P1-002-TEMPLATE-AND-CONVENTIONS.md`

**The honest framing of this file.** These 18 IDs are the ones most often written as aspiration. A policy
register that lists documents nobody wrote, an appeals flow that never appeals, a moderation queue with no
SLA, and a "compliance" section that claims approvals — these are worse than absence, because they create
false assurance. So this file specifies **the mechanism** precisely and marks every **content** dependency as
owned by a named human role with an evidence requirement, and none of them as done.

**The one sentence that governs all ten CMP IDs:** engineering builds the container; Security, legal counsel
and the Project Owner fill it. This document does not, and must not, claim legal, regulatory, DPO, payment-
provider, Apple or Google approval anywhere.

---

## SAF-001 — Report, block, mute, restrict, hide and appeal

**Disposition:** CORE · **Personas:** PM, CR, BY, SL, MO, SU

**1. Problem and value.** Value: a user can make harmful content or a harmful person stop reaching them
**immediately**, without waiting for a moderator. Blocking is the fastest safety control in the product and the
cheapest to get wrong — a block that hides the feed but still delivers messages is worse than no block.

**2. Personas and permissions.** Any user can block, mute, restrict, hide and report. Moderators act on
reports (SAF-002). Only the blocking user can unblock. A blocked user is never told they were blocked.

**3. Entry points and placement.** Every profile, post, comment, message thread, product and shop overflow
menu; `Me → Settings → Privacy → Blocked accounts`; a report control on every user-generated item and on every
AI output (AI-005).

**4. Primary journey.** User opens the overflow menu on a post → "Report" → chooses a reason → optionally adds
detail → submits → sees confirmation and what happens next → the item is hidden from their view immediately,
before any moderator acts.

**5. Alternate and connected journeys.** Block from a message thread → the thread is removed from the inbox and
the blocked user cannot send again; mute → content still visible on the profile but not in the feed; restrict →
their comments are visible only to them until approved; hide a single post → no effect on the relationship;
unblock → previous content does not reappear automatically and the relationship does not silently restore;
appeal a moderation decision on the user's own content (SAF-002) → a reviewable case; report a shop → the
report routes to listing/seller moderation (ADM-002) rather than post moderation.

**6. Sections, controls and actions.** Overflow menu; reason picker (a short, concrete list — not a taxonomy
the user has to decode); optional detail field; submit; confirmation with expectation-setting ("we review most
reports within X" only if X is a committed SLA); blocked-accounts list with unblock; muted list; appeal entry
from the enforcement notice.

**7. States.** *Loading:* the action sheet opens instantly from cached relationship state; the mutation is
server-confirmed with a pending indicator. *Empty:* the blocked list explains what blocking does. *Success:*
confirmation plus immediate local effect, reconciled with the server response. *Validation:* a report requires a
reason; free text has a length limit. *Failure:* the action reverts and says so — a block that silently failed
is a safety failure. *Offline:* blocking is queued (REL-001) but clearly marked pending, and the local effect
applies immediately because the user's safety intent is urgent. *Retry:* automatic with the same idempotency
key. *Disabled:* reporting is unavailable on already-removed content, with an explanatory state.

**8. Client state vs server authority.** The server is authoritative on relationships. Blocking must be
enforced **server-side on every read path** — feed, search, suggestions, messages, marketplace, notifications —
not filtered in the client. A block that is only a client filter is a defect.

**9. API contracts (proposed).**
`POST /v1/users/{id}/block` → `204` · `DELETE /v1/users/{id}/block` → `204`
`POST /v1/users/{id}/mute` → `{scope[feed|stories|all]}` → `204`
`POST /v1/users/{id}/restrict` → `204`
`POST /v1/content/{type}/{id}/hide` → `204`
`POST /v1/reports` (Idempotency-Key) → `{targetType, targetId, reasonCode, detail?}` →
`201 {reportId, state}` | `409 duplicate_recent`
`GET /v1/users/me/blocks?cursor=` → `200 {items[]}`

**10. Data entities.** `Block` (blockerId, blockedId, createdAt) — unique pair, indexed both directions;
`Mute` (userId, mutedId, scope); `Restrict` (userId, restrictedId); `HiddenContent` (userId, targetType,
targetId); `Report` (id, reporterId, targetType, targetId, reasonCode, detail, state, createdAt,
dedupeKey); `Enforcement` (reportId?, userId, action, reason, decidedBy, at, appealable).

**11. Auth, authorization, privacy, consent.** A report's reporter identity is **never** disclosed to the
reported user, in any surface, including appeals. Reports are personal data (CMP-002) and are retained per
policy. Blocking is mutual in effect but asymmetric in record: both directions are enforced, only the blocker
knows.

**12. Notifications, deep links, analytics, audit, moderation.** No notification to the reported user on report
creation. The reporter may be notified of an outcome only if the outcome type permits it without revealing
detail. Deep link `/reports/{id}` for the reporter's own report status. Analytics: report rate by reason,
action rate, time-to-first-action. Audit: every enforcement decision with the moderator and reason.
Moderation: reports create SAF-002 cases.

**13. Idempotency, concurrency, abuse, recovery.** Block/unblock are idempotent. Report submission is
idempotent per (reporter, target, reason, window) so a double tap does not create two cases. Abuse: report
brigading (mass reporting to silence a user) is detected by reporter-cohort analysis and **must not** auto-
remove content; retaliatory reporting is a named threat. Recovery: a failed block is retried from the outbox.

**14. Dependencies and providers.** SOC-001..004, MSG-001, MKT-003, SAF-002, SAF-003, NTF-003, REL-001,
CMP-003, ADM-002.

**15. Disposition.** CORE. **Blocking enforcement across every read path is a release gate**, not a feature
detail.

**16. Acceptance criteria.** AC-SAF001a: a blocked user's content does not appear in the blocker's feed,
search, suggestions, marketplace, notifications or messages. AC-SAF001b: a blocked user cannot send a message
or create a conversation. AC-SAF001c: the blocked user is never informed of the block. AC-SAF001d: the
reporter's identity is never revealed to the reported user. AC-SAF001e: a failed block reverts visibly.
AC-SAF001f: a report requires a reason and deduplicates within its window. AC-SAF001g: mass reporting does not
auto-remove content.

**17. Test evidence.** Unit: relationship enforcement across all read paths (parameterised over surfaces).
Integration: block → message attempt rejected. Security: reporter identity leakage, block bypass via direct
endpoint. E2E: report from a post → confirmation → item hidden. Status: **NOT RUN**.

---

## SAF-002 — Cases, evidence, moderation queues, enforcement, appeals and escalation

**Disposition:** CORE · **Personas:** MO, SU, AD, plus the affected user

**1. Problem and value.** Value: reports become decisions, decisions are consistent and reviewable, and a user
who is wronged can appeal. Without this, SAF-001 is a complaint box with no bottom.

**2. Personas and permissions.** Moderator (triage, decide on defined categories), senior moderator
(escalation, overturn), support (view case, no enforcement), admin (queue configuration, SLA reporting).
Enforcement permissions are separate from content-view permissions and are audited individually.

**3. Entry points and placement.** Reports (SAF-001) create cases; appeals create cases; proactive detection
(SAF-003) creates cases; child-safety escalation has a **dedicated, prioritised** path (CMP-003) that does not
sit in the general queue.

**4. Primary journey.** A case is created → it is triaged by category and severity → a moderator reviews the
content with its context → decides (no action, remove, restrict, suspend, escalate) → the decision and reason
are recorded → the affected user is notified with the reason and the appeal path → an appeal is reviewed by a
**different** moderator.

**5. Alternate and connected journeys.** Duplicate reports are merged into one case with a reporter count;
a case about a private message includes the reported message only, not the whole conversation; a case about a
product routes to listing moderation with the prohibited-category taxonomy (CMP-004); a case requiring law
enforcement referral follows the escalation policy (CMP-008); a moderator conflict of interest (the case
involves themselves) forces reassignment; an overturned appeal restores content and notifies the user.

**6. Sections, controls and actions.** Queue with filters (category, severity, age, language), case view with
content, reporter count, prior history of the reported user, policy reference, decision control with a
mandatory reason code, escalation, appeal review view, SLA indicator, bulk actions (bounded and audited).

**7. States.** Case: *new → triaged → in_review → decided → (appealed → under_appeal → upheld | overturned) →
closed*. Enforcement: *none | content_removed | restricted | suspended | banned*. Every state change is
recorded with an actor.

**8. Client state vs server authority.** The server owns cases, decisions and enforcement. A moderator action
is a server-side transaction with an audit record; there is no "local" moderation state.

**9. API contracts (proposed, admin-authenticated).**
`GET /v1/admin/cases?state=&category=&severity=&cursor=` → `200 {items[], totals, slaBreaches}`
`GET /v1/admin/cases/{id}` → `200 {case, content, reporterCount, history[]}`
`POST /v1/admin/cases/{id}/decide` → `{decision, reasonCode, note}` → `200 {case, enforcement}` |
`409 already_decided`
`POST /v1/admin/cases/{id}/escalate` → `{to, reason}` → `200 {case}`
`POST /v1/appeals` (user) → `{enforcementId, statement}` → `201 {appeal}`

**10. Data entities.** `Case` (id, source[report|appeal|detection], category, severity, state, targetType,
targetId, createdAt, slaDueAt), `CaseReport` (caseId, reportId) — many reports, one case;
`CaseEvent` (caseId, from, to, actorId, at, note), `Decision` (caseId, decision, reasonCode, moderatorId, at),
`Enforcement` (caseId, userId, action, reasonCode, at, appealable, expiresAt?),
`Appeal` (id, enforcementId, userId, statement, state, reviewerId, decidedAt).

**11. Auth, authorization, privacy, consent.** Moderators see only what the case requires. Case access is
audited per view for sensitive categories. Appeal reviewers are never the original decider (enforced by a
constraint, not by convention). Reporter identity is redacted in every moderator-facing view where it is not
needed. Child-safety material is access-restricted to a named, trained role and never cached to a device.

**12. Notifications, deep links, analytics, audit, moderation.** The affected user is notified of an
enforcement with a reason and an appeal path — a silent removal is not acceptable. Deep link `/appeals/{id}`.
Analytics: report-to-action rate, median time-to-decision, overturn rate (the honest quality metric for
moderation), appeal volume. Audit: every view and every decision on sensitive categories.

**13. Idempotency, concurrency, abuse, recovery.** Two moderators deciding the same case concurrently must
produce one decision and a `409` for the second — a constraint plus a test. Enforcement is idempotent. Abuse:
moderator actions are rate-limited and anomalous patterns are reviewed; a compromised moderator account is a
named threat with a containment procedure.

**14. Dependencies and providers.** SAF-001, SAF-003, ADM-001, ADM-002, CMP-003, CMP-004, CMP-008, NTF-003.
External: a committed SLA and a moderation staffing plan (OD-27) — an SLA cannot be specified by engineering
alone.

**15. Disposition.** CORE. **The appeal path is CORE, not optional**: an enforcement system without appeals is
not acceptable in a product with a marketplace and a wallet.

**16. Acceptance criteria.** AC-SAF002a: every report becomes exactly one case (duplicates merged).
AC-SAF002b: every decision requires a reason code and records the moderator. AC-SAF002c: an appeal is reviewed
by a different moderator, enforced by a constraint. AC-SAF002d: a concurrent double decision yields one
decision and one `409`. AC-SAF002e: an enforcement notifies the user with a reason and an appeal path.
AC-SAF002f: reporter identity is redacted where not required. AC-SAF002g: sensitive-category case views are
audited. AC-SAF002h: an overturned appeal restores content and notifies the user.

**17. Test evidence.** Unit: case merging, appeal-reviewer constraint, decision guards. Integration: report →
case → decision → notification → appeal → overturn. Security: reporter-identity leakage, moderator
over-permission. Status: **NOT RUN**.

---

## SAF-003 — Abuse detection, rate limits, device and session risk

**Disposition:** CORE · **Personas:** system, SEC, MO

**1. Problem and value.** Value: spam, scraping, fake accounts, report brigading, card testing and account
takeover are contained by mechanism rather than by hoping. In a marketplace with a wallet, this is the
difference between a product and a fraud channel.

**2. Personas and permissions.** System-driven. Security staff configure thresholds; moderators see resulting
cases; users see only the effect (a challenge, a limit, a block) with an explanation.

**3. Entry points and placement.** Cross-cutting: registration, login, posting, commenting, messaging, listing,
search, reporting, checkout, webhook receipt.

**4. Primary journey.** An action is evaluated against rate and risk rules → within limits it proceeds → over a
soft limit it is throttled or challenged → over a hard limit it is blocked with a reason → a risk signal creates
a case or an alert.

**5. Alternate and connected journeys.** A legitimate user on a shared IP is over a limit → challenged, not
banned, and can proceed after verification; a new device attempts a sensitive action → step-up verification;
a scraper hits search → throttled progressively; report brigading → detected by cohort, content not
auto-removed; card testing → blocked and alerted; a compromised account → sessions revoked and owner notified.

**6. Sections, controls and actions.** User-facing: clear throttle/challenge messages with a path forward, a
"suspicious activity" notice with session revocation. Internal: rule configuration, signal dashboard, case
creation, threshold review.

**7. States.** *allowed*, *throttled*, *challenged*, *blocked*, *flagged_for_review*. Every denial states which
one it is; a generic "error" is not acceptable.

**8. Client state vs server authority.** Enforcement is server-side only. The client cannot reset, bypass or
influence a counter. Challenge completion is verified server-side.

**9. API contracts (proposed).**
Standard `429` with `Retry-After` and a machine-readable `reason` and `challenge` field.
`POST /v1/challenges/{id}/verify` → `{response}` → `200 {verified}` | `403 failed`
`GET /v1/security/sessions` → `200 {sessions[]}` · `DELETE /v1/security/sessions/{id}` → `204`

**10. Data entities.** `RateLimitCounter` (key, window, count), `RiskSignal` (userId?, ip?, deviceId?, type,
score, at), `Challenge` (id, userId?, type, state, expiresAt), `Session` (userId, deviceId, ip, lastSeenAt,
revokedAt), `Device` (deviceId, userId, firstSeenAt, trusted).

**11. Auth, authorization, privacy, consent.** IP and device identifiers are personal data (CMP-002) with a
stated retention. Risk scoring must not use protected attributes and must not produce a discriminatory outcome;
the signal set is documented and reviewed. Challenge responses are never logged in plaintext.

**12. Notifications, deep links, analytics, audit, moderation.** Notification to the account owner on new
device, password change and session revocation — **these are the locked notification categories in NTF-002**.
Analytics: block rate, false-positive rate (measured by successful challenges and appeals), abuse cost.
Audit: every staff threshold change; every automated enforcement of a financial action.

**13. Idempotency, concurrency, abuse, recovery.** Counters are atomic (a distributed counter that can be raced
is not a limit). Rules are versioned so an enforcement can be explained after the fact. Abuse: the detection
system itself is a target — thresholds are not exposed in client code and error messages do not reveal them.
Recovery: if the risk service is unavailable, sensitive actions **fail closed** (challenge required) rather
than opening.

**14. Dependencies and providers.** ID-001, ID-003, SOC-001, MSG-001, MKT-004, SAF-001, SAF-002, WAL-002/003/005
(gated), PAY-001 (gated), OBS-002, CMP-002. A challenge provider (e.g. CAPTCHA-class) is **not selected**
(OD-28).

**15. Disposition.** CORE. **Rate limits on registration, posting, messaging, reporting and search are a release
gate.** Financial-path risk controls are CORE in code but only exercised when the gates open.

**16. Acceptance criteria.** AC-SAF003a: counters are atomic under concurrency (tested with parallel requests).
AC-SAF003b: every denial states its type and a path forward. AC-SAF003c: mass reporting does not auto-remove
content. AC-SAF003d: a new device triggers step-up for sensitive actions. AC-SAF003e: security notifications
cannot be muted. AC-SAF003f: risk-service unavailability fails closed on sensitive actions. AC-SAF003g: no
protected attribute is used in risk scoring.

**17. Test evidence.** Concurrency: parallel requests against one limit. Integration: challenge flow, session
revocation. Security: threshold exposure, bypass attempt. Status: **NOT RUN**.

---

## ADM-001 — Admin console, roles, permissions and audit trail

**Disposition:** CORE · **Personas:** AD, SEC, OPS

**1. Problem and value.** Value: staff can do their job with the minimum access required, and every privileged
action is attributable afterwards. This is the foundation ADM-002 and ADM-003 build on.

**2. Personas and permissions.** Roles: support (read + assist), moderator, senior moderator, seller-verifier,
finance, security, admin, super-admin. Permissions are **capabilities**, not job titles, and are granted
individually. No role has unrestricted production data access by default.

**3. Entry points and placement.** A separate admin surface with its own authentication (never the consumer
app's session), its own domain, and mandatory MFA.

**4. Primary journey.** A staff member authenticates with MFA → sees only the capabilities granted to them →
performs an action → the action is recorded with actor, target, before/after and reason → a reviewer can
reconstruct the sequence later.

**5. Alternate and connected journeys.** A support agent needs a user's data to resolve a ticket → a
time-boxed, reason-required access grant creates an audit record and notifies the security owner; a role change
→ effective immediately with an audit record; a departing staff member → access revoked and sessions
terminated; a sensitive action (refund, account suspension, data export) requires a second approver.

**6. Sections, controls and actions.** Staff directory with roles and grants, capability matrix, session
management, audit log search (by actor, target, action, time), approval queue for sensitive actions, break-glass
access with automatic notification.

**7. States.** *authenticated*, *mfa_required*, *granted*, *expired*, *revoked*, *pending_approval*,
*denied*. Every privileged action resolves to one of these.

**8. Client state vs server authority.** Every authorisation decision is server-side on every request. The
admin client holds no cached authority and no offline capability whatsoever — the admin surface must not work
offline.

**9. API contracts (proposed).**
`POST /v1/admin/auth/mfa/verify` → `{challenge, code}` → `200 {session}`
`GET /v1/admin/staff` → `200 {staff[{id, roles[], capabilities[]}]}`
`POST /v1/admin/staff/{id}/grants` → `{capability, reason, expiresAt?}` → `201 {grant}`
`GET /v1/admin/audit?actor=&target=&action=&from=&to=` → `200 {items[], nextCursor}`
`POST /v1/admin/approvals` → `{action, target, reason}` → `202 {approvalId}`

**10. Data entities.** `StaffAccount` (id, userId, status, mfaEnforced), `Role` (name), `Capability` (key,
description, riskLevel), `Grant` (staffId, capability, grantedBy, reason, expiresAt, revokedAt),
`AuditRecord` (id, actorId, action, targetType, targetId, before, after, reason, at, ip, requestId —
**append-only**), `Approval` (id, action, target, requestedBy, approvedBy, at).

**11. Auth, authorization, privacy, consent.** Admin authentication is separate from consumer auth, MFA is
mandatory, and sessions are short-lived. Staff never see more personal data than the task requires; support
views are masked by default with an explicit reveal that is audited. **The audit log is append-only and the
application role cannot update or delete it** — enforced by database privilege, not by convention.

**12. Notifications, deep links, analytics, audit, moderation.** Security-owner notification on break-glass
access, role escalation and bulk data access. Analytics: privileged action volume by staff, anomaly detection.
Audit: this ID *is* the audit mechanism.

**13. Idempotency, concurrency, abuse, recovery.** Grant changes are idempotent and last-write-wins with an
audit trail. Sensitive actions are two-person (requester ≠ approver, enforced by constraint). Abuse: an insider
threat model is written (CMP-008) — mass data access, slow exfiltration, and privilege creep are named threats
with detection. Recovery: audit records survive application failure; loss of audit is treated as an incident.

**14. Dependencies and providers.** ID-001, ID-003, SAF-002, ADM-002, ADM-003, CMP-002, CMP-007, CMP-008,
OBS-002.

**15. Disposition.** CORE. **The audit trail is a release gate**: no privileged capability ships without an
append-only audit record.

**16. Acceptance criteria.** AC-ADM001a: the audit log cannot be modified or deleted by the application role.
AC-ADM001b: every privileged action records actor, target, before/after and reason. AC-ADM001c: MFA is enforced
for all staff. AC-ADM001d: two-person approval is enforced for sensitive actions by a constraint.
AC-ADM001e: a support data view is masked by default and reveals are audited. AC-ADM001f: the admin surface does
not function offline. AC-ADM001g: capability grants are time-boxed where the capability is high-risk.

**17. Test evidence.** Unit: capability checks per endpoint, approval constraint. Integration: audit
append-only enforcement at the database level. Security: privilege escalation attempt, offline admin attempt,
insider mass-access scenario. Status: **NOT RUN**.

---

## ADM-002 — Admin operational tools (users, sellers, listings, orders, content)

**Disposition:** CORE · **Personas:** SU, MO, verifier, finance

**1. Problem and value.** Value: the operations team can actually resolve the cases that reach them — verify a
seller, review a listing, help with an order, action a reported post — using tools that are safe by
construction.

**2. Personas and permissions.** Each tool is a separate capability. Support can view and annotate; moderators
can action content; verifiers can approve or reject seller verification; finance can view financial state but
**cannot** move funds without the dispute process (MKT-013).

**3. Entry points and placement.** Admin console (ADM-001) sections: Users, Sellers, Listings, Orders, Content,
Cases.

**4. Primary journey.** Search for a user or listing → view the minimum needed → take a permitted action with a
reason → the action is audited and the affected user is notified where policy requires.

**5. Alternate and connected journeys.** Seller verification with a document review checklist; listing
moderation against the prohibited-category taxonomy (CMP-004); order assistance that can **see** but not
**alter** financial state; account suspension with a reason and an appeal path; bulk listing action with a
bounded batch size and a review step.

**6. Sections, controls and actions.** Search, entity view with masked fields, action set limited by capability,
mandatory reason, confirmation for destructive actions, notification preview before sending.

**7. States.** *view*, *action_pending_approval*, *applied*, *rejected_by_approver*, *failed*. A destructive
action is never applied without a confirmation step that states the consequence.

**8. Client state vs server authority.** All actions are server-side and audited. No tool bypasses the domain
module's own validation — an admin action uses the same domain rules as the user path, plus a reason.

**9. API contracts (proposed).** `GET /v1/admin/users?q=` · `GET /v1/admin/users/{id}` ·
`POST /v1/admin/users/{id}/suspend` → `{reasonCode, note, notifyUser}` →
`200 {enforcement}` · `POST /v1/admin/sellers/{id}/verify` → `{decision, checklist[]}` →
`200 {verification}` · `POST /v1/admin/listings/{id}/moderate` → `{decision, reasonCode}` →
`200 {listing}` · `GET /v1/admin/orders/{id}` (read-only financial view).

**10. Data entities.** Reuses domain entities plus `Enforcement`, `SellerVerification` (sellerId, decision,
checklist, verifierId, at), `ListingModeration` (listingId, decision, reasonCode, moderatorId, at),
`AdminAction` (staffId, capability, target, reason, at) — an `AuditRecord` subtype.

**11. Auth, authorization, privacy, consent.** Masked-by-default personal data with audited reveal. Support
cannot see full payment details. Seller verification documents are access-restricted, stored encrypted, and
retained only as long as policy allows (CMP-002). No admin tool exposes another user's private messages except
through a SAF-002 case with a specific reported message.

**12. Notifications, deep links, analytics, audit, moderation.** The affected user is notified of suspensions,
verification decisions and listing removals, with a reason and an appeal path where applicable. Analytics:
verification throughput, moderation decision distribution. Audit: every admin action.

**13. Idempotency, concurrency, abuse, recovery.** Actions are idempotent and state-guarded (a listing already
removed cannot be re-removed into a different state). Bulk actions are bounded and batched with a review step.
Abuse: mass actions are rate-limited and alerted. Recovery: a failed action reports its partial effect — never
"unknown".

**14. Dependencies and providers.** ADM-001, SAF-002, MKT-004, MKT-009, MKT-010, CMP-004, BIZ-002, NTF-003,
OBS-002.

**15. Disposition.** CORE.

**16. Acceptance criteria.** AC-ADM002a: every admin tool enforces a capability check server-side.
AC-ADM002b: personal data is masked by default with audited reveal. AC-ADM002c: a suspension notifies the user
with a reason and an appeal path. AC-ADM002d: no admin tool can alter financial state outside the dispute
process. AC-ADM002e: admin actions use the same domain validation as user actions. AC-ADM002f: bulk actions are
bounded and reviewed before applying.

**17. Test evidence.** Unit: capability enforcement per tool, masking. Integration: suspend → notify → appeal.
Security: capability bypass, private-message access without a case. Status: **NOT RUN**.

---

## ADM-003 — Announcements, reporting, support tooling and sensitive-action approval

**Disposition:** CORE · **Personas:** AD, SU, SEC, finance

**1. Problem and value.** Value: the team can communicate, measure operations, and support users without
improvising, and sensitive actions have a second pair of eyes.

**2. Personas and permissions.** Admin for announcements; support for tickets; security for approvals and
incident records; finance for reconciliation views.

**3. Entry points and placement.** Admin console sections: Announcements, Reports, Support, Approvals,
Reconciliation (gated).

**4. Primary journey.** Support receives a user contact → creates or finds a ticket → resolves it with a
documented outcome → the resolution is linked to any case, order or enforcement it touched.

**5. Alternate and connected journeys.** An announcement is targeted (all users, a role, a locale) and
scheduled; a report is exported with the capability check and an audit record; a sensitive action enters an
approval queue and is blocked until approved; an incident is opened, tracked and closed with a post-incident
record.

**6. Sections, controls and actions.** Announcement composer with audience preview and scheduling, report
builder with saved definitions, support ticket view with linked entities, approval queue with before/after
diff, incident register.

**7. States.** *draft → scheduled → sent*; *open → pending → resolved → closed* (tickets); *requested →
approved → applied* or *rejected* (approvals).

**8. Client state vs server authority.** Sending an announcement is a server-side action with an audience
computed server-side — the client never supplies the recipient list. Approvals are server-enforced gates.

**9. API contracts (proposed).**
`POST /v1/admin/announcements` → `{title, body, audience, scheduleAt, locales[]}` → `201 {announcement}`
`POST /v1/admin/announcements/{id}/send` → `202 {announcement, estimatedRecipients}`
`GET /v1/admin/reports/{reportKey}?params=` → `200 {rows[], generatedAt}`
`POST /v1/admin/support/tickets` → `{userId?, subject, body, linkedEntity?}` → `201 {ticket}`
`POST /v1/admin/incidents` → `{severity, summary, affectedServices[]}` → `201 {incident}`

**10. Data entities.** `Announcement` (id, title, body, audience, locales, state, scheduledAt, sentAt,
createdBy), `ReportDefinition` (key, query, capabilityRequired), `SupportTicket` (id, userId?, state,
linkedEntities[], assigneeId), `Approval` (ADM-001), `Incident` (id, severity, state, timeline[],
postIncidentRef).

**11. Auth, authorization, privacy, consent.** Announcements are not marketing: they require a documented
purpose, and marketing communication requires consent (CMP-006) through a separate mechanism. Support tickets
contain personal data with a retention limit. Report exports are capability-gated and audited; an export of
personal data requires a documented purpose and is logged.

**12. Notifications, deep links, analytics, audit, moderation.** Announcements deliver as notifications
(NTF-001) subject to preferences — except safety-critical notices, which are shown in-app regardless with a
stated reason. Analytics: announcement delivery, support volume by topic. Audit: every export, every approval,
every incident transition.

**13. Idempotency, concurrency, abuse, recovery.** Sending an announcement is idempotent per announcement id
and cannot be double-sent. Approvals expire. Reports are read-only and versioned so a historical number is
reproducible. Abuse: bulk export rate limits with alerting. Recovery: a partially-sent announcement reports
the partial state explicitly.

**14. Dependencies and providers.** ADM-001, ADM-002, SAF-002, NTF-001, NTF-002, CMP-002, CMP-008, OBS-002,
WAL-006 (gated reconciliation).

**15. Disposition.** CORE (announcements, support, reports, approvals, incident register). Reconciliation views
are GATED with the money movement they describe.

**16. Acceptance criteria.** AC-ADM003a: announcement audience is computed server-side. AC-ADM003b: a
marketing message requires consent; a safety notice does not but states its reason. AC-ADM003c: report exports
are capability-gated and audited. AC-ADM003d: an announcement cannot be double-sent. AC-ADM003e: approvals
expire and are enforced server-side. AC-ADM003f: a partially-sent announcement reports its partial state.

**17. Test evidence.** Unit: audience computation, idempotent send, approval enforcement. Integration:
announcement → notification. Security: export capability bypass. Status: **NOT RUN**.

---

## ADM-004 — Private Project Owner console

**Disposition:** CORE · **Personas:** P-09, P-10 (owner-level; see persona matrix)

**1. Problem and value.** The Project Owner is accountable for the platform but has no private surface of their own. Sharing a staff account destroys accountability; having no console means oversight by proxy. Value: one private place to see platform health and act on users, sellers, marketplace, orders, moderation, announcements, AI/platform controls and analytics.

**2. Target persona and permissions.** Owner-level authority only, via ADM-005. Staff roles cannot reach it even if they hold every staff permission. Delegated staff see only the panels their delegation grants.

**3. Entry point.** `/admin/owner` (route `ADM-02`), reachable from the Me tab for owner accounts and by direct URL. Not present in navigation for any other role.

**4. Primary journey.** Owner opens console → reviews dashboard signals → drills into users/sellers/orders/moderation → takes an action (with step-up where privileged) → returns to overview with the action recorded in access history.

**5. Alternate journeys.** Gated-state journey: with payments gated (LQ-05) every financial panel renders the gated explanation instead of a balance. Read-only delegation: a delegated staff member sees panels but action controls are disabled with the reason shown.

**6. Screens, sections and controls.** Overview (health, counts, alerts); Users; Sellers; Marketplace; Orders; Moderation; Announcements; AI/platform controls; Analytics; Access history. Each panel: filter, search, row detail, permitted actions.

**7. States.** Loading skeletons per panel; empty ("no records match"); error with retry; offline banner; disabled controls when the actor lacks the grant; gated financial state; partial-data state when a source system is degraded.

**8. Client state vs server authority.** The client never decides whether a panel or action is permitted; it renders from a server-provided capability list. Financial figures are server-computed.

**9. Contracts.** `GET /v1/owner/overview`, `GET /v1/owner/users`, `GET /v1/owner/sellers`, `GET /v1/owner/orders`, `GET /v1/owner/moderation`, `GET /v1/owner/analytics`, `GET /v1/owner/access-history`, `POST /v1/owner/announcements`. All require owner authority; all return `capabilities[]` and `gated{}`.

**10. Data entities.** Reads `user`, `seller`, `order`, `moderation_case`, `announcement`, `audit_log`. Writes `announcement` and `audit_log` only.

**11. Auth, authorization, privacy.** Owner authority is a distinct grant (ADM-005). Analytics respect the aggregation policy in P1-006-A; no panel exposes personal data beyond that policy. Every request is audited.

**12. Notifications, deep links, analytics, audit.** Deep link `fynx://owner/{panel}`; unauthorized deep links show the standard private-target state. Each privileged action writes an audit row and a matching access-history entry.

**13. Idempotency, concurrency, abuse control.** Announcement publishing takes an idempotency key; concurrent edits to the same record use optimistic versioning; rate limits apply per owner session.

**14. Dependencies and providers.** ADM-001, ADM-002, ADM-003, ADM-005, OBS-002, SAF-002. No external provider.

**15. Disposition.** CORE / R1.

**16. Acceptance criteria.** Staff roles receive 403 on every owner endpoint; owner endpoints return capabilities; gated financial panels never show a numeric balance while LQ-05 is open; every action produces an audit row; access history is not editable by any role.

**17. Evidence.** `ADM-004-*` (7 assertions) — specified, not executed (no code exists).

---

## ADM-005 — Owner authority, delegated RBAC, step-up and immutable access history

**Disposition:** CORE · **Personas:** P-09, P-10

**1. Problem and value.** The most powerful access in the system must be explicit, delegable and impossible to use anonymously. Value: privileged actions are attributable, step-up protected and permanently recorded.

**2. Target persona and permissions.** Owner grants authority; delegated staff receive named, scoped grants that cannot exceed the owner's.

**3. Entry point.** Access-history and delegation panels inside `ADM-02`, plus the step-up challenge wherever a privileged action is attempted.

**4. Primary journey.** Owner grants a delegation → delegate receives a scoped grant → delegate attempts a privileged action → step-up challenge → action executes → audit row + access-history entry.

**5. Alternate journeys.** Revocation (immediate, next request fails); expired step-up (re-challenge, no action taken); attempted self-escalation (rejected and recorded).

**6. Screens and controls.** Delegation list, grant editor (scope, expiry), access-history viewer (filter by actor/action/date), step-up dialog (re-authentication).

**7. States.** Empty delegation list; expired grant shown as revoked; step-up pending/failed/expired; history pagination and export-denied state.

**8. Client state vs server authority.** Step-up validity is server-tracked; the client cannot mark itself stepped-up. Grants are evaluated server-side per request.

**9. Contracts.** `GET /v1/owner/delegations`, `POST /v1/owner/delegations`, `DELETE /v1/owner/delegations/:id`, `POST /v1/auth/step-up`, `GET /v1/owner/access-history`.

**10. Data entities.** `owner_grant`, `delegation`, `audit_log` (append-only), `session` (step-up timestamp).

**11. Auth, authorization, privacy.** Step-up required for grants, revocations and privileged actions. Audit rows carry actor, action, target, timestamp and reason; they contain no secrets.

**12. Notifications, audit.** Owner is notified of new delegations and privileged actions by another actor. Audit and access history are append-only at the database grant level.

**13. Idempotency, concurrency, abuse control.** Delegation creation takes an idempotency key; revocation is immediate; repeated failed step-up attempts are rate-limited and alerted.

**14. Dependencies and providers.** ADM-001, ADM-003, ID-003, CMP-008.

**15. Disposition.** CORE / R1.

**16. Acceptance criteria.** A delegate cannot escalate their own grant; revoked grants fail on the next request; privileged actions without fresh step-up are rejected; audit rows cannot be updated or deleted by any role, including owner.

**17. Evidence.** `ADM-005-*` (7 assertions) — specified, not executed (no code exists).

---

## BIZ-001 — Business profiles, shop identity, staff roles and permissions

**Disposition:** CORE · **Personas:** BO, seller staff, AD

**1. Problem and value.** Value: a business is a first-class identity with staff who have exactly the access
they need — which is what lets a real shop operate without sharing one password.

**2. Personas and permissions.** Business owner (full control), manager (listings, orders, messages), staff
(listings only, or messages only — granular), viewer (read-only). Capabilities are explicit and per-shop.

**3. Entry points and placement.** `Me → Switch to business` (BIZ-002 mode switch); shop settings; staff
management under `Me → Business → Staff`.

**4. Primary journey.** Owner creates a business identity → completes shop profile → invites staff by email or
handle → staff accepts and receives defined capabilities → staff operates within those capabilities.

**5. Alternate and connected journeys.** Staff removed → sessions and access revoked immediately; owner
transfers ownership → explicit two-step confirmation; a staff member attempts an action outside their
capability → a clear denial with who to ask; a business is suspended → staff see the reason and the owner is
notified.

**6. Sections, controls and actions.** Business profile (name, logo, cover, category, contact channels,
location granularity), staff list with role and capabilities, invite flow, capability editor, transfer
ownership, deactivate business.

**7. States.** *invited → active → suspended → removed*; capability changes take effect immediately.

**8. Client state vs server authority.** The server resolves the acting identity and its capabilities on every
request. The client's business-mode toggle changes **which identity is acting**, never what it may do.

**9. API contracts (proposed).**
`POST /v1/businesses` → `{name, category, ...}` → `201 {business}`
`PATCH /v1/businesses/{id}` → `200 {business}`
`POST /v1/businesses/{id}/staff/invites` → `{identifier, capabilities[]}` → `201 {invite}`
`PATCH /v1/businesses/{id}/staff/{staffId}` → `{capabilities[]}` → `200 {staff}`
`DELETE /v1/businesses/{id}/staff/{staffId}` → `204`
`POST /v1/businesses/{id}/transfer-ownership` → `{toUserId, confirmation}` → `202 {transfer}`

**10. Data entities.** `Business` (id, name, category, contactChannels[], locationGranularity, state),
`BusinessMember` (businessId, userId, role, capabilities[], state), `StaffInvite` (businessId, identifier,
capabilities[], token, expiresAt, acceptedAt), `OwnershipTransfer` (businessId, from, to, state, at).

**11. Auth, authorization, privacy, consent.** A staff member's personal identity is not disclosed to buyers;
buyers see the shop identity. Capability checks are server-side per action. Invites are single-use, expiring
and bound to the invited identifier. Removing a staff member revokes sessions immediately.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications on invite, role change, removal
and ownership transfer. Deep link `/b/{businessId}/staff`. Analytics: staff count, capability distribution.
Audit: every capability change with actor. Moderation: business suspension follows SAF-002 with an appeal path.

**13. Idempotency, concurrency, abuse, recovery.** Invites are idempotent per (business, identifier, window).
Capability updates are last-write-wins with an audit record. Abuse: an owner cannot grant a capability they do
not themselves hold (privilege escalation prevention — a real test case). Recovery: an interrupted ownership
transfer leaves the original owner in control until completed.

**14. Dependencies and providers.** ID-001, ID-002, ID-004, MKT-004, BIZ-002, SAF-002, NTF-003, ADM-002,
CMP-002.

**15. Disposition.** CORE.

**16. Acceptance criteria.** AC-BIZ001a: a staff member cannot perform an action outside their capabilities,
enforced server-side. AC-BIZ001b: removing a staff member revokes access immediately, including active
sessions. AC-BIZ001c: an owner cannot grant a capability they do not hold. AC-BIZ001d: an invite is single-use
and expires. AC-BIZ001e: buyer-facing surfaces show shop identity, not staff personal identity.
AC-BIZ001f: an interrupted ownership transfer does not change control.

**17. Test evidence.** Unit: capability matrix, escalation prevention. Integration: removal → session revoked.
Security: privilege escalation, invite replay. Status: **NOT RUN**.

---

## BIZ-002 — Seller Centre and seller operations

**Disposition:** CORE · **Personas:** BO, seller staff, BY

**1. Problem and value.** Value: a seller can list, manage stock, answer buyers and see how their shop is doing
in one place — inside Marketplace, not as a sixth tab.

**2. Personas and permissions.** Owner and manager: listings, inventory, orders (when enabled), messaging,
performance. Staff: per BIZ-001 capabilities.

**3. Entry points and placement.** Marketplace → Seller Centre (an entry point inside Marketplace, per the
settled navigation decision); `Me → Business → Seller Centre`.

**4. Primary journey.** Seller opens Seller Centre → sees a dashboard (active listings, views, unread buyer
messages, stock alerts) → manages listings → answers buyers → (when enabled) handles orders.

**5. Alternate and connected journeys.** A listing is rejected → the reason and a fix path; stock reaches zero
→ the listing shows as unavailable rather than being silently removed; a buyer message arrives → deep link to
the thread with product context (MKT-006); the seller is unverified → capabilities are limited with a clear
explanation of what verification unlocks; orders are gated → the orders section shows an explanatory state, not
an empty table.

**6. Sections, controls and actions.** Dashboard, Listings (draft/active/unavailable/rejected), inventory
editor, messages inbox, performance (views, saves, contacts), shop settings, verification status.

**7. States.** Standard eight; plus *unverified*, *orders gated*, *stock zero*, *listing rejected*.

**8. Client state vs server authority.** Inventory and listing state are server-owned with version guards
(MKT-015). The dashboard numbers are server-computed and timestamped; the client never sums locally.

**9. API contracts (proposed).**
`GET /v1/seller/dashboard` → `200 {activeListings, views7d, saves7d, unreadMessages, stockAlerts[],
verification{state, requirements[]}, capabilities{orders:false}}`
`GET /v1/seller/listings?state=&cursor=` → `200 {items[]}`
`PATCH /v1/seller/listings/{id}` → `{...}` → `200 {listing}` | `409 version_conflict`

**10. Data entities.** `Listing` (MKT-003/015), `SellerDashboardSnapshot` (shopId, metrics, computedAt),
`SellerVerification` (ADM-002), `StockAlert` (listingId, threshold, at).

**11. Auth, authorization, privacy, consent.** A seller sees only their own shop's data. Buyer identity in the
inbox follows MKT-006. Performance metrics are the seller's own, not competitor data.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications for rejected listings, stock
alerts, new buyer messages (deduplicated per NTF-003), verification outcomes. Deep link `/seller/listings/{id}`.
Analytics: seller activation funnel (created shop → first listing → first buyer contact) — the honest measure
of marketplace health. Audit: listing state changes.

**13. Idempotency, concurrency, abuse, recovery.** Listing edits use optimistic concurrency (version guard) so
two devices cannot silently overwrite. Inventory changes are version-guarded (MKT-015). Abuse: prohibited
listing patterns, price manipulation, and review manipulation are detected and routed to moderation.

**14. Dependencies and providers.** MKT-004, MKT-003, MKT-009, MKT-010, MKT-015, MKT-006, BIZ-001, CRT-001,
SAF-002, ADM-002, NTF-003.

**15. Disposition.** CORE (dashboard, listings, inventory, messages, performance, verification status).
Order operations within Seller Centre are **GATED** with MKT-007/008.

**16. Acceptance criteria.** AC-BIZ002a: a seller sees only their own shop data. AC-BIZ002b: concurrent listing
edits from two devices produce a conflict, not a silent overwrite. AC-BIZ002c: with orders gated, the orders
section shows an explanatory state and no functional order control. AC-BIZ002d: a rejected listing shows a
reason and a fix path. AC-BIZ002e: zero stock marks the listing unavailable rather than deleting it.
AC-BIZ002f: an unverified seller's limits are stated, not silently applied.

**17. Test evidence.** Unit: version-guarded edits, dashboard computation. Integration: listing rejection →
seller notification. E2E: seller creates listing → buyer contacts → seller replies. Status: **NOT RUN**.

---

## CMP-001 — Policy register, applicability and version monitoring

**Disposition:** CORE (mechanism) · **Content owner:** Security / legal counsel · **Approval:** none claimed

**1. Problem and value.** Value: the product can state which policy applies where, at which version, and show
that a user accepted it — which is the difference between a policy and a paragraph on a website.

**2. Personas and permissions.** Security/legal author policies; engineering builds the mechanism; users accept
them; support can see which version a user accepted.

**3. Entry points and placement.** Onboarding acceptance; `Me → Legal`; re-acceptance gate when a material
change occurs; admin policy register.

**4. Primary journey.** A policy is authored and versioned → its applicability (jurisdiction, storefront,
user type) is declared → it is published with an effective date → users accept the current version → the
acceptance is recorded immutably.

**5. Alternate and connected journeys.** A material change requires re-acceptance → a non-dismissible gate for
the affected capability, with a dismissible notice for non-material changes; a user in an unsupported
jurisdiction → the applicable restrictions are shown; a policy is withdrawn → its acceptances remain recorded.

**6. Sections, controls and actions.** Policy list with version and effective date, acceptance record,
re-acceptance gate, admin register (draft → in review → published → superseded).

**7. States.** *draft*, *in_review*, *published*, *superseded*, *withdrawn*; acceptance: *current*, *outdated*,
*required*.

**8. Client state vs server authority.** The server decides which version is current for a user and whether
acceptance is required. The client cannot skip a required acceptance by calling the API.

**9. API contracts (proposed).**
`GET /v1/policies?applicable=` → `200 {policies[{key, version, effectiveAt, requiresAcceptance}]}`
`POST /v1/policies/{key}/acceptances` → `{version}` → `201 {acceptance}`
`GET /v1/admin/policies` → `200 {policies[]}`

**10. Data entities.** `Policy` (key, version, title, bodyRef, effectiveAt, jurisdiction[], audience[],
state), `PolicyAcceptance` (userId, policyKey, version, acceptedAt, ip?, — **append-only**),
`PolicyApplicability` (policyKey, jurisdiction, storefront, userType).

**11. Auth, authorization, privacy, consent.** Acceptance is consent evidence and is retained accordingly
(CMP-002). The acceptance record includes the exact version accepted, never "the current policy". Policy text
must be reviewed per offered language before a language is enabled (GLO-002).

**12. Notifications, deep links, analytics, audit, moderation.** Notification on material policy change to
affected users. Deep link `/legal/{key}`. Analytics: acceptance rate, re-acceptance completion. Audit:
`policy.published`, `policy.superseded`.

**13. Idempotency, concurrency, abuse, recovery.** Acceptance is idempotent per (user, key, version). Publishing
a version is atomic; two publishes of the same version conflict. Recovery: a partially published policy is not
visible as current.

**14. Dependencies and providers.** CMP-002, GLO-002, ADM-001, CMP-005 (gated), CMP-006, CMP-008.
**Content dependency:** the actual policy documents are authored and reviewed by legal counsel. **No policy
document is claimed to exist or be approved by this specification.**

**15. Disposition.** CORE (mechanism). A policy that has no legal review is *not* to be published as though it
had one.

**16. Acceptance criteria.** AC-CMP001a: the acceptance record names the exact version accepted.
AC-CMP001b: a required acceptance cannot be bypassed via the API. AC-CMP001c: applicability is evaluated
server-side per user. AC-CMP001d: policy text is reviewed in each offered language before that language is
enabled. AC-CMP001e: no policy is published without a recorded reviewer.

**17. Test evidence.** Unit: version resolution, acceptance gate. Integration: material change → re-acceptance.
Status: **NOT RUN**. Content status: **NOT AUTHORED** (legal counsel).

---

## CMP-002 — Consent, data inventory, DSRs, deletion and retention

**Disposition:** CORE (mechanism) · **Content owner:** Security / DPO-equivalent · **Approval:** none claimed

**1. Problem and value.** Value: a user can see, export and delete their data, and the platform can prove it
knows where that data lives. This is the operational core of privacy, and it is the only honest basis for any
privacy claim.

**2. Personas and permissions.** Users exercise rights; the DPO-equivalent owns the inventory and retention
schedule; support handles requests with a documented process; engineering implements.

**3. Entry points and placement.** `Me → Settings → Privacy`: data download, deletion, consent history,
connected apps. Admin: data inventory, DSR queue, retention jobs.

**4. Primary journey.** A user requests an export → identity is re-verified → an asynchronous job assembles
their data → a short-lived download link is delivered → the request is recorded. Deletion: request →
grace period with clear consequences → deletion job runs across every store → a deletion receipt is issued.

**5. Alternate and connected journeys.** Deletion while an order is in progress → deletion is deferred with an
explanation, or completes with the minimum legally required retention; deletion of an account with a shop →
shop closure path; export of a large account → async with progress; a legal hold → deletion is blocked with a
recorded reason; a sub-processor holds a copy → deletion propagates and is confirmed.

**6. Sections, controls and actions.** Data download request and status, deletion request with consequences
listed explicitly, grace-period cancellation, consent history, per-purpose consent toggles, DSR status view
(admin).

**7. States.** *requested → identity_verified → processing → completed* | *failed* | *blocked_legal_hold*;
deletion: *requested → grace_period → deleting → deleted* (with receipt).

**8. Client state vs server authority.** The server owns the DSR lifecycle. The client cannot shortcut a grace
period or bypass identity re-verification.

**9. API contracts (proposed).**
`POST /v1/privacy/exports` → `202 {exportId, state}` · `GET /v1/privacy/exports/{id}` →
`200 {state, downloadUrl?, expiresAt}`
`POST /v1/privacy/deletions` → `{confirmation}` → `202 {deletionId, gracePeriodEndsAt, consequences[]}`
`DELETE /v1/privacy/deletions/{id}` → `200 {state}` (cancel during grace)
`GET /v1/privacy/consents` → `200 {consents[{purpose, granted, version, at}]}`

**10. Data entities.** `DataInventoryItem` (entity, purpose, lawfulBasis, retentionPeriod, subProcessors[],
owner), `ConsentRecord` (userId, purpose, granted, policyVersion, at — append-only),
`DsrRequest` (id, userId, type[export|deletion|rectification], state, verifiedAt, completedAt, receiptRef),
`DeletionReceipt` (requestId, stores[], completedAt), `RetentionJob` (entity, rule, lastRunAt, affectedCount).

**11. Auth, authorization, privacy, consent.** Identity re-verification before export or deletion. Export links
are short-lived, single-use and authenticated. Consent is granular per purpose, revocable, and its withdrawal
is as easy as granting. Deletion covers every store including derived indexes, caches, media and analytics —
with a receipt proving it.

**12. Notifications, deep links, analytics, audit, moderation.** Notification on export ready, deletion
scheduled and deletion completed. Deep link `/privacy/{requestId}`. Analytics: DSR volume and time-to-complete
against a stated target. Audit: every DSR action, every retention job run.

**13. Idempotency, concurrency, abuse, recovery.** DSR requests are idempotent per (user, type, window).
Deletion is a distributed operation and must be **resumable and verifiable**: a partial deletion is a serious
defect, so the job records per-store completion and retries until every store confirms. Abuse: export rate
limits; identity-verification attempts are rate-limited.

**14. Dependencies and providers.** Every data-owning module, CMP-001, CMP-006, CMP-007, CMP-008, CMP-009,
OBS-001, SAF-003. **Content dependency:** the retention schedule and lawful-basis mapping are legal
determinations (OD-29).

**15. Disposition.** CORE (mechanism). **The data inventory must be complete before launch**: a deletion flow
that misses a store is worse than none.

**16. Acceptance criteria.** AC-CMP002a: export and deletion require identity re-verification.
AC-CMP002b: deletion covers every store in the inventory and produces a receipt. AC-CMP002c: a partial deletion
retries until complete and is never reported as complete early. AC-CMP002d: consent is granular, revocable and
versioned. AC-CMP002e: a legal hold blocks deletion with a recorded reason. AC-CMP002f: export links are
single-use and expire. AC-CMP002g: the inventory lists every store and sub-processor.

**17. Test evidence.** Integration: deletion across all stores with a completeness assertion per store.
Unit: consent versioning, grace-period logic. Status: **NOT RUN**.

---

## CMP-003 — UGC moderation policy, child safety and prohibited content

**Disposition:** CORE (mechanism) · **Content owner:** Trust & Safety + Security · **Approval:** none claimed

**1. Problem and value.** Value: the product has a defined, enforced line, and the most serious category —
child safety — has a dedicated path rather than sitting in a general queue.

**2. Personas and permissions.** A named, trained child-safety role with restricted access; moderators for
general categories; users report; escalation to external authorities follows the written policy.

**3. Entry points and placement.** Report reasons (SAF-001), proactive detection (SAF-003), the moderation
queue (SAF-002), and a dedicated escalation path.

**4. Primary journey.** Content is reported or detected → category is assigned → general categories go to the
normal queue → child-safety content goes to the restricted path with a defined response time → action is taken
and, where legally required, an external referral is made and recorded.

**5. Alternate and connected journeys.** A minor attempts to register → age handling per policy with a
conservative default; a minor's account is discovered → restricted capabilities and a review; a false
child-safety report → reviewed by the trained role, never auto-actioned; law-enforcement request → CMP-008.

**6. Sections, controls and actions.** Reason taxonomy (fixed, versioned), restricted queue, referral record,
age-gate controls, appeals for non-safety categories.

**7. States.** *reported → triaged → escalated_to_restricted → actioned → referred_externally*; age:
*unknown → declared_adult → declared_minor → restricted*.

**8. Client state vs server authority.** Age and restriction state are server-owned. The client cannot
self-declare out of a restriction.

**9. API contracts (proposed).** Report reasons are server-provided and versioned (SAF-001);
`POST /v1/admin/cases/{id}/referral` → `{authority, reference, at}` → `201 {referral}` (restricted role only).

**10. Data entities.** `ReasonTaxonomy` (version, codes[], category, severity), `Referral` (caseId, authority,
reference, at, byStaffId), `AgeDeclaration` (userId, declaredAgeBand, at), `Restriction` (userId, type, reason,
at).

**11. Auth, authorization, privacy, consent.** Child-safety material is access-restricted to the named role,
never cached to a device, never included in an export or a general report, and its access is audited per view.
Minors' data has stricter retention and no AI processing (AI-005). Referral records contain the minimum
required.

**12. Notifications, deep links, analytics, audit, moderation.** No notification content may reveal a
child-safety report to the reported user beyond the enforcement notice. Analytics: restricted-queue response
time against the committed target. Audit: every view and every referral.

**13. Idempotency, concurrency, abuse, recovery.** Referrals are recorded once per case with a unique
constraint. Abuse: false reporting of child-safety content is itself reviewed. Recovery: restricted-queue
availability is a monitored critical path with an on-call owner.

**14. Dependencies and providers.** SAF-001, SAF-002, SAF-003, CMP-001, CMP-004, CMP-008, ADM-001, AI-005.
**Content dependency:** the prohibited-content taxonomy, the age policy and the referral obligations are legal
determinations and external commitments (OD-30).

**15. Disposition.** CORE (mechanism). **The child-safety path must exist before launch**; it may not be
deferred with the general moderation build-out.

**16. Acceptance criteria.** AC-CMP003a: child-safety cases are routed to a restricted role only.
AC-CMP003b: access to that queue is audited per view. AC-CMP003c: such content never appears in a general
report, export or analytics payload. AC-CMP003d: referrals are recorded with an authority and reference.
AC-CMP003e: a minor cannot be processed by AI features. AC-CMP003f: an age restriction cannot be cleared by the
client.

**17. Test evidence.** Unit: routing by category, access restriction. Security: restricted-content leakage into
general surfaces. Status: **NOT RUN**.

---

## CMP-004 — Seller verification, prohibited-product taxonomy, terms, takedowns

**Disposition:** CORE (mechanism) · **Content owner:** Security + Ops · **Approval:** none claimed

**1. Problem and value.** Value: a buyer can trust that a verified seller was actually checked, and restricted
goods cannot be listed by accident or on purpose.

**2. Personas and permissions.** Verifier role (approve/reject with a checklist), seller (submit), moderator
(listing takedown), Security (taxonomy owner).

**3. Entry points and placement.** Seller onboarding (MKT-004); listing creation (CRT-001/MKT-015) checks
against the taxonomy; admin verification queue (ADM-002); takedown flow.

**4. Primary journey.** Seller submits verification documents → a verifier reviews against a published checklist
→ approved or rejected with a reason → the badge appears with a definition of what it means → listings are
checked against the prohibited taxonomy at creation and at edit.

**5. Alternate and connected journeys.** A listing matches a restricted category → blocked at creation with the
specific rule and an appeal path; an already-published listing is later classified as restricted → takedown
with notice; verification expires → re-verification prompt with a grace period; a rejected seller appeals.

**6. Sections, controls and actions.** Verification checklist, document upload, decision with reason, badge with
tooltip explaining its scope, prohibited-category block message, takedown notice, appeal.

**7. States.** Verification: *unverified → submitted → in_review → verified | rejected | expired*.
Listing: *allowed | blocked_by_taxonomy | taken_down*.

**8. Client state vs server authority.** Verification state and taxonomy checks are server-side. The client
cannot render a verified badge from local data.

**9. API contracts (proposed).**
`POST /v1/seller/verification/submissions` → `{documents[], declarations[]}` → `201 {submission}`
`GET /v1/seller/verification` → `200 {state, checklist[], requirements[]}`
`POST /v1/listings/validate` → `{title, description, category, mediaIds[]}` → `200 {allowed, violations[]}`
`POST /v1/admin/listings/{id}/takedown` → `{ruleCode, note}` → `200 {listing, notice}`

**10. Data entities.** `SellerVerification` (sellerId, state, checklist[], verifierId, decidedAt, expiresAt),
`VerificationDocument` (submissionId, type, mediaRef, state), `ProhibitedRule` (code, category, description,
severity, version), `Takedown` (listingId, ruleCode, at, byStaffId, appealable).

**11. Auth, authorization, privacy, consent.** Verification documents are highly sensitive identity data:
encrypted, access-restricted, audited, retained only per policy and deleted on rejection where possible.
Verification status is public; documents never are. The badge's meaning is stated publicly so it is not
over-claimed.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications on verification outcome,
expiry and takedown (with an appeal path). Analytics: verification throughput and rejection reasons. Audit:
every document access, every decision.

**13. Idempotency, concurrency, abuse, recovery.** Submission is idempotent per (seller, window). Decisions are
state-guarded. Abuse: forged documents, verification farming, taxonomy evasion through misspelling or
euphemism — the taxonomy check runs on normalised text and on media where feasible.

**14. Dependencies and providers.** MKT-004, MKT-015, ADM-002, SAF-002, CMP-003, CMP-001, CMP-002, CRT-004.
**Content dependency:** the prohibited-product taxonomy and verification criteria are policy decisions
(P1-001 OD: verification criteria owner = Project Lead).

**15. Disposition.** CORE (mechanism). **The taxonomy must have a first version before listings open**, even if
it is small — an empty taxonomy means no protection at all.

**16. Acceptance criteria.** AC-CMP004a: a listing matching a prohibited rule is blocked at creation with the
specific rule. AC-CMP004b: verification documents are unreachable without the verifier capability and every
access is audited. AC-CMP004c: the badge states what it does and does not mean. AC-CMP004d: a takedown notifies
the seller with an appeal path. AC-CMP004e: an expired verification stops rendering the badge. AC-CMP004f:
taxonomy evasion via normalisation is covered by a test.

**17. Test evidence.** Unit: taxonomy matching including normalisation. Integration: verification → badge.
Security: document access without capability. Status: **NOT RUN**.

---

## CMP-005 — Payments/regulatory classification, provider approval, KYC/AML

**Disposition:** **GATED** · **Gate owner:** Project Owner + Security + legal counsel · **Approval:** none claimed

**1. Problem and value.** Value when the gate opens: the platform can legally hold or move money in the launch
market, with identity verification and monitoring appropriate to the licence it holds (or the provider it
works under).

**2. Personas and permissions.** Security/legal own the classification; the Project Owner approves; KYC
operations verify identities; engineering builds the flows.

**3. Entry points and placement.** Gates every WAL-002/003/005/006, PAY-001/002, MKT-007/008/012/013/016
capability. KYC surfaces appear only when enabled.

**4. Primary journey.** Legal classification is documented → a provider or licence route is chosen → KYC flows
are implemented to the provider's requirement → monitoring thresholds are configured → the capability is
enabled per market with a recorded approval.

**5. Alternate and connected journeys.** A user in an unsupported market sees a truthful restriction; KYC
fails → a clear reason and a resubmission path; a threshold is crossed → enhanced verification; a sanctions hit
→ account restricted per policy with a review path.

**6. Sections, controls and actions.** KYC submission and status, limits display by verification tier,
market availability notice, admin KYC review queue, monitoring configuration.

**7. States.** *unverified → pending → verified → rejected → expired*; capability: *disabled → enabled →
suspended* per market.

**8. Client state vs server authority.** Capability flags and verification state are server-owned and evaluated
per request. The client never decides that a user may transact.

**9. API contracts (proposed, gated).**
`GET /v1/capabilities` → `200 {payments{enabled, reason}, wallet{fund:false, withdraw:false}, market}`
`POST /v1/kyc/submissions` → `{documents[]}` → `201 {submission}` · `GET /v1/kyc/status` → `200 {state, tier,
limits}`

**10. Data entities.** `MarketCapability` (market, capability, enabled, approvedBy, approvedAt, evidenceRef),
`KycSubmission` (userId, tier, documents[], state, reviewedBy), `MonitoringRule` (threshold, action, version).

**11. Auth, authorization, privacy, consent.** Identity documents are the most sensitive data in the product:
encrypted, restricted, audited, retained per legal minimum, never in logs or analytics. Sanctions screening
results are not disclosed beyond the required notice.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications on verification outcome and
limit changes. Audit: every capability enable with the approval evidence reference. Analytics: KYC completion
funnel (aggregate only).

**13. Idempotency, concurrency, abuse, recovery.** Submissions are idempotent; capability flags are versioned
and change atomically per market. Abuse: identity fraud, synthetic identities, structuring to avoid thresholds.

**14. Dependencies and providers.** PAY-001, WAL-002/003/005, MKT-007, MKT-013, CMP-001, CMP-002, CMP-003,
SAF-003. **Content dependency:** the regulatory classification and the licence/provider route are legal
determinations. **No approval exists. This gate is closed.**

**15. Disposition.** GATED. **Nothing in this ID may be described as approved, licensed or compliant.**

**16. Acceptance criteria (when enabled).** AC-CMP005a: a capability cannot be enabled without a recorded
approver and evidence reference. AC-CMP005b: capability flags are evaluated server-side per request.
AC-CMP005c: identity documents never appear in logs, analytics or exports. AC-CMP005d: an unsupported market
shows a truthful restriction. AC-CMP005e: limits are enforced by tier server-side.

**17. Test evidence.** Unit: capability gating, tier limits. Security: document leakage, capability bypass.
Status: **NOT RUN**, gate closed, **no regulatory approval claimed or implied**.

---

## CMP-006 — AI provider terms, data-use consent, model registry, safety evaluation

**Disposition:** CORE (mechanism) · **Content owner:** Security · **Approval:** none claimed

**1. Problem and value.** Value: AI features are only permissible if the provider's terms, the data sent, the
consent obtained and the model in use are all recorded and reviewable.

**2. Personas and permissions.** Security approves providers; engineering implements; users consent; the
DPO-equivalent handles data questions.

**3. Entry points and placement.** The provider register (AI-005), the consent surface before first AI use, the
admin model registry.

**4. Primary journey.** A provider is evaluated → its terms, data categories, region and retention are recorded
→ it is approved with an approver and date → it is enabled for a specific purpose → the model version is
recorded per request → safety evaluation results are attached to the version.

**5. Alternate and connected journeys.** Provider terms change → the approval is invalidated and AI is disabled
until re-approved; a model version changes → a safety evaluation is required before it serves traffic; a user
withdraws consent → AI features are unavailable to them with a clear explanation.

**6. Sections, controls and actions.** Provider register, model registry with version and evaluation status,
consent surface, disable switch, evaluation records.

**7. States.** Provider: *evaluating → approved → suspended → retired*. Model: *registered → evaluated →
serving | withdrawn*.

**8. Client state vs server authority.** Provider enablement is a server-side flag with an approval record. The
client cannot enable an AI surface. **If no approved provider exists, every AI surface is off.**

**9. API contracts (proposed).**
`GET /v1/admin/ai/providers` · `POST /v1/admin/ai/providers/{id}/approve` → `{termsRef, dataCategories[],
region, retention, approver}` → `200 {provider}` · `POST /v1/admin/ai/models/{id}/evaluate` →
`{results[]}` → `200 {model}`

**10. Data entities.** `AiProvider` (AI-005), `AiModel` (id, providerId, version, purpose, evaluationState,
servingFrom), `AiEvaluation` (modelId, suite, results, at), `AiConsent` (userId, granted, purpose, version, at).

**11. Auth, authorization, privacy, consent.** A provider cannot be enabled without recorded terms and an
approver — enforced by a constraint, not a checklist. Data categories sent are enumerated and matched against
the consent given. No training on user content without separate explicit consent. No AI processing of minors'
data.

**12. Notifications, deep links, analytics, audit, moderation.** Notification to affected users on a material
change in AI data handling. Audit: `ai.provider.approved`, `ai.provider.suspended`, `ai.model.serving`,
`ai.consent.changed`. Analytics: AI usage by purpose.

**13. Idempotency, concurrency, abuse, recovery.** Approval is versioned; a terms change requires a new
approval rather than an edit. Disabling a provider takes effect immediately and degrades AI surfaces to
"unavailable" rather than erroring. Abuse: provider key misuse is detected by usage anomaly alerts.

**14. Dependencies and providers.** AI-001, AI-002, AI-005, CMP-002, CMP-007, CMP-008, OBS-002.
**Content dependency:** provider selection and its data-processing terms (OD-22). **No provider is approved.**

**15. Disposition.** CORE (mechanism). It gates AI-001/AI-002 shipping.

**16. Acceptance criteria.** AC-CMP006a: an AI provider cannot be enabled without recorded terms and an
approver. AC-CMP006b: a terms change invalidates the approval and disables the surface. AC-CMP006c: data
categories sent are matched against consent. AC-CMP006d: a new model version requires an evaluation before
serving. AC-CMP006e: with no approved provider, all AI surfaces are off and the app still works.

**17. Test evidence.** Unit: approval constraint, version invalidation. Integration: provider disable → surface
degrades. Status: **NOT RUN**.

---

## CMP-007 — SDK/API inventory, privacy manifests, DPAs, sub-processors, SBOM

**Disposition:** CORE (mechanism) · **Content owner:** Security · **Approval:** none claimed

**1. Problem and value.** Value: the team knows every third party that receives data and every dependency in
the build — the precondition for any honest privacy statement or store submission.

**2. Personas and permissions.** Security maintains the inventory; engineering keeps dependencies current;
legal reviews DPAs.

**3. Entry points and placement.** Build pipeline (SBOM generation), an internal inventory register, the
privacy manifest required by the app stores.

**4. Primary journey.** A dependency or SDK is added → it is recorded with its data access and purpose → a DPA
or terms reference is attached → the privacy manifest is updated → the SBOM is generated per release.

**5. Alternate and connected journeys.** An unrecorded SDK is detected in a build → the build fails or flags
for review; a dependency gains a new permission → the manifest is updated; a sub-processor changes → the
register and the user-facing disclosure are updated; a dependency advisory appears → it is triaged (the
security scan in the delivery pipeline).

**6. Sections, controls and actions.** SDK inventory (name, purpose, data categories, version, DPA status),
sub-processor list, privacy manifest, SBOM per release, dependency advisory triage.

**7. States.** SDK: *recorded → approved → retired*; DPA: *none → requested → signed → expired*.

**8. Client state vs server authority.** Not client-facing. The build pipeline is the enforcement point: an SDK
absent from the inventory is a build-time finding.

**9. API contracts (proposed).** Internal tooling; `GET /v1/admin/third-parties` →
`200 {sdk[], subProcessors[], dpaStatus}`.

**10. Data entities.** `ThirdPartySdk` (name, purpose, dataCategories[], version, dpaRef, approvedBy),
`SubProcessor` (name, purpose, region, dpaRef, lastReviewedAt), `SbomArtifact` (releaseId, components[],
generatedAt), `DependencyAdvisory` (package, version, severity, disposition).

**11. Auth, authorization, privacy, consent.** The user-facing disclosure (CMP-001 policy, AI disclosure) must
be derived from this register, not written independently — a mismatch between the register and the policy is a
defect. DPAs are stored and their dates tracked.

**12. Notifications, deep links, analytics, audit, moderation.** Notification to Security on a new unrecorded
SDK in a build and on a high-severity advisory. Audit: `thirdparty.added`, `dpa.signed`.

**13. Idempotency, concurrency, abuse, recovery.** SBOM generation is per release and reproducible. Advisory
triage is recorded so a repeat scan does not re-litigate a decision.

**14. Dependencies and providers.** The build pipeline, CMP-001, CMP-002, CMP-006, CMP-008, OBS-002.

**15. Disposition.** CORE (mechanism). **The privacy manifest and the sub-processor list are store-submission
prerequisites**; neither is claimed to exist yet.

**16. Acceptance criteria.** AC-CMP007a: an SDK present in a build but absent from the inventory is flagged.
AC-CMP007b: every sub-processor has a DPA reference and a review date. AC-CMP007c: the user-facing disclosure
is derived from the register. AC-CMP007d: an SBOM is produced per release. AC-CMP007e: advisories are triaged
with a recorded disposition.

**17. Test evidence.** Pipeline check: SBOM generation, unrecorded-SDK detection. Review: register completeness.
Status: **NOT RUN**.

---

## CMP-008 — Incident response, breach notification, regulator requests

**Disposition:** CORE (mechanism) · **Content owner:** Security · **Approval:** none claimed

**1. Problem and value.** Value: when something goes wrong, there is a defined sequence with owners and
timeboxes rather than improvisation — and a breach notification obligation is met on time.

**2. Personas and permissions.** Incident commander (rotating, named), security lead, legal, communications,
the Project Owner for external statements.

**3. Entry points and placement.** An internal incident register (ADM-003), an on-call alert path (OBS-002),
and a regulator-request intake.

**4. Primary journey.** An alert or report opens an incident → severity is assigned → an incident commander is
named → containment, investigation, eradication, recovery → a post-incident record with actions and owners →
notification obligations assessed with legal.

**5. Alternate and connected journeys.** A suspected data breach → legal assesses notification duty against
timeboxes; a regulator request arrives → it is logged, verified and answered only by the named role; a
third-party breach → the sub-processor register (CMP-007) identifies affected data; a false alarm → the
incident is closed with a record, not deleted.

**6. Sections, controls and actions.** Incident register with severity and timeline, notification decision
record, external communication approval, action-item tracking, regulator-request log.

**7. States.** *reported → triaged → contained → resolved → closed*; notification: *assessed → required →
sent* | *not_required_with_reason*.

**8. Client state vs server authority.** Internal only. No client surface; a user-facing notice, if required,
goes through ADM-003 announcements.

**9. API contracts (proposed).** ADM-003 incident endpoints; regulator requests logged internally.

**10. Data entities.** `Incident` (id, severity, state, commanderId, timeline[], affectedData[], notification
Assessment), `NotificationDecision` (incidentId, decision, reason, legalReviewer, at),
`RegulatorRequest` (id, authority, receivedAt, respondedAt, byStaffId).

**11. Auth, authorization, privacy, consent.** Incident records contain sensitive detail and are
access-restricted. Notification decisions require legal review recorded by name. Regulator responses are made
only by the named role with a record.

**12. Notifications, deep links, analytics, audit, moderation.** Alerts route to on-call and security
separately. Audit: every incident state change and every external communication.

**13. Idempotency, concurrency, abuse, recovery.** Incident transitions are recorded with actors and are
state-guarded. Abuse: a false regulator request is verified before response. Recovery: the runbook for each
severity is written and rehearsed.

**14. Dependencies and providers.** OBS-002, ADM-003, CMP-002, CMP-007, SAF-003, CMP-003 (child-safety
referral), CMP-010. **Content dependency:** the notification timeboxes and the regulator list are legal
determinations (OD-31).

**15. Disposition.** CORE (mechanism). **The breach-notification timebox is a legal question, not an
engineering one** — engineering builds the clock, legal sets it.

**16. Acceptance criteria.** AC-CMP008a: every incident has a named commander and a recorded timeline.
AC-CMP008b: a notification decision requires a named legal reviewer. AC-CMP008c: regulator requests are logged
and answered only by the named role. AC-CMP008d: a closed incident is retained, never deleted.
AC-CMP008e: every severity has a written runbook.

**17. Test evidence.** Process rehearsal: tabletop exercise record. Unit: state guards. Status: **NOT RUN**
(tabletop not yet held).

---

## CMP-009 — Accessibility targets, audits and assistive-technology regression

**Disposition:** CORE · **Release-gating** for the critical paths

**1. Problem and value.** Value: a user who uses a screen reader, large text or a switch device can complete
registration, browse, message and (when enabled) check out. Accessibility is a product-quality baseline, not a
feature, and in a marketplace it is also a legal exposure.

**2. Personas and permissions.** All users; design owns the standard, engineering implements, QA runs
regression.

**3. Entry points and placement.** Every screen; concentrated on the critical paths (onboarding, auth, Home,
Discover, product detail, messages, settings, error and payment states).

**4. Primary journey.** A screen is built against the accessibility contract → it is checked with a screen
reader and at large text sizes → issues are fixed → a regression suite covers the critical paths.

**5. Alternate and connected journeys.** Dynamic type at maximum → layout reflows without truncating a price or
a button label; reduced motion → animations removed, not merely shortened; a custom control → it has a role,
label, state and focus order; a colour-only state indicator → a non-colour indicator is added; RTL readiness
where start/end is used (GLO-001).

**6. Sections, controls and actions.** Not a screen: the accessibility contract in P1-004, the audit record,
and the regression suite.

**7. States.** Every interactive control must define: default, focused, pressed, selected, disabled, loading
and error, each with a non-colour indicator where the state matters.

**8. Client state vs server authority.** Client-side concern. Server error messages must be **translatable and
announceable** — a raw machine code is not acceptable as the only user-facing message (REL-001).

**9. API contracts (proposed).** Error responses carry a stable code **and** a user-safe message key so the
client can announce a localised message.

**10. Data entities.** `AccessibilityFinding` (screen, issue, severity, status, owner), `AuditRecord`
(audit version, screens[], findings[]).

**11. Auth, authorization, privacy, consent.** Accessibility settings follow the OS where possible and are not
a substitute for correct defaults. Screen-reader labels must not read out sensitive data on a lock screen.

**12. Notifications, deep links, analytics, audit, moderation.** Notifications must be announced sensibly.
Analytics: assistive-technology usage is **not** tracked per user (it is sensitive); only aggregate crash and
error signals.

**13. Idempotency, concurrency, abuse, recovery.** Regression suite runs per release on the critical paths.
Recovery: an accessibility regression is a release blocker for the affected critical path.

**14. Dependencies and providers.** P1-004 design system, GLO-001, REL-001, every screen. **Target standard**
(WCAG 2.2 AA or the platform equivalent) is a stated commitment to be confirmed by the Project Owner (OD-32).

**15. Disposition.** CORE; **critical paths are release-gating**.

**16. Acceptance criteria.** AC-CMP009a: every critical path is completable with a screen reader.
AC-CMP009b: maximum text size does not truncate a price, total or primary action label. AC-CMP009c: every
interactive control has a role, label and state. AC-CMP009d: state is never conveyed by colour alone.
AC-CMP009e: reduced-motion is honoured. AC-CMP009f: error messages are localised and announceable.
AC-CMP009g: the regression suite covers the critical paths and fails the release on regression.

**17. Test evidence.** Manual screen-reader runs on critical paths; automated checks in CI; large-text visual
checks. Status: **NOT RUN**.

---

## CMP-010 — Copyright complaints, counter-notices, licences, asset provenance

**Disposition:** CORE (mechanism) · **Content owner:** Security + Ops · **Approval:** none claimed

**1. Problem and value.** Value: a rights-holder can file a complaint, a creator can counter it, and the
platform can show where a piece of media came from. Without this, a user-generated marketplace accumulates
infringing content with no process.

**2. Personas and permissions.** Rights-holder (complainant), uploader (respondent), a designated agent role,
moderators for takedown execution, legal for policy.

**3. Entry points and placement.** A public complaint intake, an in-app notice to the uploader, an admin case
queue, and provenance metadata on every uploaded asset.

**4. Primary journey.** A complaint is filed with the required elements → it is validated for completeness → the
content is reviewed → a takedown is executed with a notice to the uploader including the counter-notice path →
a counter-notice is reviewed → content may be restored.

**5. Alternate and connected journeys.** An incomplete complaint → returned with the specific missing element;
a repeat infringer → escalation policy applies; a counter-notice with consent to jurisdiction → restoration
after the defined period; a licence exists (seller-provided) → the case is resolved with the licence on record;
AI-generated media → provenance recorded (AI-003, R2).

**6. Sections, controls and actions.** Complaint form with required fields, case view, takedown with notice,
counter-notice form, restoration, repeat-infringer register, licence records.

**7. States.** Complaint: *received → incomplete → validated → actioned → countered → restored | upheld*.

**8. Client state vs server authority.** Server-owned case lifecycle. Takedown is executed by the moderation
system (SAF-002), not by a manual database change.

**9. API contracts (proposed).**
`POST /v1/copyright/complaints` → `{workDescription, infringingUrl, goodFaithStatement, contact, signature}` →
`201 {complaintId, state}` | `400 missing_elements[]`
`POST /v1/copyright/complaints/{id}/counter` → `{statement, consentToJurisdiction, contact}` →
`201 {counterNotice}`

**10. Data entities.** `CopyrightComplaint` (id, complainantContact, workDescription, targetRef, elements[],
state, at), `CounterNotice` (complaintId, statement, consentToJurisdiction, at), `Takedown` (CMP-004),
`AssetProvenance` (mediaId, uploaderId, source, licenceRef?, at), `RepeatInfringer` (userId, strikes[]).

**11. Auth, authorization, privacy, consent.** Complainant contact data is personal data, retained per policy
and **not disclosed to the uploader** beyond what the process requires. Counter-notice details may be shared
with the complainant as the process requires — stated explicitly to the user at submission.

**12. Notifications, deep links, analytics, audit, moderation.** The uploader is notified of a takedown with the
counter-notice path. Analytics: complaint volume, restoration rate. Audit: every takedown and restoration.

**13. Idempotency, concurrency, abuse, recovery.** Complaints are idempotent per (target, complainant, window).
Abuse: malicious complaints to suppress a competitor are a named threat — repeat bad-faith complainants are
tracked. Recovery: a restoration is reversible if the counter-notice is withdrawn.

**14. Dependencies and providers.** SAF-002, CMP-004, CRT-004, MKT-010, AI-003 (R2 provenance), CMP-001,
CMP-008. **Content dependency:** the designated agent, the notice-and-takedown procedure and the repeat-
infringer policy are legal determinations (OD-33).

**15. Disposition.** CORE (mechanism).

**16. Acceptance criteria.** AC-CMP010a: an incomplete complaint is returned with the specific missing element.
AC-CMP010b: a takedown notifies the uploader with a counter-notice path. AC-CMP010c: complainant contact data
is not disclosed beyond the process requirement. AC-CMP010d: every asset has provenance metadata.
AC-CMP010e: repeat infringers are tracked against a stated policy. AC-CMP010f: a restoration follows the
defined period and is auditable.

**17. Test evidence.** Unit: complaint validation, state guards. Integration: complaint → takedown → notice →
counter → restore. Status: **NOT RUN**.
