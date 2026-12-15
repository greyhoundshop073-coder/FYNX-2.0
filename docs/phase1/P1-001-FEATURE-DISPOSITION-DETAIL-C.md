# FYNX 2.0 — P1-001 Feature Disposition Detail (C)

> **SUPERSEDED — HISTORICAL SNAPSHOT ONLY.** This earlier P1-001 disposition detail was superseded by the canonical Feature Register and the complete P1-002 feature behaviour specifications (P1-002-A through P1-002-G). Do not use the feature labels or ID mappings in this file for implementation, route ownership, test ownership or release disposition. Use `docs/FYNX_FEATURE_REGISTER.md` for feature identity, `docs/phase1/P1-001-RELEASE-SCOPE-MATRIX.md` for approved disposition, and P1-002-A..G for canonical behaviour. Retained for historical traceability only.


**Task:** FYNX-P1-001 · **Phase:** 1 · **Status:** DONE
**Scope of this file:** Notifications (3), Search (3), Safety (3), Admin (3), Business (2),
Globalization (2), Reliability (1), Observability (2), Compliance (10) = **29 Feature Register IDs**
**Companions:** `-DETAIL-A.md` (21), `-DETAIL-B.md` (29). Together the three files cover all 81 IDs.

---

## Domain: Notifications

### NTF-001 — Platform notifications, preferences, device routing
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Tell a user about something that happened without them having to poll the app, and let them control the noise.
- **Personas:** P-01 (primary), all consumer personas.
- **Dependencies:** NTF-002, NTF-003, ID-003 (device registration), REL-001.
- **Rationale:** Notifications are the connective tissue of a five-tab product — they are how a user learns about a message, a reply or a product question without being on that tab. They are CORE, but **notification correctness is a trust surface**: a wrong or duplicate notification is more damaging than none.
- **Acceptance implications:** Device token registration and de-duplication; per-category preferences honoured server-side (not just hidden in UI); routing to the exact target or an honest fallback when the target is gone; notification content never leaks private data on a lock screen (privacy default = minimal preview).
- **Approval:** None.
- **Old repo:** **ADAPT**.

### NTF-002 — In-app notification centre, unread state, quiet controls, push delivery, deep-link routing
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** One place to catch up, with unread state that is actually accurate and links that land where they promise.
- **Personas:** P-01, P-04 (shop activity).
- **Dependencies:** NTF-001, NTF-003, route registry (P1-003), REL-001.
- **Rationale:** Deep-link routing is where notification systems fail: the notification points at a deleted post, a private profile, or a product that is no longer available. The route contract in P1-003 must define fallbacks for every notification target.
- **Acceptance implications:** Unread count reconciles across devices; read state is server-authoritative; quiet hours respected; tapping a notification whose target is deleted/private/unauthorized lands on a defined state, never a blank screen or a crash; notification centre itself works offline (cached) and reconciles on reconnect.
- **Approval:** None.
- **Old repo:** **ADAPT**.

### NTF-003 — Notification types with deduplication (social, chat, marketplace/order, wallet/security, AI task)
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** The right notification for the right event, sent once.
- **Personas:** P-01, P-03, P-04, P-10 (security alerts).
- **Dependencies:** NTF-001, NTF-002, SAF-003 (security alerts), MKT-006, MSG-001, WAL-001.
- **Rationale:** Deduplication is the difference between a useful notification system and one users disable. **Security and wallet-category notifications are mandatory even in R1** even though money does not move — login from a new device, password change, and account recovery are real security events that a user must be told about.
- **Acceptance implications:** Every type has a defined trigger, payload and route; dedup key per event so retries do not double-send; security notifications are **not** user-disableable; wallet-category types exist and are wired to security events rather than to nonexistent transactions; AI task notifications respect usage limits.
- **Approval:** Whether security notifications can be muted at all (recommendation: no) — OD-20.
- **Old repo:** **INVESTIGATE**.

---

## Domain: Search

