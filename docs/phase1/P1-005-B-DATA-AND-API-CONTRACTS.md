# FYNX 2.0 — P1-005-B Data and API Contracts

**Task:** FYNX-P1-005 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE
**Companion:** `P1-005-A-ARCHITECTURE-AND-ADRS.md` (ADRs, module ownership, conventions)
**Conventions inherited from:** ADR-004 (Postgres), ADR-006 (API conventions), ADR-007 (ordering)

---

## 1. Status and honesty statement

These are **contracts proposed for Phase 2 implementation**. No table exists, no migration has run, no endpoint
has served a request. The contracts are written precisely enough to be implemented and tested without further
design decisions, and every one of them is traceable to a Feature Register ID via P1-002.

Where a value is a commercial decision (fees, retention periods, limits), it is **not** invented here — the field
exists, and the value is referenced to an OD. A contract with an unresolved value is better than a contract with a
fabricated one.

**Universal invariants** (apply to every table unless stated otherwise):

| Invariant | Rule |
|---|---|
| I-01 | Primary keys are UUIDv7 (time-ordered, `gen_random_uuid()` per ADR-004 or application-generated), never sequential integers exposed to clients. |
| I-02 | Every table has `created_at timestamptz not null default now()` and, where mutable, `updated_at`. |
| I-03 | Timestamps are UTC. No local-time columns anywhere. |
| I-04 | Money is `bigint` minor units + `char(3)` ISO-4217. No `float`, no `numeric` used as money, no implicit currency. |
| I-05 | Append-only tables (`audit_log`, `ledger_entry`, `stock_ledger`, `moderation_action`) are enforced by DB privilege: the app role has `INSERT`/`SELECT` only. |
| I-06 | Soft delete via `deleted_at timestamptz`; a hard `DELETE` is permitted only by the retention job, never by an API path. |
| I-07 | Every foreign key is explicit with an `on delete` policy; no orphan rows by accident. |
| I-08 | No table stores a secret in plaintext: tokens and keys are stored hashed (Argon2id or SHA-256 for high-entropy values). |
| I-09 | Personal data columns are named with a `pii_` prefix where classification applies, so redaction tooling can find them mechanically. |
| I-10 | Every mutation that must trigger a side effect writes an `outbox` row in the same transaction (ADR-003). |

---

## 2. Entity-relationship overview

Grouped by owning module. Only keys and the relationships that carry business meaning are shown.

```
identity
  account 1─┬─1 credential
            ├─* session ─* refresh_token
            ├─* identity_link            (provider accounts: google, apple)
            ├─* verification             (phone/email OTP)
            ├─* role_grant               (member, business_owner, seller_staff, moderator, support, admin)
            ├─1 profile                  (social owns the row; identity owns the login)
            └─1 account_deletion

social
  profile 1─* post 1─┬─* comment 1─* reaction
                     ├─* reaction
                     ├─* post_media ── media_asset
                     └─* save
  profile *─* profile via follow | block | mute
  comment *─* comment (parent_comment_id, depth ≤ 2)

content
  media_asset 1─1 upload_session
  draft 1─* draft_media ── media_asset

messaging
  conversation 1─* conversation_member
               ├─* message 1─* message_attachment ── media_asset
               └─1 conversation_counter (last_seq)
  conversation_member 1─1 read_state (delivered_seq, read_seq)
  message 0..1─1 product_ref (catalogue product, nullable — product-context messaging)

catalogue
  category 1─* category (parent)
  shop 1─* product 1─* variant 1─1 stock_level
                     ├─* product_media ── media_asset
                     ├─* product_spec
                     └─* product_variant_option
  variant 1─* stock_ledger (append-only)
  product *─* category via product_category (M:N)

shop
  shop 1─* shop_member (owner, staff, with granular permissions)
  shop 1─1 shop_verification

orders  [GATED]
  cart 1─* cart_line ── variant
  order 1─* order_line ── variant
        ├─* order_event (append-only state machine log)
        ├─1 fulfilment
        └─* dispute 1─* dispute_evidence ── media_asset

wallet  [GATED]
  wallet_account 1─* ledger_transaction 1─* ledger_entry  (Σ entries = 0 per transaction)
  wallet_account 1─* balance_snapshot

payments  [GATED]
  payment_intent 1─* payment_attempt
                 └─* webhook_event (provider_event_id unique)

ai
  ai_conversation 1─* ai_message
  ai_consent (account-level, per capability)
  ai_usage (per account per day)
  provider_registry (per provider: model, terms version, review state)

search
  search_document (projection: entity_type, entity_id, title, body, tokens, rank inputs)

notifications
  notification 1─* delivery_attempt
  notification_preference (per account, per category, per channel)
  push_token (per device)

safety
  report 1─1 moderation_case 1─* moderation_action 1─* appeal
  policy_ack (account × policy version)

admin
  admin_role, admin_action, approval_request (two-person approval)

platform
  audit_log, outbox, idempotency_key, feature_flag, job, job_attempt, config
```

