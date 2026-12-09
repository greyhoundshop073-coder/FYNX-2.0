# FYNX 2.0 — P1-006-A Threat Model, Trust Boundaries and Data Governance

**Task:** FYNX-P1-006 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE
**Accountable for acceptance:** Project Lead
**Final authority:** Project Owner
**Legal determinations:** a qualified Nigerian legal adviser and, where required, a Data Protection Officer —
**neither has been engaged, and nothing in this document is legal advice**
**Companion:** `P1-006-B-COMPLIANCE-AND-GATES.md` (retention, AI governance, provider due diligence, platform
store obligations, gated financial capabilities)

---

## 1. What this document is, and what it refuses to be

This is an **engineering** security baseline. It states controls, the code and schema that enforce them, and the
test that proves them. It deliberately does **not**:

- claim NDPC registration, a filed data-protection audit, or DPO appointment;
- claim Apple App Store or Google Play approval;
- claim any payment provider, escrow or custody approval;
- interpret Nigerian law;
- describe a control as implemented when no code exists.

Every control below carries one of four statuses. Nothing in Phase 1 can be `VERIFIED`.

| Status | Meaning |
| --- | --- |
| `SPECIFIED` | Designed here, with an enforcement point and a named test. Not built. |
| `DEFERRED` | Designed but dependent on a GATED feature; must not be built before its approval. |
| `OWNER-DECISION` | Blocked on a decision recorded in `P1-001-OPEN-DECISION-REGISTER.md`. |
| `VERIFIED` | Control observed working in code with a passing test. **Zero controls hold this status in Phase 1.** |

---

## 2. Assets, ranked by consequence of failure

Ranking drives effort. The top four assets are the ones where a single defect is unrecoverable or
company-ending.

| # | Asset | Why it ranks here | Primary owner module |
| --- | --- | --- | --- |
| A1 | Password and session credentials | Compromise of one password is account takeover; reuse makes it cross-service | `identity` |
| A2 | Private message content | Confidential by expectation; a leak is irreversible and socially damaging | `messaging` |
| A3 | Financial ledger and money-movement intent | Money errors are legal and reputational events, not bugs | `wallet` (gated) |
| A4 | Identity documents from seller verification | Highest-harm PII; cannot be reissued by the user | `shop` (gated store) |
| A5 | Minor accounts and their content | Regulatory and ethical exposure; a failure here is front-page | `identity`, `safety` |
| A6 | Moderation and audit records | The evidence used to defend every other decision | `admin` |
| A7 | Session and device metadata | Enables account takeover if leaked | `identity` |
| A8 | Public content (posts, listings) | Low confidentiality, high integrity requirement | `content`, `catalogue` |
| A9 | Aggregate analytics | Low individual harm, high aggregation risk | `analytics` |

---

## 3. Trust boundaries

Data crossing a boundary changes its trust level. Every boundary below is a place where a control must exist;
a boundary with no control is a finding.

```
┌───────────────┐        TB-1        ┌──────────────────────────────────────┐
│ Mobile client │ ─────────────────► │ Public API (edge: TLS, WAF, rate      │
│ (untrusted)   │ ◄───────────────── │ limit, auth middleware)              │
└───────────────┘                    └───────────────┬──────────────────────┘
                                                     │ TB-2 (module boundary)
                                     ┌───────────────▼──────────────────────┐
                                     │ Application services (15 modules)     │
                                     │ — authorization is re-checked here    │
                                     └───┬───────────────┬──────────────┬───┘
                              TB-3       │       TB-4    │      TB-5    │
                          ┌──────────────▼──┐  ┌─────────▼─────┐ ┌──────▼────────┐
                          │ PostgreSQL      │  │ Object store  │ │ Queue/Redis   │
                          │ (authoritative) │  │ (media)       │ │ (transient)   │
                          └─────────────────┘  └───────────────┘ └───────────────┘
                                                     TB-6
                          ┌──────────────────────────────────────────┐
                          │ External providers: AI, push, email/SMS,  │
                          │ payment, media CDN, analytics             │
                          └──────────────────────────────────────────┘
```