### SRCH-001 — Universal search across permitted entities
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** One search box that finds people, posts, products and shops without the user guessing which silo to search in.
- **Personas:** P-01, P-03, P-04.
- **Dependencies:** SRCH-002, SRCH-003, MKT-010, SOC-001, BIZ-001.
- **Rationale:** Universal search is the primary bridge between social and commercial intent, which is exactly the "Connect. Discover. Trade." promise. It must be **permission-aware**: search must never surface content the user could not open.
- **Acceptance implications:** Results grouped by entity type; each result resolvable to a canonical route; private/protected content excluded server-side; search over gated commerce returns products (catalogue is public in R1) but never implies purchasability.
- **Approval:** Ranking policy (OD-07).
- **Old repo:** **INVESTIGATE**.

### SRCH-002 — Global search for people, posts, groups, products, shops, categories with permission-aware results
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Broad coverage with correct visibility rules.
- **Personas:** P-01, P-03, P-04, P-07 (moderation search).
- **Dependencies:** SRCH-001, SOC-005 (groups — LATER), SAF-001 (blocking).
- **Rationale:** Permission-awareness is a security requirement, not a filter nicety. Blocked users, private accounts and removed content must be absent from results, not merely hidden in the UI.
- **Acceptance implications:** Block/mute state affects results; group search degrades gracefully to "no groups yet" while groups are LATER rather than erroring; moderation search is a separate privileged path, not the consumer endpoint.
- **Approval:** None.
- **Old repo:** **INVESTIGATE**.

### SRCH-003 — Suggestions, recent searches, filters, ranking, typo handling, empty/error states
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** Search that forgives imperfect typing and helps the user converge.
- **Personas:** P-01, P-03.
- **Dependencies:** SRCH-001, SRCH-002.
- **Rationale:** Typo tolerance matters disproportionately in a market where users search across languages and transliterations (Hausa, Igbo, Yoruba, English, Pidgin). Recent searches are also **private data** stored on device and must be clearable.
- **Acceptance implications:** Recent searches stored locally with a clear action; suggestions debounced and cancellable; empty result state offers a next step rather than a dead end; error state offers retry; ranking inputs documented for privacy review (no covert use of private message content).
- **Approval:** Whether private message content may inform ranking — recommendation: **never** (OD-21).
- **Old repo:** **INVESTIGATE**.

---

## Domain: Safety

### SAF-001 — Report, block, appeal, moderation
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Every user has an immediate way to stop unwanted contact and flag harmful content.
- **Personas:** P-01, P-03, P-04; acted on by P-07.
- **Dependencies:** SAF-002, SAF-003, ADM-001, MSG-001, SOC-001.
- **Rationale:** Non-negotiable for a social product. **Blocking must be instant and bidirectional** — a blocked user cannot message, view, or interact, and cannot work around it by finding the thread.
- **Acceptance implications:** Block applies to messaging, search, feed and profile visibility; report captures context (message, post, listing, profile) with evidence; appeal path exists and has states; moderation decisions notify the affected user with a reason category.
- **Approval:** None.
- **Old repo:** **ADAPT**.

### SAF-002 — Complaints/cases, evidence, moderation queues, policy enforcement, appeals, escalation
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** Reported problems actually get handled, consistently and traceably.
- **Personas:** P-07, P-08, P-10; affected users P-01/P-03/P-04.
- **Dependencies:** SAF-001, ADM-002, CMP-003, CRT-004 (evidence media).
- **Rationale:** A report button with no queue is worse than none — it teaches users their reports are ignored. Queue design, SLA targets and appeal integrity are the substance of trust and safety.
- **Acceptance implications:** Case lifecycle with explicit states; evidence stored with retention rules; queue prioritisation documented; every enforcement action audited; appeals reviewed by a different actor than the original decision (separation of duties, rule A5); escalation path for urgent categories.
- **Approval:** SLA targets and enforcement thresholds (OD-22).
- **Old repo:** **INVESTIGATE**.