**The one relationship that must never be violated:** `ledger_entry` rows for a `ledger_transaction` must sum to
zero across accounts. A transaction that does not balance is a bug that must fail at commit, enforced by a
deferred constraint trigger.

---

## 3. Data dictionary — identity

### `account`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `pii_email` | citext | unique (partial, where `deleted_at is null`) | Login identifier; classified PII |
| `pii_phone` | text | unique (partial), E.164 | Login identifier; classified PII |
| `email_verified_at` | timestamptz | null | |
| `phone_verified_at` | timestamptz | null | |
| `password_hash` | text | null (null for OAuth-only) | Argon2id, never logged |
| `status` | text | `active|suspended|deactivated|deleted` | |
| `primary_identity` | text | `personal|business` | Which profile the shell opens by default |
| `last_login_at` | timestamptz | null | |
| `deleted_at` | timestamptz | null | Soft delete; hard purge by retention job |

Indexes: `(pii_email)`, `(pii_phone)`, `(status) where status <> 'active'`.

**Why both email and phone are unique-partial:** a deleted account must not permanently reserve an email address,
or the user can never re-register. Partial uniqueness is the correct tool; a plain unique constraint would block
re-registration forever.

### `session`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | Referenced by the access token claim |
| `account_id` | uuid | FK → account, `on delete cascade` | |
| `device_label` | text | | Client-supplied, length-capped |
| `family_id` | uuid | not null | All sessions from one login lineage |
| `created_at` / `last_seen_at` | timestamptz | | |
| `revoked_at` | timestamptz | null | |
| `revoked_reason` | text | null | `logout|reuse_detected|admin|password_change|all_devices` |

Indexes: `(account_id, revoked_at)`, `(family_id)`.

### `refresh_token`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `session_id` | uuid | FK → session, cascade | |
| `token_hash` | text | unique | Argon2id of the opaque token; the raw value exists only in the client |
| `issued_at`, `expires_at` | timestamptz | | |
| `rotated_to` | uuid | null, FK → refresh_token | Forms the rotation chain |
| `used_at` | timestamptz | null | Set on use; reuse after this is treated as theft (ADR-010) |

### `verification`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `account_id` | uuid | FK, cascade | |
| `channel` | text | `email|phone` | |
| `purpose` | text | `signup|login|recovery|phone_change` | |
| `code_hash` | text | | Never stored plaintext |
| `attempts` | int | default 0, `check (attempts <= 5)` | Hard cap enforced by the database |
| `expires_at` | timestamptz | | |
| `consumed_at` | timestamptz | null | Single use |

**Note on the attempts cap:** enforcing it as a `CHECK` means a buggy retry loop cannot exceed it. A cap only in
application code is a cap that will eventually be bypassed.

---

## 4. Data dictionary — social and content

### `profile`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `account_id` | uuid | FK, unique | One personal profile per account in R1 |
| `handle` | citext | unique (partial, active only) | `^[a-z0-9._]{3,30}$` |
| `display_name` | text | length 1..60 | |
| `bio` | text | length ≤ 160 | |
| `avatar_asset_id` | uuid | null, FK → media_asset | |
| `profile_type` | text | `personal|business` | |
| `visibility` | text | `public|private` | Private = follow approval |
| `counts` | jsonb | denormalised | followers/following/posts, maintained by outbox |

**Denormalised counts are deliberate:** counting followers on every profile render is a table scan at scale. The
counter is updated by the outbox worker, and a nightly reconcile corrects drift. The read is therefore
eventually consistent by seconds — acceptable for a follower count, unacceptable for a stock level, which is why
stock is *not* denormalised this way.

### `post`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `author_profile_id` | uuid | FK → profile | |
| `body` | text | length ≤ 5000 | |
| `visibility` | text | `public|followers|private` | |
| `status` | text | `published|hidden|removed` | `removed` is a moderation outcome |
| `media_count` | int | 0..10 | |
| `created_at` | timestamptz | | Feed sort key |

Indexes: `(author_profile_id, created_at desc)`, `(created_at desc) where status = 'published'`,
`(visibility, created_at desc)`.

**Feed query shape** (ADR-006 cursor pagination):
```sql
-- followers feed, first page
SELECT p.* FROM post p
JOIN follow f ON f.followee_profile_id = p.author_profile_id AND f.follower_profile_id = $1
WHERE p.status = 'published'
  AND p.visibility IN ('public','followers')
  AND NOT EXISTS (SELECT 1 FROM block b
                  WHERE (b.blocker_profile_id = $1 AND b.blocked_profile_id = p.author_profile_id)
                     OR (b.blocker_profile_id = p.author_profile_id AND b.blocked_profile_id = $1))
  AND (p.created_at, p.id) < ($cursor_created_at, $cursor_id)
ORDER BY p.created_at DESC, p.id DESC
LIMIT $limit;
```
The `NOT EXISTS` block clause is **part of the base query, not a filter applied later** — a block that can be
bypassed by changing a feed is not a block (ADR-010).