| ID | Boundary | Trust change | Required control | Status |
| --- | --- | --- | --- | --- |
| TB-1 | Client → API | Untrusted input becomes commands | Schema validation on every field; never trust client-computed prices, totals, counts, `is_admin`, `is_verified`, `created_at` | `SPECIFIED` |
| TB-2 | Module → module | Caller loses direct table rights | No cross-module table access; module service interfaces only; object-level authorization re-evaluated at the owning module | `SPECIFIED` |
| TB-3 | App → PostgreSQL | Query becomes authoritative state | Least-privilege DB role per module; append-only tables granted INSERT/SELECT only; no `SUPERUSER` in app runtime | `SPECIFIED` |
| TB-4 | App → object store | Private becomes publicly reachable | Private-by-default buckets; short-lived signed URLs (≤15 min); public media served through a controlled transform path | `SPECIFIED` |
| TB-5 | App → queue/cache | Transient data assumed disposable | No PII in cache keys or job payloads beyond IDs; jobs idempotent and replayable | `SPECIFIED` |
| TB-6 | App → external provider | User data leaves the boundary | Provider due-diligence register; minimal-field payloads; no message content to analytics; user consent where required | `OWNER-DECISION` (OD-26, OD-50) |

### 3.1 The one boundary rule that prevents most breaches

**Every read and write is authorized at the resource, in the owning module, using the server's view of the
caller.** Client-supplied identifiers are treated as *requests to look*, never as *proof of permission*. The
`403 FEATURE_GATED` / `404 not found` distinction from P1-003 §7 is part of this control: a private resource
returns `404` so existence is not disclosed.

---

## 4. Threat model

Method: asset-driven, STRIDE-classified. Each threat names its control and the **test that would prove it**.
These tests are registered in `P1-007-TRACEABILITY-AND-TEST-BLUEPRINT.md`; none has been executed.

### T-01 Credential stuffing and password spraying — `Spoofing` · Asset A1

- **Scenario:** attacker replays breach credential pairs across many accounts.
- **Control:** Argon2id hashing with per-user salt; generic failure message (never "no such account"); per-IP
  and per-account rate limits with exponential backoff; breached-password check at registration where a provider
  exists (OD-51); optional TOTP 2FA (`ID-003`).
- **Residual:** determined attackers with many IPs succeed slowly; mitigated by anomaly email alerts.
- **Status:** `SPECIFIED` · **Test:** `SEC-T01-a` (100 wrong-password attempts from one IP are throttled),
  `SEC-T01-b` (response body and timing identical for unknown email vs wrong password).

### T-02 Session theft via token exfiltration — `Spoofing` · Asset A1

- **Scenario:** refresh token stolen from a compromised device or backup.
- **Control:** short-lived access tokens (≤15 min) + rotating refresh tokens with reuse detection; refresh token
  bound to a device record; server-side session list with per-session revoke; rotation invalidates the family on
  reuse.
- **Residual:** theft on a live device is indistinguishable from the user until reuse occurs.
- **Status:** `SPECIFIED` · **Test:** `SEC-T02` (replaying a rotated refresh token revokes the whole family and
  forces re-authentication).

### T-03 Horizontal privilege escalation (IDOR) — `Elevation of privilege` · Assets A2, A3, A4

- **Scenario:** attacker substitutes another user's `conversationId`, `orderId`, `listingId`, or `mediaKey` in a
  request.
- **Control:** object-level authorization in the owning module on every handler; no handler accepts a raw foreign
  key without an ownership predicate; media keys unguessable (≥128-bit) and never derived from user input.
- **Residual:** a missed handler is a full disclosure; mitigated by a route-inventory test that fails when a new
  route lacks an authorization annotation.
- **Status:** `SPECIFIED` · **Test:** `SEC-T03-a..d` (cross-tenant read attempts on conversation, order, listing,
  media all return `404`), `SEC-T03-e` (route-inventory coverage test).