### SAF-003 — Spam/abuse detection, rate limits, device/session risk, suspicious activity alerts, account protection
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Stop bulk abuse before it reaches users, and tell a user when their account looks compromised.
- **Personas:** P-11 (detection), P-01 (alerts), P-07.
- **Dependencies:** ID-003 (sessions/devices), NTF-003, REL-001, OBS-002.
- **Rationale:** Rate limiting is also a **reliability** control — it is what keeps a single abusive client from degrading the service for everyone. Session/device risk detection is what makes security notifications meaningful.
- **Acceptance implications:** Per-action rate limits defined and enforced server-side with documented responses (429 with retry-after); new-device and new-location sign-in generate a security notification; suspicious activity can force step-up verification; limits documented so clients can behave predictably rather than hammering.
- **Approval:** None.
- **Old repo:** **INVESTIGATE**.

---

## Domain: Admin

### ADM-001 — Admin console, roles, audit trail
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Staff can do their job with least privilege, and every privileged action is recorded.
- **Personas:** P-09, P-07, P-08, P-10.
- **Dependencies:** Persona/role model (this P1-001), ID-001, OBS-001.
- **Rationale:** The audit trail is the backbone of internal accountability. It must be **append-only** and must not be editable by the actors it records.
- **Acceptance implications:** Role grants and revocations audited; every privileged read of sensitive user data logged with reason; privileged sessions separated from consumer sessions with step-up auth; audit records immutable and retained per CMP-002.
- **Approval:** None.
- **Old repo:** **INVESTIGATE**.

### ADM-002 — Admin dashboard, user/profile controls, seller verification, listing moderation, order/dispute support
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** Operational control over accounts, sellers and listings without ad-hoc database edits.
- **Personas:** P-07, P-08, P-09.
- **Dependencies:** ADM-001, MKT-004, SAF-002, MKT-008 (dispute support design).
- **Rationale:** Seller verification (MKT-004) is only real if there is a queue and a decision record behind it. Order/dispute support is CORE in its **case-handling** form even while refunds are gated.
- **Acceptance implications:** Verification queue with approve/reject/needs-info and mandatory reason; listing moderation actions reversible; user controls (suspend, restore) require reason and are audited; dispute support can record a case and communicate, but cannot move money while gated.
- **Approval:** Verification criteria (OD-04).
- **Old repo:** **INVESTIGATE**.

### ADM-003 — Announcements, reports, support tooling, role-based access, staff audit logs, sensitive-action approval
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Communication with users, reporting for decisions, and a second pair of eyes on dangerous actions.
- **Personas:** P-08, P-09, P-10.
- **Dependencies:** ADM-001, ADM-002, CMP-008.
- **Rationale:** Sensitive-action approval (rule A5) is what prevents a single compromised staff account from doing serious damage.
- **Acceptance implications:** Announcements target by segment without exposing personal data; reports are generated from authoritative data; sensitive actions require dual approval and are recorded as a pair of audit entries; staff access is least-privilege by default.
- **Approval:** None.
- **Old repo:** **INVESTIGATE**.

### ADM-004 — Private Project Owner console (platform dashboard, oversight, financial reporting, moderation, announcements, AI/platform controls, analytics)
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Gives the Project Owner a single private surface to see platform health and act on users, sellers, marketplace, orders, moderation, announcements, AI/platform controls and analytics, without holding a shared staff account.
- **Personas:** P-09, P-10 (owner-level access; see `P1-001-PERSONA-AND-ROLE-MATRIX.md`).
- **Dependencies:** ADM-001 (roles/audit), ADM-002, ADM-003, OBS-002 (analytics source), SAF-002 (moderation queues).
- **Rationale:** DEC-039 established a separate private Owner console distinct from staff admin. Without it the Owner either shares staff credentials — defeating accountability — or cannot exercise oversight of the platform they are accountable for.
- **Acceptance implications:** The console is not reachable by staff roles; every panel is read from authoritative data, not client-side aggregation; financial reporting shows nothing while payments are gated (LQ-05) and must display the gated state rather than a zero balance that implies live money; analytics never expose personal data beyond the aggregation policy in `P1-006-A`.
- **Approval:** None for the console itself (DEC-039). Any panel that would display live financial figures depends on the LQ-05 gate.
- **Old repo:** **ADAPT**.