### `block` / `mute` / `follow`

| Table | Columns | Constraint |
|---|---|---|
| `block` | `blocker_profile_id`, `blocked_profile_id`, `created_at` | PK on the pair; self-block rejected by `check (blocker_profile_id <> blocked_profile_id)` |
| `mute` | same shape | Mute is one-directional and invisible to the muted party |
| `follow` | `follower_profile_id`, `followee_profile_id`, `state` (`pending|accepted`) | PK on the pair; self-follow rejected |

**Block is symmetric in effect, asymmetric in storage:** one row, but every read path filters both directions.

### `media_asset`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `owner_account_id` | uuid | FK | |
| `kind` | text | `image|video|audio|document` | |
| `status` | text | `pending|uploaded|processing|ready|failed|deleted` | |
| `storage_key` | text | unique | Never a public URL |
| `mime` | text | | Validated against magic bytes, not the declared type |
| `bytes` | bigint | | |
| `checksum_sha256` | text | | Verified server-side on completion |
| `width`,`height`,`duration_ms` | int | null | From processing |
| `pii_exif_stripped_at` | timestamptz | null | GPS and device metadata removed |
| `deleted_at` | timestamptz | null | |

**`pii_exif_stripped_at` is a column, not a promise.** A photo posted from a phone carries GPS coordinates; if
stripping is not recorded per asset, nobody can prove it happened.

### `upload_session`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `account_id` | uuid | FK |
| `declared_mime`, `declared_bytes` | | Validated against policy before a signed URL is issued |
| `parts_expected` | int | |
| `parts_received` | int | |
| `expires_at` | timestamptz | Sweeper purges expired sessions and orphan bytes |
| `completed_at` | timestamptz | null |

### `draft`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `account_id` | uuid | FK |
| `body`, `visibility`, `kind` | | |
| `media_ids` | uuid[] | Ordered |
| `last_saved_at` | timestamptz | Drives "restore your draft?" |
| `published_post_id` | uuid | null — set on publish, proves single publication |

**`published_post_id` is the idempotency guard for publishing.** Two taps on Publish with the same draft must
produce one post; the column makes the second attempt a no-op rather than a duplicate.

---

## 5. Data dictionary — messaging

### `conversation`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `kind` | text | `direct|group|product_context` | Group is LATER (MSG-005) |
| `created_by_account_id` | uuid | FK | |
| `last_seq` | bigint | not null default 0 | Allocated under row lock (ADR-007) |
| `last_message_at` | timestamptz | | List sort key |
| `product_id` | uuid | null, FK → product | Set only for `product_context` |

### `conversation_member`

| Column | Type | Notes |
|---|---|---|
| `conversation_id`, `account_id` | PK pair | |
| `role` | `member|owner` | |
| `joined_at`, `left_at` | timestamptz | |
| `request_state` | `none|pending|accepted|declined` | Message requests (MSG-005 is LATER; column present, `none` in R1) |

### `message`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `conversation_id` | uuid | FK | |
| `conversation_seq` | bigint | unique per conversation | Server-assigned, gapless (ADR-007) |
| `sender_account_id` | uuid | FK | |
| `client_message_id` | uuid | unique per sender | Optimistic reconciliation |
| `body` | text | length ≤ 8000 | |
| `kind` | text | `text|image|file|voice|product` | |
| `created_at` | timestamptz | | Display only — **ordering is `conversation_seq`** |
| `deleted_at` | timestamptz | null | Soft delete renders a tombstone |

Unique indexes: `(conversation_id, conversation_seq)`, `(sender_account_id, client_message_id)`.

**Sequence allocation** (the single most important statement in this section):
```sql
BEGIN;
UPDATE conversation SET last_seq = last_seq + 1 WHERE id = $1 RETURNING last_seq;  -- row lock
INSERT INTO message (..., conversation_seq) VALUES (..., $seq);
INSERT INTO outbox (...) VALUES (...);
COMMIT;
```
Two concurrent senders serialise on the conversation row. This is correct and bounded, and it makes gap detection
possible: a client that has `seq` 1,2,4 knows 3 is missing and re-fetches, instead of silently losing a message.

### `read_state`

| Column | Type | Notes |
|---|---|---|
| `conversation_id`, `account_id` | PK pair | |
| `delivered_seq` | bigint | Advanced with `GREATEST(existing, incoming)` |
| `read_seq` | bigint | Same monotonic rule |
| `updated_at` | timestamptz | |

**Monotonic advance is the whole point.** An out-of-order receipt that moves `read_seq` backwards makes an
already-read message appear unread — a defect users notice immediately and engineers struggle to reproduce.