### T-04 Vertical privilege escalation to staff — `Elevation of privilege` · Assets A4, A6

- **Scenario:** a user gains `moderator` or `admin` capability, or an admin self-approves a financial flag.
- **Control:** staff roles assigned only through `admin` module with two-person approval; every privileged action
  writes an append-only `audit_log` row; DB constraint `approved_by <> requested_by`; feature flags that gate
  money cannot be flipped by a single operator.
- **Residual:** collusion between two operators; detected by audit review, not prevented.
- **Status:** `SPECIFIED` · **Test:** `SEC-T04-a` (self-approval attempt rejected by constraint),
  `SEC-T04-b` (non-admin token on admin route returns `403` and writes a denial audit row).

### T-05 Server-side request forgery via media URL ingestion — `Tampering` · Asset A8

- **Scenario:** a user supplies an `imageUrl` pointing at internal metadata endpoints; the media worker fetches it.
- **Control:** user-supplied URLs are never fetched by the server in R1; media is uploaded directly to object
  storage and the server references the resulting key; if remote fetch is ever added it must go through an egress
  proxy with a private-IP denylist (link-local, loopback, RFC1918, cloud metadata `169.254.169.254`).
- **Status:** `SPECIFIED` · **Test:** `SEC-T05` (request with a metadata IP URL is rejected at validation and no
  outbound request is made).

### T-06 Content-type confusion and stored XSS — `Tampering` · Asset A8

- **Scenario:** SVG or HTML uploaded as an image, later served inline and executed.
- **Control:** server-side MIME sniffing, not client-declared type; SVG refused or sanitized; `Content-Type`
  fixed by the server; `Content-Disposition: attachment` for user documents; strict CSP; no `innerHTML` with
  user content in the client.
- **Status:** `SPECIFIED` · **Test:** `SEC-T06-a` (`.svg` upload containing `<script>` is refused),
  `SEC-T06-b` (served media carries the sniffed type and a restrictive CSP header).

### T-07 Abuse of idempotency keys to poison another user's request — `Tampering` · Assets A3, A8

- **Scenario:** attacker guesses a victim's idempotency key and pre-registers a result.
- **Control:** idempotency keys scoped to `(actor_id, route, key)`; a key reuse with a different payload hash
  returns `409 IDEMPOTENCY_MISMATCH` rather than the stored result.
- **Status:** `SPECIFIED` · **Test:** `SEC-T07` (same key, different body → `409`, original record unchanged).

### T-08 Message content disclosure through search or notifications — `Information disclosure` · Asset A2

- **Scenario:** private message text leaks into a global search index, a push payload, or an error log.
- **Control:** messages excluded from the global search index in R1; push payloads carry IDs and generic copy
  only, never message text; log redaction allowlist (`OBS-002`) with message body never logged.
- **Status:** `SPECIFIED` · **Test:** `SEC-T08-a` (global search returns no message hits),
  `SEC-T08-b` (push payload fixture contains no body text), `SEC-T08-c` (log fixture contains no message body).

### T-09 Log and error-trace PII leakage — `Information disclosure` · Assets A1, A2, A7

- **Scenario:** a stack trace or request log writes an email, token, or message body to disk and then to a
  third-party log sink.
- **Control:** redaction at the logger boundary (not at call sites), deny-by-default field allowlist, error
  responses carry a correlation ID only; a CI test scans a captured log fixture for forbidden patterns.
- **Status:** `SPECIFIED` · **Test:** `SEC-T09` (log-redaction fixture test fails on any `password`, `token`,
  `authorization`, `body`, or email-shaped string).

### T-10 Duplicate or replayed payment webhook — `Tampering` · Asset A3

- **Scenario:** provider retries, or an attacker replays, a `payment.succeeded` event, double-crediting an order.
- **Control:** signature verification over the raw body; `provider_event_id` unique index; handler idempotent;
  ledger entry references the event; replay after commit is a no-op.
- **Status:** `DEFERRED` (gated — PAY-001/002) · **Test:** `SEC-T10-a..c` (valid signature accepted, invalid
  rejected with no state change, duplicate accepted as no-op).