### ADM-005 — Owner-level authority, delegated staff RBAC, step-up confirmation, privileged-action approval and immutable audit/access history
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** Makes owner-level authority explicit, delegable and auditable, so privileged actions cannot be taken anonymously or by a single compromised account.
- **Personas:** P-09, P-10 (owner and delegated staff; see persona matrix).
- **Dependencies:** ADM-001, ADM-003, ID-003 (sessions/step-up), CMP-008 (audit retention).
- **Rationale:** ADM-004 grants the most powerful access in the system. Privilege without step-up confirmation and immutable history is the highest-severity insider risk in the threat model (T-04 privilege escalation).
- **Acceptance implications:** Owner authority is a distinct grant, not a superset flag on staff roles; step-up confirmation is required for privileged actions; every grant, delegation and privileged action writes an append-only audit row; access history is immutable to all roles including the owner; delegated staff cannot escalate their own role.
- **Approval:** None (DEC-039).
- **Old repo:** **ADAPT**.

---

## Domain: Business

### BIZ-001 — Business profiles, shop identity, staff roles/permissions, shop settings, contact channels
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** A business presents itself credibly and delegates work safely.
- **Personas:** P-06, P-04, P-05.
- **Dependencies:** ID-002, MKT-004, persona/role model.
- **Rationale:** Staff permissions must implement the hard rule that financial and ownership actions are never delegable (rule A2). Shop identity must be distinguishable from personal identity at every attribution point.
- **Acceptance implications:** Business profile is a first-class entity linked to, not merged with, the personal account; staff scopes enumerable and revocable; shop settings include contact channels; switching identity is explicit and visible.
- **Approval:** OD-17, OD-18.
- **Old repo:** **INVESTIGATE**.

### BIZ-002 — Seller onboarding, Seller Centre, product/inventory/order operations, seller support
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** The seller's operational workspace: get set up, list, manage stock, handle orders.
- **Personas:** P-04, P-05, P-06; supported by P-08.
- **Dependencies:** MKT-004, MKT-009, MKT-014, MKT-015, BIZ-001.
- **Rationale:** **Seller Centre remains inside Marketplace, not a bottom tab** — a settled decision preserved here. Onboarding must be resumable because sellers start on poor connections and often on a phone.
- **Acceptance implications:** Onboarding resumable with progress preserved; Seller Centre reachable from Marketplace and from a business profile, but never from the tab bar; inventory and order views use the same canonical data as the buyer-facing product; seller support path exists.
- **Approval:** None.
- **Old repo:** **ADAPT**.

---

## Domain: Globalization

### GLO-001 — Locale, language, currency, timezone
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** The app behaves correctly for a Nigerian user: right language, right money format, right time.
- **Personas:** All.
- **Dependencies:** None inbound; outbound to every domain. GLO-002 extends it.
- **Rationale:** Retrofitting locale is expensive. Currency and timezone handling must be decided now — recorded in `P1-001-MARKET-AND-CURRENCY-DECISION.md`. **Formatting must never round money silently**, and timezone correctness affects order timestamps, notifications and evidence records.
- **Acceptance implications:** Currency stored as minor units with an explicit currency code, never as a float; display formatting locale-aware; timezone stored as UTC and rendered per user locale; language selection persists and does not corrupt layout.
- **Approval:** Launch market and currency — OD-01, OD-02.
- **Old repo:** **INVESTIGATE**.

### GLO-002 — Multiple languages, locale formats, currency display, time zones, country/region, RTL readiness
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** Hausa, Igbo, Yoruba and English support without a redesign later.
- **Personas:** All.
- **Dependencies:** GLO-001, CMP-009 (accessibility), design system (P1-004).
- **Rationale:** The assignment requires Hausa, Igbo and Yoruba in the localization plan. **Honest scoping:** R1 must ship the *architecture* for these languages plus correct English (and Nigerian English/Pidgin tolerance), with translation coverage tracked per language rather than claimed complete. RTL readiness is architectural only — no RTL market is in scope.
- **Acceptance implications:** All user-facing strings externalised with stable keys; no string concatenation for grammar; text expansion tolerated (Yoruba and Igbo strings are often longer than English); font coverage verified for diacritics and sub-dots (ẹ, ọ, ṣ); language coverage reported per surface, not asserted globally.
- **Approval:** Which languages are *content-complete* at launch — OD-23.
- **Old repo:** **REJECT** — old app had no localization architecture.