---

## 6. Data dictionary — catalogue and shop

### `product`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | Canonical identity across all six surfaces (P1-002-C) |
| `shop_id` | uuid | FK → shop | |
| `title` | text | length 3..120 | |
| `slug` | text | unique per shop | |
| `description` | text | length ≤ 5000 | |
| `status` | text | `draft|active|out_of_stock|archived|removed` | |
| `condition` | text | `new|used|refurbished` | |
| `price_minor`, `currency` | bigint, char(3) | `check (price_minor >= 0)` | Display price; variants may override |
| `category_id` | uuid | FK → category | |
| `attributes` | jsonb | | Brand, model, size, colour — queryable keys |
| `search_vector` | tsvector | generated | Maintained by trigger |
| `version` | int | not null default 1 | `If-Match` target (ADR-006) |
| `published_at` | timestamptz | null | |

Indexes: GIN on `search_vector`; `(category_id, status, price_minor)`; `(shop_id, status)`;
`(status, published_at desc)`.

**`version` exists because two sellers' devices edit the same listing.** Without it, the second save silently
overwrites the first, which is how a price reverts to an old value and a customer is charged the wrong amount.

### `variant`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `product_id` | uuid | FK |
| `sku` | text | Unique per shop |
| `option_values` | jsonb | e.g. `{"size":"M","colour":"pearl"}` |
| `price_minor` | bigint | null → inherits product price |
| `version` | int | Optimistic concurrency |

### `stock_level`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `variant_id` | uuid | PK | |
| `on_hand` | int | `check (on_hand >= 0)` | **The database refuses negative stock** |
| `reserved` | int | `check (reserved >= 0)` | |
| `version` | int | | |
| `updated_at` | timestamptz | | |

**`check (on_hand >= 0)` is the last line of defence.** Application logic can be wrong; a constraint that makes
negative stock unrepresentable is what turns a silent oversell into a clean failed transaction.

### `stock_ledger` (append-only)

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `variant_id` | uuid | FK |
| `delta` | int | Signed |
| `reason` | text | `restock|sale|reservation|release|adjustment|return` |
| `ref_type`, `ref_id` | text, uuid | What caused it |
| `actor_account_id` | uuid | null for system |
| `created_at` | timestamptz | |

**Invariant:** `SUM(delta) = on_hand` per variant, verified by a reconcile job. If they diverge, the ledger is
right and `on_hand` is rebuilt — the opposite choice would let a bad counter destroy the audit trail.

### `shop` / `shop_member` / `shop_verification`

| Table | Key columns | Notes |
|---|---|---|
| `shop` | `id`, `owner_account_id`, `name` (unique partial), `slug`, `status` (`pending|active|suspended`), `pii_business_contact`, `pii_address`, `verified_at` | |
| `shop_member` | `(shop_id, account_id)` PK, `role` (`owner|manager|staff`), `permissions` jsonb | Seller Centre access |
| `shop_verification` | `id`, `shop_id`, `status` (`unsubmitted|pending|approved|rejected`), `pii_legal_name`, `pii_id_reference`, `reviewed_by`, `reviewed_at`, `reason` | Documents stored as `media_asset` with restricted access |

**Verification documents are the highest-risk PII in the system.** They are stored as private assets, accessible
only to `moderator`/`admin` roles, with every access written to `audit_log`.

---

## 7. Data dictionary — gated financial modules

Present so the schema is designed once, disabled so they cannot be reached.

### `order` (GATED)

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `buyer_account_id`, `shop_id` | uuid | |
| `state` | text | `pending_payment|paid|fulfilling|shipped|delivered|completed|cancelled|disputed|refunded` |
| `total_minor`, `currency` | bigint, char(3) | |
| `version` | int | State transitions are version-guarded |
| `idempotency_key` | text | unique per buyer — double-tap cannot create two orders |

### `order_event` (append-only)

`(id, order_id, from_state, to_state, actor_account_id, reason, created_at)`. The order's state is **derived from
its events** and the `order.state` column is a projection; a reconcile job can rebuild it. This is what makes
"how did this order get here?" answerable during a dispute.

### `ledger_transaction` / `ledger_entry` (GATED)

| Table | Key columns | Rule |
|---|---|---|
| `ledger_transaction` | `id`, `kind` (`sale|refund|payout|adjustment|fee`), `ref_type`, `ref_id`, `created_at`, `posted_at` | Immutable once posted |
| `ledger_entry` | `id`, `transaction_id`, `wallet_account_id`, `amount_minor` (signed), `currency` | Append-only; `Σ amount_minor = 0` per transaction, enforced by deferred constraint trigger |

**The zero-sum constraint is non-negotiable.** It is the mechanism that makes a double-post, a missing credit or
an unbalanced fee impossible to commit rather than merely unlikely.