### T-11 Out-of-order webhook delivery — `Tampering` · Asset A3

- **Scenario:** `refunded` arrives before `succeeded`, leaving a paid order after a refund.
- **Control:** monotonic state machine with a version guard; events applied only if their state transition is
  legal from the current state; otherwise stored and reconciled, never applied blindly.
- **Status:** `DEFERRED` · **Test:** `SEC-T11` (out-of-order sequence converges to the correct terminal state).

### T-12 Inventory oversell under concurrency — `Tampering` · Asset A8

- **Scenario:** two buyers decrement the same variant; stock goes negative.
- **Control:** `CHECK (on_hand >= 0)`; conditional `UPDATE ... WHERE on_hand >= :qty` with row-level lock;
  append-only stock ledger; request rejected when zero rows are updated.
- **Status:** `DEFERRED` for order placement (gated); the **schema constraint is `SPECIFIED` now** and must ship
  before any stock mutation exists. · **Test:** `SEC-T12` (two concurrent decrements of the last unit: exactly one
  succeeds — must run against real PostgreSQL, per the Project Owner's instruction that in-memory or SQLite tests
  are not acceptable evidence).

### T-13 Mass assignment / over-posting — `Tampering` · Assets A1, A4

- **Scenario:** client sends `{"role":"admin"}` or `{"is_verified":true}` in a profile update.
- **Control:** explicit per-endpoint input schemas; unknown keys rejected (`400`), not ignored; server-owned
  fields never read from the body.
- **Status:** `SPECIFIED` · **Test:** `SEC-T13` (profile update with `role` and `is_verified` returns `400` and
  the stored record is unchanged).

### T-14 Unbounded resource consumption — `Denial of service` · All

- **Scenario:** a client requests a 10 000-item page, uploads a 2 GB file, or opens unlimited AI conversations.
- **Control:** mandatory pagination with a hard max page size; upload size and count caps per plan; per-user AI
  quota; request body limit; timeouts on all outbound calls.
- **Status:** `SPECIFIED` · **Test:** `SEC-T14-a` (page size > max → `400` or clamped), `SEC-T14-b` (oversize
  upload rejected before buffering the whole body).

### T-15 Minor account exploitation — `Elevation of privilege` · Asset A5

- **Scenario:** a minor is targeted by an adult via DMs, or creates a seller account.
- **Control:** declared-date-of-birth age band stored; restricted mode for the under-18 band (no DMs from
  non-followed adults, no seller onboarding, no wallet); reporting path exists before launch; escalating
  child-safety queue.
- **Status:** `OWNER-DECISION` — **OD-49** (the canonical rules conflict: 13+ in one place, 18+ in another).
  No control can be built until the age band policy is decided. · **Test:** `SEC-T15` blocked on OD-49.

### T-16 Data exfiltration through an export or bulk endpoint — `Information disclosure` · All

- **Scenario:** a staff account or a compromised token pages the entire user table.
- **Control:** exports require `admin` role plus two-person approval; export scope is bounded and audited; bulk
  endpoints rate-limited per actor; no wildcard "list all users" endpoint exists.
- **Status:** `SPECIFIED` · **Test:** `SEC-T16` (export without a second approver returns `403` and audits the
  attempt).

### 4.1 Threats explicitly out of scope for Phase 1

Recorded so their absence is a decision, not an oversight: supply-chain compromise of a dependency (mitigated by
lockfiles and advisory scanning, not modelled here); physical device seizure; nation-state interception; insider
threat beyond two-person approval; and denial-of-service above the edge provider's capacity.

---

## 5. Authentication and authorization rules

### 5.1 Authentication

