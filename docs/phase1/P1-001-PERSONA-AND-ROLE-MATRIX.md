# FYNX 2.0 — P1-001 Persona and Role Matrix

**Task:** FYNX-P1-001 · **Phase:** 1 · **Status:** DONE
**Companions:** `P1-001-RELEASE-SCOPE-MATRIX.md`, `-FEATURE-DISPOSITION-DETAIL-A/B/C.md`

This document defines who uses FYNX, what each actor may do, and how identity and
permission interact. It is the reference for authorization in P1-002, route guards in
P1-003, screen ownership in P1-004, and the threat model in P1-006.

---

## 1. Two axes: persona and permission role

FYNX must not conflate **who a user is** (persona) with **what they are allowed to do**
(permission role). A single human account can hold several roles at once — for example
a personal member who also owns a shop and has been granted moderator rights.

- **Persona** — the product lens through which a user experiences FYNX. Chosen by the
  user, changes nothing about authorization.
- **Permission role** — a server-issued grant that authorizes specific actions on
  specific resources. Never chosen by the user; never trusted from the client.

**Rule A1:** Every authorization decision is made server-side against the authenticated
principal's granted roles plus the resource's ownership, never against a client-supplied
role, tab, or screen.

---

## 2. Consumer personas

### P-01 — Personal Member
- **Definition:** An individual using FYNX socially. The default persona for every account.
- **Goals:** Connect with people, follow interests, post and share, message privately, browse what is for sale, get help from AI.
- **Can:** Full social, messaging, discovery, AI assistant, browse marketplace, save, follow, report, manage own profile and privacy.
- **Cannot:** Publish listings without creating a seller identity; see another user's private data; perform any moderation or administrative action.
- **Release:** R1 · **Primary surfaces:** Home, Discover, Create, Messages, Me.
- **Feature coverage:** ID-001..004, SOC-001..007, CRT-001..004, MSG-001..006, NTF-001..003, SRCH-001..003, AI-001, AI-002, AI-005, SAF-001..003, GLO-001..002.

### P-02 — Creator
- **Definition:** A personal member who publishes content seriously — short video, longer posts, consistent series.
- **Distinction from P-01:** Not a separate account type and not a permission role. A creator is a personal member using creation features heavily. FYNX must **not** gate creation behind an application process in R1; that would contradict "Create" being a first-class tab.
- **Goals:** Reach an audience, understand what is working, keep a publishing rhythm.
- **Can:** Everything a personal member can, plus drafts, media-rich posts, and access to their own content performance.
- **Cannot (R1):** Monetization, paid subscriptions, creator funds — none of these exist in R1 and none should be implied in UI.
- **Release:** R1.

### P-03 — Buyer
- **Definition:** A personal member or business owner acting with purchase intent in Marketplace.
- **Goals:** Find a trustworthy product at a fair price and contact the seller confidently.
- **Can (R1):** Browse, search, filter, compare, save, view shops and seller trust signals, message a seller about a product, agree handover, leave a review.
- **Cannot (R1):** Complete a purchase, pay in-app, or see a verified-purchase badge. Checkout is gated.
- **Release:** R1 · **Gated extension:** full checkout at gate-open.
- **Note:** Buyer is a *context*, not a permission. Every account can browse.

### P-04 — Seller (shop owner)
- **Definition:** A member who has completed seller onboarding and owns at least one shop.
- **Goals:** List products accurately, manage stock, answer buyers, fulfil handovers, build reputation.
- **Can:** Create and manage listings, set variants and stock, manage orders and handover records, respond to product-context messages, view own shop analytics (basic), manage shop staff.
- **Cannot (R1):** Receive in-app payments, run paid promotions, or see platform-wide data.
- **Requires:** Completed seller onboarding (MKT-004); verification state affects what trust signals display.
- **Release:** R1 · **Gated:** payouts, promotions, protected-order lifecycle.
- **Seller Centre lives inside Marketplace** — never a bottom tab.

### P-05 — Seller Staff
- **Definition:** A person granted scoped access to a shop by its owner, without owning the shop.
- **Goals:** Do a specific operational job — answer messages, update stock, process handovers.
- **Can:** Only the scopes explicitly granted by the shop owner (e.g. `orders:read`, `stock:write`, `messages:reply`).
- **Cannot:** Change shop ownership, alter payout/bank details, delete the shop, grant staff permissions, or view financial settings — even if granted broad operational scopes.
- **Critical rule (A2):** Financial and ownership actions are **never** delegable to staff. A staff member can never change where money goes.
- **Release:** R1 (scoped) · **Dependencies:** BIZ-002.
- **Revocation:** Removing staff access takes effect immediately server-side; in-flight sessions must not retain cached authority.