### `payment_intent` / `payment_attempt` / `webhook_event` (GATED)

| Table | Key columns | Rule |
|---|---|---|
| `payment_intent` | `id`, `order_id`, `provider`, `amount_minor`, `currency`, `state`, `provider_ref` | |
| `payment_attempt` | `id`, `intent_id`, `attempt_no`, `state`, `provider_error_code` | Retries are visible, not silent |
| `webhook_event` | `id`, `provider`, `provider_event_id` (unique), `signature_verified_at`, `payload_hash`, `processed_at`, `outcome` | Duplicate delivery is a no-op by unique constraint |

**`provider_event_id` unique + `processed_at`** is the entire idempotency story for webhooks: the database, not
application logic, decides whether an event is new.

---

## 8. Data dictionary — platform

### `idempotency_key`

| Column | Type | Notes |
|---|---|---|
| `key` | text | PK part 1 (client-supplied) |
| `account_id` | uuid | PK part 2 |
| `route` | text | PK part 3 — the same key on a different route is a different operation |
| `request_hash` | text | Body hash; a different body with the same key is a conflict |
| `response_status`, `response_body` | int, jsonb | Replayed verbatim |
| `created_at`, `expires_at` | timestamptz | 24 h |

### `outbox`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `topic` | text | e.g. `post.published`, `message.created` |
| `payload` | jsonb | Event body (§10) |
| `available_at` | timestamptz | Backoff target |
| `attempts` | int | |
| `dispatched_at`, `dead_at` | timestamptz | null |
| `last_error` | text | Redacted |

Index: `(dispatched_at, available_at) where dispatched_at is null` — the worker's claim query.

### `audit_log` (append-only, DB-privilege enforced)

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `actor_account_id` | uuid | null for system |
| `actor_role` | text | Role at the time of the action |
| `action` | text | `order.refund`, `moderation.remove`, `role.grant`, `gate.enable`, … |
| `target_type`, `target_id` | text, uuid | |
| `before`, `after` | jsonb | Only for privileged actions; PII redacted per P1-006 |
| `request_id` | text | Correlates to logs (ADR-013) |
| `created_at` | timestamptz | |

**No `updated_at`, no `deleted_at`.** An audit row that can be modified is not an audit row. The app role has no
`UPDATE` privilege on this table (I-05).

### `feature_flag`

| Column | Type | Notes |
|---|---|---|
| `key` | text | PK |
| `enabled` | bool | |
| `requires_approval` | text | null, or the gate id that must have an `approval_request` |
| `updated_by`, `updated_at` | uuid, timestamptz | |

**`requires_approval` is the safety interlock from ADR-014.** `wallet.funding.enabled` cannot be set true unless
`approval_request` contains an approved record for `wallet_funding_authorisation`. A misconfiguration cannot open
a payment path.

### `approval_request`

`(id, gate_id, requested_by, approved_by, status, evidence_ref, created_at, decided_at)` with
`check (approved_by <> requested_by)`. The two-person rule is a database constraint, not a process convention.

---

## 9. API catalogue

Base: `/v1`. Auth: `Bearer <access_token>` unless marked public. Errors follow ADR-006. Every collection is
cursor-paginated. Every unsafe method accepts `Idempotency-Key`.

### 9.1 Identity — `identity` module

| Method | Path | Auth | Purpose | Key errors |
|---|---|---|---|---|
| POST | `/v1/auth/register` | public, rate-limited | Create account (email or phone) | `409 IDENTITY_TAKEN`, `422 WEAK_PASSWORD` |
| POST | `/v1/auth/verify` | public | Consume OTP | `410 CODE_EXPIRED`, `429 TOO_MANY_ATTEMPTS` |
| POST | `/v1/auth/login` | public | Password or OTP login → session | `401 INVALID_CREDENTIALS`, `403 ACCOUNT_SUSPENDED` |
| POST | `/v1/auth/oauth/:provider` | public | Exchange provider token | `409 LINK_REQUIRED`, `501 PROVIDER_NOT_CONFIGURED` |
| POST | `/v1/auth/refresh` | refresh token | Rotate session | `401 REFRESH_REUSED` (revokes family) |
| POST | `/v1/auth/logout` | required | Revoke current session | — |
| GET | `/v1/sessions` | required | List devices | — |
| DELETE | `/v1/sessions/:id` | required (owner) | Revoke one device | `404 NOT_FOUND` |
| POST | `/v1/auth/recovery/start` / `/complete` | public | Reset flow | `410 CODE_EXPIRED` |
| GET | `/v1/me` | required | Account + profiles + roles | — |
| PATCH | `/v1/me` | required | Update account prefs | `409 VERSION_CONFLICT` |
| POST | `/v1/me/deletion` | required | Request deletion (grace period) | `409 DELETION_PENDING` |
| DELETE | `/v1/me/deletion` | required | Cancel deletion in grace window | `410 GRACE_EXPIRED` |