---

## Domain: Reliability

### REL-001 — Weak-network behavior, offline/retry queues, upload resume, reconnect, graceful degradation
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** The app works on a slow, intermittent mobile network — the normal condition for the target market, not an edge case.
- **Personas:** All, especially P-01, P-03, P-04.
- **Dependencies:** None inbound; constrains MSG-001, CRT-001, CRT-004, MKT-015, NTF-001.
- **Rationale:** This is arguably the most under-specified CORE requirement and the one most likely to decide whether the product feels usable. Every mutating action needs a defined offline behaviour.
- **Acceptance implications:** Every write action classified as (a) must-succeed-now, (b) queued and retried, or (c) blocked with clear feedback; queued actions are idempotent so a retry cannot double-post or double-order; media uploads resumable with progress; reconnect reconciles queued state and does not duplicate; degradation is explicit ("you are offline") rather than silent failure.
- **Approval:** None.
- **Old repo:** **INVESTIGATE**.

---

## Domain: Observability

### OBS-001 — Logs, metrics, traces, crash and service health
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** When something breaks, the team can find out why without guessing.
- **Personas:** P-11, P-09; benefits all users.
- **Dependencies:** None inbound; required by every domain.
- **Rationale:** Observability is not optional polish — Phase 0 identified reliability failures as a core risk, and without traces those failures are undiagnosable. **Logs must never contain secrets or private message content.**
- **Acceptance implications:** Structured logs with correlation IDs; request traces across client→API→worker; health endpoints for readiness and liveness; PII redaction enforced at the logging layer, not by convention; metric definitions documented.
- **Approval:** Log retention period (OD-24).
- **Old repo:** **REJECT** — old app had no observability baseline.

### OBS-002 — Crash reporting, performance monitoring, logs/traces, alerting, service health, incident audit
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG
- **Purpose / user value:** Detect problems proactively and keep a record of incidents.
- **Personas:** P-11, P-09, P-10.
- **Dependencies:** OBS-001, CMP-008 (incident response).
- **Rationale:** Alerting without an incident record produces repeat outages. Crash reports from mobile clients are the only signal for device-specific failures.
- **Acceptance implications:** Crash reporting consented and documented (privacy: crash data may contain user context — must be scrubbed); alerts have owners and runbooks; incident records retained; performance budgets defined (app start, feed load, message send).
- **Approval:** Crash-report data handling in privacy policy — OD-25.
- **Old repo:** **REJECT**.

---

## Domain: Compliance

### CMP-001 — Policy register, jurisdiction/storefront applicability, owners, version monitoring, evidence
- **Disposition:** CORE · **Release:** R1 · **Owner:** P-10 + PL
- **Purpose / user value:** One register of every policy obligation, who owns it, and what evidence exists.
- **Personas:** P-10, P-09, PL.
- **Dependencies:** None inbound; referenced by CMP-002..010.
- **Rationale:** This is the document that prevents "we thought someone handled that". It is CORE in R1 as a **register**, not as a claim of compliance.
- **Acceptance implications:** Every policy has a jurisdiction, owner, version, review date and evidence link; the register distinguishes *identified obligation* from *verified compliance*; no entry may claim approval without written evidence.
- **Approval:** None to create the register.
- **Old repo:** **REJECT**.

### CMP-002 — Consent/policy versioning, data inventory, data-subject requests, deletion orchestration, retention
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + P-10
- **Purpose / user value:** Users can see, export and delete their data; consent is versioned and provable.
- **Personas:** P-01, P-10.
- **Dependencies:** CMP-001, ID-001, WAL-004 (statement export).
- **Rationale:** **Account deletion must exist in R1** — shipping a social product where users cannot leave is a defect, not a missing feature. Deletion must orchestrate across domains (posts, messages, media, listings) with a defined retention policy for legal/audit records.
- **Acceptance implications:** Policy version accepted per user with timestamp; consent changeable; deletion request has states and a completion confirmation; deletion handles dependent data explicitly (what is deleted, what is anonymised, what is retained and why); export produces a real file.
- **Approval:** Retention periods per data class — OD-26 (legal input required).
- **Old repo:** **REJECT**.