### P-06 — Business Owner
- **Definition:** A member operating FYNX as a business identity, possibly with multiple shops and staff.
- **Goals:** Represent a real business credibly, delegate operations, keep the business identity separate from personal life.
- **Can:** Everything a seller can across owned shops, plus business profile management and staff management.
- **Distinction from P-04:** A seller owns a shop; a business owner owns the business identity that shops belong to. In R1 one business owner may own one or more shops; the model must not assume exactly one.
- **Role switching:** A business owner who is also a personal member switches between **personal identity** and **business identity**. Content published as a business is attributed to the business, not the individual, and the UI must always make the active identity visible before an action is taken.
- **Release:** R1 · **Dependencies:** BIZ-001, BIZ-002, ID-002.

---

## 3. Internal and privileged personas

These personas are **staff or system actors**, not customer account types. They must be
created only through a privileged provisioning path, never through public registration.

### P-07 — Moderator
- **Definition:** Trust-and-safety staff who review reported content, listings and users.
- **Can:** Review report queues, take content actions (hide, remove, restore), issue warnings, suspend accounts within policy, escalate.
- **Cannot:** Access private messages (except under a documented, logged legal/safety escalation), change payment or financial configuration, grant roles, or view unrelated users' personal data.
- **Constraints:** Every action is audited with actor, target, reason and timestamp. Moderators see the **minimum** data needed for the decision.
- **Release:** R1 · **Dependencies:** ADM-001, SAF-002.

### P-08 — Support Agent
- **Definition:** Customer support staff resolving user problems.
- **Can:** View account and order metadata needed to resolve a ticket, respond in a support channel, escalate to moderation or engineering, initiate approved recovery flows.
- **Cannot:** Read private message bodies by default, impersonate a user, alter financial records, or change verification outcomes.
- **Constraints:** Support access to user data is purpose-bound and logged; sensitive reads require a reason.
- **Release:** R1 · **Dependencies:** ADM-003, SAF-002.

### P-09 — Administrator
- **Definition:** Platform administration with broad configuration authority.
- **Can:** Manage staff roles, platform configuration, feature gates, verification policy settings, and administrative overrides.
- **Cannot:** Read user private message content through admin tooling; bypass audit; delete audit records; enable a gated financial capability (that is a governance decision, not an admin toggle).
- **Critical rule (A3):** **Administrators cannot enable a gated financial capability by configuration alone.** Gate opening requires the documented approval evidence in P1-006. This prevents an operational convenience from becoming a regulatory breach.
- **Release:** R1 · **Dependencies:** ADM-001, ADM-002.

### P-10 — Finance / Compliance Officer
- **Definition:** Internal role responsible for reconciliation, regulatory obligations and data-subject requests.
- **Can:** View ledger and reconciliation reports, process data export/deletion requests, review provider settlement, generate compliance reports.
- **Cannot:** Move funds (no human has unilateral money-movement authority), edit ledger entries, or approve their own compliance exceptions.
- **Release:** R1 (reporting only; money movement does not exist in R1).

### P-11 — System / Background Worker
- **Definition:** Non-human actor: jobs, queues, webhook processors, notification fan-out.
- **Principle:** A worker acts with an explicit, minimal service identity — never with a superuser bypass. Worker actions are attributed in audit like human actions.
- **Constraints:** Workers must be idempotent and safe to retry; a worker may never perform an action a human role could not perform with equivalent authorization.
- **Release:** R1 · **Dependencies:** REL-001, OBS-001.

---

## 4. Permission role catalogue

Roles are granted, not chosen. Names are stable identifiers for P1-002/P1-005 contracts.

| Role ID | Role | Granted to | Scope | Key grants | Hard limits |
|---|---|---|---|---|---|
| `role.member` | Member | Every account | Global | Social, messaging, browse, AI, own profile | No admin, no seller actions |
| `role.seller_owner` | Seller owner | P-04/P-06 | Per shop | Listings, stock, orders, shop settings, staff | No platform data, no payouts in R1 |
| `role.seller_staff` | Seller staff | P-05 | Per shop, per scope | Only granted scopes | **Never** financial or ownership |
| `role.business_admin` | Business admin | P-06 | Per business | Business profile, shops, staff | No platform data |
| `role.moderator` | Moderator | P-07 | Global, purpose-bound | Content/listing/user actions | No private messages, no financial config |
| `role.support` | Support | P-08 | Global, purpose-bound | Account/order metadata, recovery flows | No message bodies, no verification decisions |
| `role.admin` | Administrator | P-09 | Global | Staff roles, config, gates, verification policy | No audit tampering, no unilateral gate opening |
| `role.finance` | Finance/Compliance | P-10 | Global, read-mostly | Ledger and reconciliation reports, DSARs | No money movement, no ledger edits |
| `role.service` | Service identity | P-11 | Declared subset | Declared job permissions | Never superuser |