**`POST /v1/auth/oauth/:provider` returns `501` when a provider is not configured** rather than hiding the button
server-side only — the client needs to distinguish "not available here" from "you failed to log in".

### 9.2 Social — `social` module

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/feed/home` | required | Home feed (following + recommended), cursor |
| GET | `/v1/feed/discover` | required | Discover feed |
| POST | `/v1/posts` | required | Create post (idempotent) |
| GET | `/v1/posts/:id` | optional | Post detail (visibility enforced) |
| PATCH | `/v1/posts/:id` | owner | Edit (`If-Match`) |
| DELETE | `/v1/posts/:id` | owner or moderator | Soft delete |
| GET | `/v1/posts/:id/comments` | optional | Comments, cursor, depth ≤ 2 |
| POST | `/v1/posts/:id/comments` | required | Add comment (idempotent) |
| POST | `/v1/posts/:id/reactions` | required | React (unique per account) |
| DELETE | `/v1/posts/:id/reactions` | required | Remove reaction |
| POST | `/v1/profiles/:handle/follow` / DELETE | required | Follow / unfollow (idempotent) |
| POST | `/v1/profiles/:handle/block` / DELETE | required | Block / unblock |
| POST | `/v1/profiles/:handle/mute` / DELETE | required | Mute / unmute |
| GET | `/v1/profiles/:handle` | optional | Profile (private → limited view) |
| PATCH | `/v1/profiles/me` | required | Edit profile |
| POST | `/v1/posts/:id/save` / DELETE | required | Save / unsave |
| POST | `/v1/posts/:id/share` | required | Record share + return canonical link |
| POST | `/v1/reports` | required | Report content (SAF-001) |

**Visibility and blocking are enforced inside these handlers, not by a middleware that the next handler forgets to
call.** That is a review rule in ADR-005 and a test in P1-007.

### 9.3 Content — `content` module

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/v1/uploads` | required | Create upload session + signed target |
| POST | `/v1/uploads/:id/complete` | required | Confirm and verify checksum |
| GET | `/v1/uploads/:id` | owner | Status (`uploaded|processing|ready|failed`) |
| DELETE | `/v1/uploads/:id` | owner | Abort |
| GET | `/v1/drafts` | required | List drafts |
| PUT | `/v1/drafts/:id` | owner | Autosave (idempotent, `If-Match`) |
| POST | `/v1/drafts/:id/publish` | owner | Publish once (`published_post_id` guard) |

### 9.4 Messaging — `messaging` module

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/conversations` | required | List, cursor on `last_message_at` |
| POST | `/v1/conversations` | required | Create direct or product-context conversation (idempotent per participant pair + product) |
| GET | `/v1/conversations/:id` | member | Conversation header |
| GET | `/v1/conversations/:id/messages` | member | `?after_seq=` / `?before_seq=`, cursor |
| POST | `/v1/conversations/:id/messages` | member | Send (idempotent via `client_message_id`) |
| POST | `/v1/conversations/:id/read` | member | Advance `read_seq` (monotonic) |
| POST | `/v1/conversations/:id/typing` | member | Ephemeral presence (Redis, not persisted) |
| DELETE | `/v1/messages/:id` | sender | Soft delete → tombstone |
| WSS | `/v1/realtime` | required | Multiplexed events, `?after_seq=` per conversation |

**`POST /v1/conversations` idempotency key is `(participant_pair, product_id)`.** Without it, tapping "Message
seller" twice from a product page creates two threads, and the buyer's messages split across them.

### 9.5 Catalogue and shop

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/marketplace/home` | optional | Shelves, categories, campaigns |
| GET | `/v1/products` | optional | Browse: `?category=&q=&min_price=&max_price=&condition=&sort=` |
| GET | `/v1/products/:id` | optional | Detail (canonical product identity) |
| GET | `/v1/categories` | optional | Category tree |
| GET | `/v1/shops/:slug` | optional | Shop storefront |
| POST | `/v1/shops` | required | Create shop (enters verification) |
| GET/PATCH | `/v1/shops/:id` | shop member | Shop settings (`If-Match`) |
| POST | `/v1/shops/:id/verification` | owner | Submit verification |
| GET | `/v1/seller/products` | shop member | Seller listing list |
| POST | `/v1/seller/products` | shop member | Create listing (draft) |
| PATCH | `/v1/seller/products/:id` | shop member | Edit (`If-Match` on `version`) |
| POST | `/v1/seller/products/:id/publish` | shop member | Publish (requires verification + taxonomy pass) |
| POST | `/v1/seller/products/:id/stock` | shop member | Adjust stock (writes `stock_ledger`) |
| GET | `/v1/seller/products/:id/stock-ledger` | shop member | Stock history |

**`POST /v1/seller/products/:id/publish` returns `403 SHOP_NOT_VERIFIED`** until verification is approved. That
is the mechanism behind "no listing from an unverified shop", not a UI warning.