### CMP-003 — UGC moderation, report/block, appeals, child-safety escalation, prohibited-content controls
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** Harmful content is caught, and the most serious categories have a defined escalation.
- **Personas:** P-07, P-01; CMP-003 overlaps SAF-001/SAF-002 deliberately — this ID owns the **policy and taxonomy**, SAF owns the **mechanism**.
- **Dependencies:** SAF-001, SAF-002, CMP-001.
- **Rationale:** Child-safety escalation must exist before launch even though no market-specific legal position is asserted here. This document does not claim any regulator approval.
- **Acceptance implications:** Prohibited-content taxonomy defined; classification of report reasons; escalation path for urgent categories with a named on-call owner; appeals integrity per SAF-002.
- **Approval:** Escalation policy and jurisdictional reporting duties — legal input (OD-27).
- **Old repo:** **INVESTIGATE**.

### CMP-004 — Seller verification, prohibited/restricted product taxonomy, buyer/seller terms, complaints, takedowns
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + OPS
- **Purpose / user value:** What may be sold is defined, sellers are verified, and takedowns work.
- **Personas:** P-04, P-07, P-10.
- **Dependencies:** MKT-004, ADM-002, CMP-001.
- **Rationale:** A restricted-product taxonomy is required even in a catalogue-only R1 — listing a prohibited item is harmful whether or not checkout exists.
- **Acceptance implications:** Restricted categories enumerated with handling rules; verification evidence requirements documented; takedown is a recorded, appealable action; buyer/seller terms are versioned and accepted.
- **Approval:** Restricted product list for the launch market — legal input (OD-28).
- **Old repo:** **INVESTIGATE**.

### CMP-005 — Store billing classification, provider approval, KYC/AML partner controls, webhook audit, reconciliation
- **Disposition:** **GATED** · **Release:** R1-gated · **Owner:** P-10 + PL
- **Purpose / user value:** The compliance foundation that must exist *before* any money moves.
- **Personas:** P-10, P-09.
- **Dependencies:** PAY-001, PAY-002, MKT-016, WAL-002/003/005.
- **Rationale:** This is the gate itself, in document form. **No payment capability may be enabled until every element here has written evidence.** It is not "work in progress alongside checkout" — it precedes it.
- **Acceptance implications:** Billing classification for each store (Apple/Google) determined; provider approval documented; KYC/AML responsibilities assigned to a licensed partner; webhook audit designed; reconciliation procedure documented. All must be evidenced, not asserted.
- **Approval:** **Project Owner + legal + provider. No engineering decision can open this gate.**
- **Old repo:** **INVESTIGATE**.

### CMP-006 — AI provider terms, data-use consent, model registry, safety evaluation, user confirmation, audit
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + SEC
- **Purpose / user value:** AI is used in a governed way: known providers, known data flows, user consent, recorded model versions.
- **Personas:** P-10, P-09, all AI users.
- **Dependencies:** AI-001, AI-005, CMP-001, CMP-007.
- **Rationale:** AI ships in R1 (AI-001, AI-002, AI-005), so its governance is CORE by consequence. **No AI provider is approved by this document.** The registry records candidates and their terms status.
- **Acceptance implications:** Provider terms reviewed and recorded with version; data-use consent captured before first AI interaction; model registry records provider/model/version per request; safety evaluation performed for the shipped surface; user confirmation required before AI output is committed to a post or listing.
- **Approval:** Provider selection — OD-15. **Project Owner decision.**
- **Old repo:** **INVESTIGATE**.