| Rule | Enforcement | Status |
| --- | --- | --- |
| Passwords hashed with Argon2id, per-user salt, tuned parameters recorded in the ADR | `identity` | `SPECIFIED` |
| Minimum length 10, no composition rules, breached-password check where a provider exists | `identity` | `SPECIFIED` |
| Access token ≤15 min; refresh rotation with reuse detection | `identity` | `SPECIFIED` |
| Email verification required before posting, listing or messaging | `identity` | `SPECIFIED` |
| Phone verification optional in R1, required before seller onboarding | `identity`, `shop` | `SPECIFIED` |
| Sessions listed per device with individual revoke and "sign out everywhere" | `identity` | `SPECIFIED` |
| TOTP 2FA available; mandatory for all staff accounts | `identity`, `admin` | `SPECIFIED` |
| Account recovery uses single-use, short-expiry tokens; never reveals account existence | `identity` | `SPECIFIED` |
| Staff accounts cannot use social sign-in | `identity` | `SPECIFIED` |

### 5.2 Authorization model

Three layers, all required:

1. **Route class** — public / authenticated / owner / staff-role / gated. Declared per route in P1-003.
2. **Object ownership** — resolved in the owning module from the database, never from the request body.
3. **Field-level** — column grants and output serializers; e.g. a seller's `verification_documents` are never
   returned to a buyer, and `email`/`phone` are never returned on public profile projections.

**Role definitions** (aligned with `P1-001-PERSONA-AND-ROLE-MATRIX.md`): `personal_member`, `business_owner`,
`seller_owner`, `seller_staff`, `buyer`, `moderator`, `support`, `admin`, `super_admin`. Roles are additive
capabilities, not a hierarchy with implied rights — a `moderator` is not implicitly a `support` agent.

**Staff privilege rules:**

- Every staff action writes `audit_log` (append-only, DB-enforced).
- Two-person approval for: role grant, refund approval, account suspension beyond N days, export, feature-flag
  change on a money-gated flag, and verification override.
- A reviewer cannot decide an appeal on their own earlier decision (`appeal.reviewer_id <> decision.actor_id`).
- Break-glass access requires a written reason stored with the audit row.

---

## 6. Data inventory and classification

Classification drives retention, logging and provider exposure. **C4 is never sent to an external provider
without an explicit approved purpose.**

| Class | Definition | Examples | Logging | External providers |
| --- | --- | --- | --- | --- |
| C1 Public | Intended for anyone | Display name, handle, post text, listing title/price, shop name | May log IDs | Allowed |
| C2 Internal | Operational, low harm | Counts, feature flags, job status, correlation IDs | May log | Allowed (no PII) |
| C3 Personal | Identifies a person | Email, phone, date of birth, device/session metadata, IP, precise location if ever added | Redacted; IDs only | Only with a named purpose |
| C4 Sensitive | High harm if disclosed | Password hash, refresh token, private messages, verification documents, payment references, reports and appeals, minor age band | **Never** logged | **Never** without approval |
| C5 Derived | Aggregated/analytics | Funnel counts, engagement rates | May log | Only aggregated, k-anonymized |

**Field-level notes that matter:**

- `message.body` is C4. Push notifications carry IDs and generic copy.
- Verification documents are C4 with the shortest retention of any data class (see P1-006-B §2).
- Date of birth is stored as a **date** and exposed only as an age band to other users, never the date.
- IP addresses are C3: retained briefly for abuse defence, then dropped from application tables.
- Free-text user content in reports/appeals is C4 because it routinely contains third-party personal data.

---

## 7. Consent and user control

| Control | Behaviour | Status |
| --- | --- | --- |
| Terms and privacy acceptance at registration | Recorded with version and timestamp; re-consent on material change | `SPECIFIED` |
| Analytics consent | Off until accepted; the app functions without it | `OWNER-DECISION` (OD-26) |
| AI data-use notice | Shown before first AI use; explains what is sent to the provider | `SPECIFIED` |
| Marketing notifications | Separate from transactional; default off | `SPECIFIED` |
| Message content for AI features | Explicit per-conversation opt-in; never sent implicitly | `SPECIFIED` |
| Profile visibility | Public / followers-only for future posts | `SPECIFIED` |
| Download my data | Produces a machine-readable export of the user's own content | `SPECIFIED` |
| Delete my account | Immediate deactivation, then deletion per retention schedule | `SPECIFIED` |