### 9.6 Gated endpoints (present, return `403 FEATURE_GATED`)

| Method | Path | Gate | `gate` field |
|---|---|---|---|
| POST/GET/PATCH | `/v1/cart*` | MKT-007 | `cart` |
| POST | `/v1/checkout` | MKT-008 | `checkout` |
| GET | `/v1/orders*` | MKT-012 | `orders` |
| POST | `/v1/orders/:id/cancel` | MKT-012 | `orders` |
| POST | `/v1/disputes*` | MKT-013 | `disputes` |
| POST | `/v1/returns*` | MKT-013 | `returns` |
| GET | `/v1/wallet` | WAL-001 | `wallet` (read-only zero balance IS available; funding is not) |
| POST | `/v1/wallet/funding*` | WAL-002 | `wallet_funding` |
| POST | `/v1/wallet/withdrawals*` | WAL-003 | `wallet_withdrawal` |
| POST | `/v1/wallet/transfers*` | WAL-006 | `wallet_transfer` |
| POST | `/v1/payments/intents` | PAY-001 | `payments` |
| POST | `/v1/payouts*` | PAY-002 | `payouts` |
| POST | `/v1/escrow*` | MKT-016 | `escrow` |
| POST | `/v1/promotions*` | MKT-011 | `promotions` |

**Why gated endpoints exist at all rather than 404:** a `404` tells the client "this does not exist", so the client
shows nothing. A `403 FEATURE_GATED` with a gate name lets the client render the honest notice specified in
P1-004-A — "Not available yet" with the reason — which is required by the truthfulness rule in P1-002.

### 9.7 AI

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/ai/conversations` | required | List assistant threads |
| POST | `/v1/ai/conversations` | required | Start thread (consent required) |
| POST | `/v1/ai/conversations/:id/messages` | required | Send prompt (streamed) |
| POST | `/v1/ai/assist` | required | Contextual writing assist (caption, description) |
| GET/PUT | `/v1/ai/consent` | required | AI capability consent |
| GET | `/v1/ai/usage` | required | Quota state |

`POST /v1/ai/conversations/:id/messages` returns `403 AI_CONSENT_REQUIRED` until consent is recorded, and
`429 AI_QUOTA_EXCEEDED` with a reset time when the daily cap is hit.

### 9.8 Search, notifications, safety, admin

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/v1/search` | optional | `?q=&type=products|people|posts|shops` — one ranked path shared with Discover |
| GET | `/v1/search/suggest` | optional | Prefix suggestions |
| GET | `/v1/notifications` | required | Cursor list |
| POST | `/v1/notifications/read` | required | Mark read (up to a cursor) |
| GET/PUT | `/v1/notifications/preferences` | required | Per-category per-channel |
| POST | `/v1/devices/push-token` | required | Register/refresh token |
| POST | `/v1/reports` | required | Create report |
| GET | `/v1/reports/:id` | reporter | Report status |
| POST | `/v1/appeals` | required | Appeal a moderation action |
| GET | `/v1/admin/cases` | moderator | Moderation queue |
| POST | `/v1/admin/cases/:id/decision` | moderator | Decide (audited) |
| POST | `/v1/admin/approvals` | admin | Request two-person approval |
| POST | `/v1/admin/approvals/:id/decide` | admin (≠ requester) | Approve/reject |
| GET | `/v1/admin/audit` | admin | Audit query |

### 9.9 Health and platform

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | public | Liveness |
| GET | `/ready` | public | Readiness: DB reachable, outbox worker heartbeat fresh, gate flags consistent |
| GET | `/v1/config` | optional | Client config: feature gates, min supported version, policy versions |

**`/v1/config` is how the client learns a gate is off.** A client that hardcodes "cart is available" will show a
broken button the day a gate is flipped; a client that reads `/v1/config` degrades honestly.

---

## 10. Event schemas (outbox topics)

Envelope, identical for every topic:

```json
{
  "id": "uuid",
  "topic": "message.created",
  "version": 1,
  "occurred_at": "2026-12-09T14:30:00Z",
  "actor": { "account_id": "uuid", "role": "member" },
  "subject": { "type": "message", "id": "uuid" },
  "data": { },
  "trace": { "request_id": "..." }
}
```

Rules: `version` increments only on a breaking change; consumers ignore unknown fields; every consumer is
idempotent on `id`; `data` never contains a secret, a token or unredacted PII beyond what the consumer needs.