**Rule A4:** Role grants are additive but **explicitly deny-listed**: a hard limit in the
table above cannot be overridden by any other grant combination. `role.seller_staff`
combined with any other role still cannot change payout details.

**Rule A5:** Separation of duties. The actor who performs an action cannot be the sole
approver of that action where approval is required (verification decisions, refunds,
account suspensions above a threshold, gate opening).

---

## 5. Identity, role switching and session model

- **One account, many contexts.** A single account has one authentication identity and
  may hold personal, business and privileged contexts.
- **Active-identity visibility (rule A6):** Before any action that creates attributed
  content or a commercial obligation (posting, listing, replying as a shop, sending a
  message), the UI must show which identity is acting. Ambiguity here is how a personal
  user accidentally posts as a business.
- **Switching is not re-authentication** for the same account, but the server must
  re-evaluate authorization for the newly active context on every request. A client
  claiming "I am now the business" grants nothing.
- **Privileged sessions are separate.** Moderator, support, admin and finance contexts
  require a distinct, stronger session: shorter lifetime, step-up authentication, and
  separate audit trail. A privileged role must never be exercised from an ordinary
  consumer session.
- **Staff accounts are not customer accounts.** Internal personas cannot be created via
  registration (ID-001) and cannot be self-granted (ADM-001 governs provisioning).
- **Session revocation:** Losing a role, staff removal, or account suspension invalidates
  affected sessions promptly. Authorization is checked per request, not cached for the
  session lifetime.

---

## 6. Persona ↔ Feature coverage map

Every Feature Register ID must have at least one persona that owns its primary value.

| Domain | Primary personas | Secondary |
|---|---|---|
| Identity (ID-001..004) | P-01 | P-06, all internal |
| Social (SOC-001..007) | P-01, P-02 | P-06 (business posting) |
| Create (CRT-001..004) | P-02, P-01 | P-04 (product media) |
| Messaging (MSG-001..006) | P-01 | P-03, P-04, P-05 |
| Notifications (NTF-001..003) | P-01 | all |
| Search (SRCH-001..003) | P-01, P-03 | P-04 |
| Discover | P-01, P-03 | P-02 |
| Marketplace (MKT-001..016) | P-03, P-04 | P-05, P-06, P-07, P-08 |
| Wallet (WAL-001..006) | P-03, P-04 | P-10 |
| AI (AI-001..005) | P-01, P-02 | P-04 |
| Payments (PAY-001..002) | P-03, P-04 | P-10, P-11 |
| Safety (SAF-001..003) | P-01 | P-07, P-08 |
| Admin (ADM-001..003) | P-07, P-08, P-09 | P-10 |
| Business (BIZ-001..002) | P-06, P-04 | P-05 |
| Globalization (GLO-001..002) | P-01 | all |
| Reliability (REL-001) | P-11 | all |
| Observability (OBS-001..002) | P-11, P-09 | P-10 |
| Compliance (CMP-001..010) | P-10, P-09 | all |

---

## 7. Personas explicitly NOT in Release 1

Recorded so they are not silently assumed later:

- **Advertiser** — no campaign machinery in R1 (MKT-011 LATER).
- **Paid subscriber** — no subscription product exists.
- **Creator earning payouts** — no monetization.
- **Marketplace fulfilment partner / logistics courier** — R1 handover is seller-arranged
  and buyer-confirmed; there is no courier integration.
- **Payment provider operator** — external; not a FYNX persona.
- **Anonymous visitor** — R1 requires an account for all interactive surfaces. A public
  web preview of a shared product link is a **possible** future capability and is
  recorded as OD-16 rather than assumed.

---

## 8. Open questions arising from this matrix

| ID | Question | Owner |
|---|---|---|
| OD-17 | Can a business identity be created without a personal identity existing first? Recommendation: no — business attaches to an existing verified account. | Project Owner |
| OD-18 | Maximum staff per shop in R1, and whether scope granularity needs per-listing assignment. Recommendation: coarse scopes, cap at 5 staff in R1. | Project Owner |
| OD-19 | Whether a moderator may ever read private messages. Recommendation: not in R1; only via documented legal/safety escalation with dual approval. | Project Owner + legal |

These are added to `P1-001-OPEN-DECISION-REGISTER.md`.