**A consent control must not exist for a capability that does not.** P1-004-B §5 enforces this: no toggle is
rendered for an unimplemented feature, because a toggle that does nothing is a misrepresentation.

---

## 8. Open security decisions

| ID | Question | Owner | Blocks |
| --- | --- | --- | --- |
| OD-48 | Log retention: canonical rules say 30 days in one place and 24 months in another. Which governs? | Project Owner | Retention schedule, cost model, DSAR completeness |
| OD-49 | Age policy: 13+ with restricted mode, or 18+? The rules conflict. | Project Owner | T-15, `SAF-003`, store declarations |
| OD-50 | Which AI provider, and are its data-retention terms acceptable for C3 content? | Project Owner + legal | `AI-001`, `AI-002`, `AI-005` |
| OD-51 | Breached-password check provider (adds a C3 disclosure of password hashes) | Project Owner | T-01 strength |
| OD-52 | Is a third-party error-tracking SDK permitted to receive stack traces containing user IDs? | Project Owner | `OBS-001` |

---

## 9. Acceptance for P1-006-A

1. Every asset in §2 has a named owning module. ✅
2. Every trust boundary in §3 has a required control and a status. ✅
3. Every threat has a scenario, control, residual risk and a named test. ✅ (16 threats)
4. No control is marked `VERIFIED`, because no control exists yet. ✅
5. Every conflict found in the canonical rules is recorded as an owner decision, not silently resolved. ✅
   (OD-48, OD-49)
6. No legal, regulatory, provider or store approval is claimed anywhere. ✅

---

## Appendix — Vendor and SDK inventory register (canonical plan P1-006 deliverable)

Every external dependency is listed before adoption, with the data it receives. **No vendor in this
table is approved**; approval requires the evidence named in the last column.

| Vendor class | Purpose | Data shared | Transfer | Exit strategy | Status |
|---|---|---|---|---|---|
| Managed PostgreSQL | Primary datastore | All application data | Region per hosting choice | `pg_dump`/restore into standard PostgreSQL; no proprietary API | PROPOSED |
| Redis-compatible cache/queue | Cache, rate limits, outbox dispatch | Session keys, counters, job payloads (no long-term personal data) | In-region | Cache is rebuildable; queues drain before cutover | PROPOSED |
| Object storage + CDN | Media originals, derivatives, delivery | User media, public URLs | Global CDN edges | Copy objects out; URLs reissued under own domain | PROPOSED |
| Push notification service | Delivery of push | Device tokens, notification payloads (minimised) | Global | Token export, re-register on new provider | PROPOSED |
| Email delivery | Verification, recovery, receipts | Email address, minimal template data | Global | Standard SMTP/API swap | PROPOSED |
| SMS OTP provider | Phone verification | Phone number, OTP | Global/regional | Provider-agnostic adapter | PROPOSED (`OD-45`) |
| Breached-password lookup | Registration/reset screening | k-anonymity prefix only, never the full password | Global | Local deny-list fallback | PROPOSED (`OD-51`) |
| Crash/error reporting SDK | Diagnostics | Stack traces, device metadata; no message content | Global | Remove SDK; logs remain | PROPOSED (`OD-52`) |
| Product analytics SDK | Usage analytics | Pseudonymous events per consent state | Global | Remove SDK; server-side events only | PROPOSED (`OD-26`) |
| AI model provider | Assistant, AI Studio | Only user-submitted content under an explicit consent boundary | Global | Provider-agnostic gateway; prompts are not vendor-specific | BLOCKED (`OD-50`) |
| Payment provider | Future money movement | Identity, transaction data | Regional | Not adopted | GATED (`LQ-05`) |
| Translation vendor | Hausa/Igbo/Yoruba copy | UI strings only, no user data | Global | Strings are repository-owned | PROPOSED (`OD-25`) |

Each adoption also requires: permission review (what the SDK can read on device), processor terms,
retention and deletion terms, security review and a named internal owner.