| Topic | `data` payload | Produced by | Consumed by |
|---|---|---|---|
| `post.published` | `post_id, author_profile_id, visibility, media_ids[]` | social | search projection, feed cache, moderation queue |
| `post.removed` | `post_id, reason_code` | social/moderation | search projection, cache purge |
| `comment.created` | `comment_id, post_id, author_profile_id` | social | notifications |
| `follow.created` | `follower, followee` | social | notifications, count update |
| `message.created` | `conversation_id, message_id, conversation_seq, sender, kind` | messaging | realtime push, notifications |
| `message.read` | `conversation_id, account_id, read_seq` | messaging | realtime receipt |
| `product.published` | `product_id, shop_id, category_id` | catalogue | search projection |
| `product.updated` | `product_id, changed_fields[]` | catalogue | search projection, cache invalidate |
| `stock.changed` | `variant_id, delta, reason, on_hand_after` | catalogue | cache invalidate, low-stock notify |
| `shop.verified` | `shop_id, status` | shop | notifications, listing publish unlock |
| `report.created` | `report_id, target_type, target_id, reason_code` | safety | moderation queue |
| `moderation.decided` | `case_id, action, target_type, target_id` | safety | content state change, notifications, appeal window |
| `order.state_changed` | `order_id, from, to` | orders (GATED) | notifications, ledger (GATED) |
| `payment.succeeded` / `.failed` | `intent_id, amount_minor, currency` | payments (GATED) | orders (GATED) |
| `ai.usage.recorded` | `account_id, tokens, provider, capability` | ai | quota, cost reporting |
| `account.deletion_requested` / `.completed` | `account_id, purge_after` | identity | retention job |

**Event ordering is not guaranteed across topics.** A consumer that needs ordering uses the subject's own
sequence (`conversation_seq`, `order_event.id`), never `occurred_at`.

---

## 11. Contract change control

1. A contract change is a documentation change **first**, in this file, with the version bumped if breaking.
2. Breaking changes require a deprecation window of at least one release, with the old shape served alongside.
3. The OpenAPI document generated in Phase 2 is **derived** from these contracts; if they diverge, this file wins
   and the divergence is a defect.
4. Contract tests (P1-007) assert the shapes here, not the implementation's incidental behaviour.

---

## 12. What this document does not claim

- No table, index or constraint exists yet; nothing has been migrated.
- No endpoint has been implemented or called.
- No fee, limit or retention period is decided here — each is referenced to an OD in P1-001.
- No gated capability is reachable; §9.6 endpoints are specified so that when they exist they are **off**.
- No performance figure is claimed for any query in §4–§6.

---

## Appendix A — Entity-relationship notation and data dictionary conventions

Canonical plan P1-005 requires an ERD/data dictionary deliverable.

**Notation.** Entities are listed with: owner module, primary key, natural key, relationships
(`1:1`, `1:N`, `N:M` via join entity), lifecycle states and soft-delete policy. Ownership is
exclusive: exactly one module may write an entity; every other module reads through that module's
interface or a published view. Cross-module writes are a defect by rule, not a style preference.

**Relationship rules.** Every `N:M` relationship carries an explicit join entity with its own
lifecycle (`follow`, `save`, `membership`, `cart_line`). No relationship is represented by an array
column. Foreign keys are enforced in the database, not only in application code.

**Data dictionary fields.** For each attribute: type, nullability, default, constraints, sensitivity
class (public / internal / personal / sensitive-personal / financial), retention rule and lawful
basis where personal. Sensitivity class drives masking in logs and analytics.

## Appendix B — API versioning

- Path versioning: `/v1/...`. Additive change (new optional field, new endpoint) ships inside `v1`.
- Breaking change (field removal, type change, semantic change, auth change) requires `/v2` and a
  documented deprecation window; `v1` stays served until every client version in the field is retired.
- Every response carries a stable envelope: `data`, `error{code,message,details}`, `request_id`.
- Pagination is cursor-based; offsets are not offered for mutable collections.
- Mutating endpoints accept `Idempotency-Key`; replay returns the original result, not a duplicate.
- Validation errors return field-level codes, never a generic failure.

## Appendix C — Transaction isolation and constraints

| Operation | Isolation | Rationale |
|---|---|---|
| Read-only feeds and lists | `READ COMMITTED` | Adequate; avoids unnecessary contention |
| Listing stock decrement | `READ COMMITTED` + `SELECT ... FOR UPDATE` on the stock row | Prevents oversell under concurrency |
| Wallet/ledger posting | `SERIALIZABLE` | Preserves ledger invariants under concurrent writes |
| Order state transition | `READ COMMITTED` + optimistic version column | Rejects stale transitions instead of overwriting |
| Outbox dispatch | `READ COMMITTED` + `FOR UPDATE SKIP LOCKED` | Safe parallel workers without double-send |

Constraints are enforced in the schema: unique keys for natural identities, `CHECK` for money
amounts (`>= 0`) and enum domains, `NOT NULL` on every field the domain treats as required.
Indexes are defined for every foreign key and for the documented query patterns; unindexed
high-frequency filters are a review defect.

**Verification status:** specified. No isolation or constraint test has been executed — CI provides
no PostgreSQL service container (`OD-57`).