### CMP-007 — SDK/API inventory, privacy manifests, data processing terms, sub-processors, SBOM, risk review
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + P-10
- **Purpose / user value:** Know every third party that touches user data, and be able to prove it.
- **Personas:** P-10, P-09.
- **Dependencies:** CMP-001, CMP-002.
- **Rationale:** Mobile SDKs are the most common source of unplanned data sharing. The inventory must exist before the first SDK is added, not after.
- **Acceptance implications:** Every SDK/API recorded with purpose, data shared, DPA status and privacy-manifest declaration; SBOM generated per release; sub-processor list maintained; risk review gate before adding a dependency that handles personal data.
- **Approval:** None to maintain the inventory.
- **Old repo:** **REJECT**.

### CMP-008 — Incident response, breach notification, support cases, regulator requests, release evidence
- **Disposition:** CORE · **Release:** R1 · **Owner:** P-10 + PL
- **Purpose / user value:** A defined response when something goes wrong, and evidence that releases were controlled.
- **Personas:** P-10, P-09, P-08.
- **Dependencies:** OBS-002, ADM-003.
- **Rationale:** Incident response is a written plan with owners and timelines. Notification duties are jurisdiction-specific and **not determined here** — this document does not assert NDPC or any regulator requirement.
- **Acceptance implications:** Incident severity levels; named roles; breach assessment procedure; regulator-request handling; release evidence retained per release.
- **Approval:** Notification timelines require legal input (OD-29).
- **Old repo:** **REJECT**.

### CMP-009 — WCAG/platform accessibility targets, audits, assistive-technology regression
- **Disposition:** CORE · **Release:** R1 · **Owner:** ENG + DES
- **Purpose / user value:** The app is usable by people with visual, motor and cognitive impairments.
- **Personas:** All, disproportionately P-01 in low-vision contexts.
- **Dependencies:** Design system (P1-004), GLO-002.
- **Rationale:** Accessibility retrofitted later is expensive and usually incomplete. Touch targets, contrast, font scaling and screen-reader labels are design-system decisions, so they must be locked in P1-004 — this ID supplies the conformance target.
- **Acceptance implications:** Target conformance level stated explicitly; contrast ratios verified against the pearl-white/mirror-glass palette (a genuine risk with subtle metallic surfaces); screen-reader labels on every actionable element; font scaling to 200% without clipping; reduced-motion honoured.
- **Approval:** Conformance target (recommendation: WCAG 2.2 AA for mobile) — OD-30.
- **Old repo:** **REJECT**.

### CMP-010 — Copyright complaints, counter-notices, media/music licences, asset provenance
- **Disposition:** CORE · **Release:** R1 · **Owner:** P-10 + OPS
- **Purpose / user value:** A route for rights-holders and a defence against unlicensed media.
- **Personas:** P-10, P-07; content owners external.
- **Dependencies:** CMP-003, SAF-002, CRT-004.
- **Rationale:** User-generated video with audio is the highest-risk surface. Provenance tracking for bundled/stock assets is cheap now and expensive later.
- **Acceptance implications:** Complaint intake and counter-notice process; licence register for any bundled media/music; provenance recorded for app assets; takedown is recorded and appealable.
- **Approval:** Legal review of notice process (OD-31).
- **Old repo:** **REJECT**.

---

## Consistency notes for this file

- 31 IDs covered: NTF-001..003, SRCH-001..003, SAF-001..003, ADM-001..005, BIZ-001..002, GLO-001..002, REL-001, OBS-001..002, CMP-001..010. Matches the register.
- GATED in this file: CMP-005 (1). No LATER and no EXCLUDED. Remaining 28 CORE.
- **Deliberate overlap pairs recorded so Phase 2 does not duplicate work:**
  SAF-001 (mechanism: block/report) vs CMP-003 (policy and taxonomy);
  SAF-002 (case handling) vs CMP-008 (incident/regulator procedure);
  CMP-002 (privacy operations) vs WAL-004 (statement export, a data-rights surface);
  ADM-001 (audit mechanism) vs CMP-007 (vendor inventory record).
- **No compliance entry in this file claims approval.** CMP-001 exists specifically to separate "obligation identified" from "compliance verified".
