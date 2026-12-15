# FYNX 2.0 — P1-007-A Requirements Traceability Matrix

**Task:** FYNX-P1-007 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE
**Accountable for acceptance:** Project Lead
**Companion:** `P1-007-B-TEST-BLUEPRINT.md` (test types, environments, status vocabulary, ownership)

---

## 1. The chain, and why it is one chain and not five lists

A requirement that cannot be traced to a test is a wish. A test that cannot be traced to a requirement is
overhead. The chain below is the single structure that makes both statements checkable:

```
USER REQUIREMENT → FEATURE ID → PERSONA / JOURNEY → ROUTE / SCREEN ID → API / EVENT
      → DATA OWNER (module + table) → SECURITY CONTROL → IMPL TASK → TEST CASE → EVIDENCE
```

**The rule this matrix enforces:** every link is bidirectional. A feature with no route is unreachable. A route
with no feature is a destination nobody asked for. An API with no authorization control is a breach. A test with
no evidence row is an opinion.

**Route references use the canonical three-digit IDs in `P1-003-ROUTE-REGISTRY.md`.** Features that are backend, operating-system or cross-cutting capabilities without a dedicated screen are explicitly marked `—` with a reason. The 38 route-acceptance tests (`RT-NNN`) from P1-003 §11 are separately mapped to route scope, owning feature/control, pass condition, accountable owner and execution state in §12.1.

**Every Phase 1 product-acceptance row in the EVIDENCE column is `NOT RUN`.** No Phase 1 production
application exists to execute these full acceptance journeys. Phase 0 contains separate, limited POC code and
test suites (including NestJS, PostgreSQL/Redis and framework task-lab checks), but those tests are not the
Phase 1 feature acceptance cases in this matrix and are not counted as their evidence. The status column
therefore reads `SPECIFIED` (designed, with an enforcement point) or `BLOCKED` (waiting on a Phase 1
integrated runtime or an owner-controlled gate). Nothing in this matrix reads `PASS`.

---

## 2. Column definitions

| Column | Meaning | Source of truth |
| --- | --- | --- |
| **Req** | The originating user requirement or canonical document clause | `FYNX_2.0_MASTER_SPECIFICATION.md`, decision log |
| **Feature** | Stable Feature Register ID | `FYNX_FEATURE_REGISTER.md` (81 IDs) |
| **Persona / Journey** | Who does it and in what flow | `P1-001-PERSONA-AND-ROLE-MATRIX.md` |
| **Route / Screen** | Canonical destination and screen spec | `P1-003-ROUTE-REGISTRY.md`, `P1-004-B` |
| **API / Event** | Endpoint or outbox topic | `P1-005-B-DATA-AND-API-CONTRACTS.md` |
| **Data owner** | Module + primary table | `P1-005-A` §5, `P1-005-B` §2 |
| **Control** | Authorization + threat control that must hold | `P1-006-A` §3–5 |
| **Impl task** | Phase 2 task ID that builds it | Assigned in `P1-008` |
| **Test** | Test case IDs that would prove it | `P1-007-B` §4 |
| **Status** | `SPECIFIED` / `BLOCKED` / `NOT RUN` | — |

---

## 3. Traceability matrix — Identity and Account (ID-001..004)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ID-001 Registration, login, verification, recovery | Master spec §Identity | New user → first session | `AUTH-001`, `AUTH-002`, `AUTH-003`, `AUTH-004`, `AUTH-005`, `AUTH-006` | `POST /v1/auth/register`, `/login`, `/verify`, `/recover` | `identity`.user, credential, verification_token | T-01, T-02, T-13; generic failure copy | `ID-001-*` (8) | `SPECIFIED` |
| ID-002 Profile, avatar, handle, bio | Master spec §Profile | Any user → public identity | `AUTH-007`, `ME-002`, `ME-003`, `SHR-004` | `PATCH /v1/me`, `GET /v1/users/:handle` | `identity`.profile | C1 projection; handle uniqueness | `ID-002-*` (5) | `SPECIFIED` |
| ID-003 Account security — 2FA, sessions, devices | Security rules §Auth | User → protect account | `AUTH-011`, `ME-018`, `ME-023` | `GET/DELETE /v1/me/sessions`, `POST /v1/me/2fa` | `identity`.session, totp_secret | T-02; staff 2FA mandatory | `ID-003-*` (6) | `SPECIFIED` |
| ID-004 Personal / business identity and role switch | Master spec §Identity | Business owner → dual context | `ME-001`, `ME-008`, `ME-017` | `POST /v1/me/context` | `identity`.membership, business | Context never trusts client role | `ID-004-*` (5) | `SPECIFIED` |

**Notable design link:** ID-004 is the only feature that changes the caller's authorization context mid-session.
Its test set must include `ID-004-c`: switching to a business context does **not** grant seller powers that the
business has not completed onboarding for.

---

## 4. Traceability matrix — Social (SOC-001..007)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SOC-001 Feed, posts, comments, reactions | Master spec §Feed | Member → browse and engage | `HOME-001`, `HOME-002`, `HOME-003`, `HOME-008`, `GLO-008`, `GLO-009` | `GET /v1/feed`, `POST /v1/posts`, `POST /v1/posts/:id/comments` | `content`.post, comment, reaction | Blocking on every read path (T-03); C1 output | `SOC-001-*` (7) | `SPECIFIED` |
| SOC-002 Follows, saves, share, stories/groups | Master spec §Social | Member → build network | `HOME-005`, `HOME-008`, `HOME-006`, `HOME-007`, `GLO-003`, `SHR-006` | `POST /v1/follows`, `/saves` | `social`.follow, save | Stories/groups are `LATER` (R2); saves/share `CORE` | `SOC-002-*` (6) | `SPECIFIED` (split) |
| SOC-003 Short video and playback | Master spec §Video | Creator → watch | `DISC-006`, `GLO-006` | `GET /v1/videos/:id` | `content`.video, media_asset | Signed URLs ≤15 min (TB-4) | `SOC-003-*` (5) | `SPECIFIED` |
| SOC-004 Profiles, followers, activity | Master spec §Profile | Visitor → assess a person | `DISC-005`, `DISC-007`, `ME-002`, `ME-004`, `ME-005`, `SHR-004` | `GET /v1/users/:handle/followers` | `identity`, `social` | Privacy projection by relationship | `SOC-004-*` (4) | `SPECIFIED` |
| SOC-005 Status / Stories | Feature register | Member → ephemeral share | `HOME-004` | `POST /v1/stories` | `content`.story | 24h expiry job; C1 | `SOC-005-*` (4) | `BLOCKED` — `LATER` (R2) |
| SOC-006 Groups and communities | Feature register | Member → group | `HOME-006`, `HOME-007`, `MSG-007`, `MSG-008` | `POST /v1/groups` | `social`.group | Membership-based visibility | `SOC-006-*` (4) | `BLOCKED` — `LATER` (R2) |
| SOC-007 Reporting and blocking entry points | Safety rules | Any user → self-protect | `GLO-004`, `ME-019`, `ME-027` | `POST /v1/blocks`, `/reports` | `safety`.block, report | Server-enforced block; not disclosed | `SOC-007-*` (5) | `SPECIFIED` |

**Cross-cutting note:** SOC-007 is listed under Social because that is where users encounter it, but the control
lives in `safety` and must be consulted by every other module's read path. It is the one feature whose
correctness depends on fifteen modules rather than one.

---

## 5. Traceability matrix — Create (CRT-001..004)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CRT-001 Create Studio — capture, gallery, edit | Master spec §Create | Creator → produce | `CRT-001`, `CRT-003` | `POST /v1/media/upload-intent`, `POST /v1/media/:id/complete` | `content`.media_asset | T-06 MIME sniff; size caps (T-14) | `CRT-001-*` (7) | `SPECIFIED` |
| CRT-002 Drafts and autosave | Master spec §Create | Creator → interrupted | `CRT-005` | `PUT /v1/drafts/:id` | `content`.draft | Local + server draft; process-death recovery | `CRT-002-*` (6) | `SPECIFIED` |
| CRT-003 Publishing, caption, visibility | Master spec §Create | Creator → publish once | `CRT-002`, `CRT-004` | `POST /v1/drafts/:id/publish` | `content`.draft, post | Idempotency; `draft.published_post_id` unique | `CRT-003-*` (5) | `SPECIFIED` |
| CRT-004 Create entry points and routing | Nav rules | Any user → tab 3 | `CRT-001` | — | — | Tab opens action sheet, never a dead screen | `CRT-004-*` (3) | `SPECIFIED` |

**Invariant carried from P1-005-B:** `CRT-003` publish must be idempotent on `(actor_id, draft_id)`. A double tap
on a slow network must produce one post, not two. Test `CRT-003-c` asserts exactly one post row after two
concurrent publishes — against real PostgreSQL, not SQLite.

---

## 6. Traceability matrix — Messaging (MSG-001..006)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MSG-001 One-to-one messaging | Master spec §Messages | Member → converse | `MSG-002`, `MSG-003`, `MSG-004`, `MSG-006`, `GLO-011` | `POST /v1/conversations`, `/messages` | `messaging`.conversation, message | T-03 IDOR; T-08 no content in push/log | `MSG-001-*` (8) | `SPECIFIED` |
| MSG-002 Delivery and read states | Master spec §Messages | Member → know receipt | `MSG-002`, `MSG-007`, `MSG-008` | `POST /v1/conversations/:id/read` | `messaging`.read_state | Monotonic `read_seq`; never regress | `MSG-002-*` (4) | `SPECIFIED` |
| MSG-003 Message requests | Feature register | Member → filter strangers | `MSG-005` | `GET /v1/message-requests` | `messaging`.request | `LATER` (R2); timing = OD-37 | `MSG-003-*` (3) | `BLOCKED` — `LATER` |
| MSG-004 Conversation list, search, attachments | Master spec §Messages | Member → find thread | `MSG-001`, `MSG-009`, `GLO-011` | `GET /v1/conversations` | `messaging` | Attachment type caps (T-06) | `MSG-004-*` (6) | `SPECIFIED` |
| MSG-005 Voice notes | Feature register | Member → speak | `MSG-002`, `GLO-011` | `POST /v1/messages` (audio) | `messaging`.message | `LATER` (R2); duration cap | `MSG-005-*` (3) | `BLOCKED` — `LATER` |
| MSG-006 Group messages | Feature register | Member → group chat | `MSG-007`, `MSG-008` | `POST /v1/groups/:id/messages` | `messaging`.group_thread | Membership check per send | `MSG-006-*` (5) | `SPECIFIED` |

---

## 7. Traceability matrix — Marketplace core (MKT-001..005, 009, 010, 015)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MKT-001 Marketplace home, shelves, categories | Master spec §Marketplace | Buyer → discover goods | `MKT-001` | `GET /v1/marketplace/home` | `catalogue`.category, shelf | C1 output; gate state from `/v1/config` | `MKT-001-*` (5) | `SPECIFIED` |
| MKT-002 Search, filters, sort, recommendations | Master spec §Marketplace | Buyer → narrow choice | `MKT-002`, `MKT-004`, `GLO-010` | `GET /v1/marketplace/search` | `search`.product_index | Pagination caps (T-14) | `MKT-002-*` (7) | `SPECIFIED` |
| MKT-003 Product details, variants, stock, specs | Master spec §Product | Buyer → evaluate | `MKT-003`, `SHR-002` | `GET /v1/products/:id` | `catalogue`.product, variant | Canonical product identity across 6 surfaces | `MKT-003-*` (6) | `SPECIFIED` |
| MKT-004 Shops, seller onboarding, verification | Master spec §Sellers | Seller → open shop | `MKT-005`, `CRT-009`, `CRT-010`, `BUS-011`, `BUS-012`, `SHR-003` | `POST /v1/shops`, `/verification` | `shop`.shop, verification | A4 C4 documents; OD-55 criteria | `MKT-004-*` (6) | `SPECIFIED` |
| MKT-005 Wishlist, collections, saved products | Feature register | Buyer → keep for later | `MKT-008`, `MKT-009`, `MKT-010` | `POST /v1/wishlist` | `catalogue`.wishlist_item | Own-data only (T-03) | `MKT-005-*` (4) | `SPECIFIED` |
| MKT-009 Seller Centre — listings, inventory, orders | Master spec §Seller Centre | Seller → operate | `BUS-001`, `BUS-002`, `BUS-003`, `BUS-004`, `BUS-005`, `BUS-006`, `ME-030`, `CRT-006`, `CRT-007`, `CRT-008` | `PATCH /v1/seller/listings/:id` | `catalogue`, `shop` | Stock ledger append-only; `CHECK on_hand>=0` | `MKT-009-*` (7) | `SPECIFIED` (split) |
| MKT-010 Shop and business profiles | Master spec §Shops | Visitor → trust a seller | `MKT-005`, `SHR-003` | `GET /v1/shops/:id` | `shop`.shop | Public projection excludes C3/C4 | `MKT-010-*` (4) | `SPECIFIED` |
| MKT-015 Product reviews and ratings | Feature register | Buyer → judge quality | `MKT-006`, `MKT-007`, `BUS-008` | `POST /v1/products/:id/reviews` | `catalogue`.review | Verified-purchase rule = gate-aware | `MKT-015-*` (5) | `SPECIFIED` |

**The R1 honesty link:** MKT-003, MKT-009 and MKT-015 each have a test asserting that **no enabled-looking
purchase control renders** while `commerce.enabled=false`. That is a product-integrity test, not a UI test — a
green build with a dead "Buy now" button is a failure.

---

## 8. Traceability matrix — Marketplace gated (MKT-006, 007, 008, 011, 012, 013, 014, 016)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MKT-006 Product-context messaging | Master spec §Negotiation | Buyer → ask seller | `MSG-010`, `BUS-007` | `POST /v1/conversations` (product context) | `messaging`, `catalogue` | Product context is a reference, not authority | `MKT-006-*` (5) | `SPECIFIED` |
| MKT-007 Cart and checkout | Master spec §Commerce | Buyer → buy | `MKT-011`, `MKT-012` | `POST /v1/cart`, `/checkout` | `order`.cart, checkout | `403 FEATURE_GATED`; OD-53 store policy | `MKT-007-*` (6) | `BLOCKED` — GATED |
| MKT-008 Orders and fulfilment | Master spec §Commerce | Buyer/seller → deliver | `MKT-013`, `MKT-014`, `MKT-015`, `BUS-005`, `BUS-006` | `GET /v1/orders/:id` | `order`.order | State machine + version guard | `MKT-008-*` (6) | `BLOCKED` — GATED |
| MKT-011 Promotions, campaigns, ads | Feature register | Seller → promote | `BUS-009`, `BUS-010` | `POST /v1/promotions` | `catalogue`.promotion | `LATER` (R2) | `MKT-011-*` (3) | `BLOCKED` — LATER |
| MKT-012 Disputes and returns | Master spec §Disputes | Buyer → resolve | `MKT-016`, `ADM-009` | `POST /v1/disputes` | `order`.dispute | LQ-06 consumer-protection review | `MKT-012-*` (5) | `BLOCKED` — GATED |
| MKT-013 Refunds | Master spec §Refunds | Buyer → money back | `MKT-015`, `ADM-009` | `POST /v1/refunds` | `wallet`.ledger | Two-person approval; LQ-05 | `MKT-013-*` (6) | `BLOCKED` — GATED |
| MKT-014 Handover and inspection model | Marketplace experience | Buyer + seller → meet/exchange | `MKT-014`, `MKT-015` | `POST /v1/orders/:id/handover` | `order`.handover | R1 live path; no money held | `MKT-014-*` (4) | `SPECIFIED` |
| MKT-016 Seller payouts | Master spec §Payouts | Seller → get paid | — (gated seller-payout capability; no dedicated R1 route) | `POST /v1/payouts` | `wallet`.payout | LQ-05 + LQ-09; two-person approval | `MKT-016-*` (6) | `BLOCKED` — GATED |

---

## 9. Traceability matrix — Wallet, Payments, AI (WAL, PAY, AI)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| WAL-001 Wallet home, ledger history and receipts | Master spec §Wallet | User → view Wallet home and activity | `ME-009`, `ME-010`, `ME-011` | `GET /v1/wallet`, `GET /v1/wallet/entries` | `wallet.account`, `wallet.ledger` | **GATED — hidden in R1; no Wallet UI or balance** | `WAL-001-*` (5) | `BLOCKED` — GATED |
| WAL-002 Internal transfers, limits and risk controls | Master spec §Wallet | User → transfer value safely | `ME-014` | `POST /v1/wallet/transfers` | `wallet.transfer`, `wallet.ledger` | **GATED — no R1 transfer route or capability** | `WAL-002-*` (4) | `BLOCKED` — GATED |
| WAL-003 External funding/payouts, disputes and reconciliation | Master spec §Wallet | User/business → fund or pay out | `ME-012`, `ME-013` | funding-intent, withdrawal and reconciliation APIs (proposed) | `wallet.funding`, `wallet.payout`, `wallet.ledger` | **GATED — legal/provider/identity approval required** | `WAL-003-*` (4) | `BLOCKED` — GATED |
| WAL-004 Wallet onboarding, balance, currency, transaction detail, receipts and statements | Master spec §Wallet | User → access Wallet information | `ME-009`, `ME-010`, `ME-011` | `GET /v1/wallet`, entries, receipts and statements (proposed) | `wallet.account`, `wallet.ledger_entry`, `wallet.statement` | **GATED — no R1 Wallet onboarding, balance, receipt or statement** | `WAL-004-*` (8) | `BLOCKED` — GATED |
| WAL-005 Deposits/funding, withdrawals/payouts, internal transfers, bill payments, limits and fees | Master spec §Wallet | User → perform approved Wallet action | `ME-012`, `ME-013`, `ME-014` | Wallet action-intent APIs (proposed) | `wallet.action`, `wallet.ledger`, `wallet.fee` | **GATED — no R1 money movement or bill payment** | `WAL-005-*` (5) | `BLOCKED` — GATED |
| WAL-006 Payment status, reversals, failed/pending states, reconciliation, fraud checks, disputes and support | Master spec §Wallet | User/support → resolve a Wallet transaction | `ME-010`, `ME-011` | Wallet status, reversal and dispute APIs (proposed) | `wallet.payment_status`, `wallet.dispute`, `wallet.reconciliation` | **GATED — no R1 Wallet status, reversal or dispute UI** | `WAL-006-*` (5) | `BLOCKED` — GATED |
| PAY-001 Payment provider integration | Master spec §Payments | Buyer → pay | — (backend provider integration; no user-facing route) | `POST /v1/payments/intent` | `payment`.intent | Signed provider agreement | `PAY-001-*` (6) | `BLOCKED` — GATED |
| PAY-002 Webhooks and reconciliation | Master spec §Payments | System → confirm | — (backend provider integration; no user-facing route) | `POST /v1/webhooks/payments` | `payment`.webhook_event | T-10 duplicate, T-11 out-of-order | `PAY-002-*` (7) | `BLOCKED` — GATED |
| AI-001 Assistant, conversations, attachments | AI specification | Member → get help | `GLO-002`, `ME-016` | `POST /v1/ai/conversations` | `ai`.conversation | OD-50 provider terms; C4 never assembled | `AI-001-*` (7) | `BLOCKED` — OD-50 |
| AI-002 Contextual writing and captions | AI specification | Creator/seller → draft | `CRT-002`, `CRT-004` | `POST /v1/ai/draft` | `ai`.generation | User confirmation before insert | `AI-002-*` (5) | `BLOCKED` — OD-50 |
| AI-003 Shopping and seller assistant | AI specification | Buyer/seller → advise | `MKT-003`, `BUS-013` | `POST /v1/ai/shop` | `ai` | `LATER`; needs MKT-003 depth | `AI-003-*` (3) | `BLOCKED` — LATER |
| AI-004 Voice, AI search, recommendations | AI specification | Member → find | `DISC-002`, `GLO-002` | `POST /v1/ai/search` | `search`, `ai` | `LATER`; SRCH-001 + provider review | `AI-004-*` (3) | `BLOCKED` — LATER |
| AI-005 AI Studio, history, prompt library | AI specification | Member → reuse | `ME-015` | `GET /v1/ai/history` | `ai`.conversation | 90-day retention; user delete | `AI-005-*` (4) | `BLOCKED` — OD-50 |

**Ledger note:** WAL-004 is the only feature in the product whose correctness is provable without a UI. Its
eight tests are all database-level and must run against real PostgreSQL. A green WAL-004 suite is a precondition
for ever flipping a money gate.

---

## 10. Traceability matrix — Platform (NTF, SRCH, GLO, REL, OBS)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| NTF-001 Notification centre | Master spec §Notifications | Member → catch up | `GLO-001`, `ADM-013` | `GET /v1/notifications` | `notification`.notification | T-08 no content in payload | `NTF-001-*` (5) | `SPECIFIED` |
| NTF-002 Push delivery | Master spec §Notifications | Member → be alerted | — (OS push-delivery capability; no dedicated screen) | outbox → push | `notification`.device | OD-24 push credentials | `NTF-002-*` (5) | `BLOCKED` — OD-24 |
| NTF-003 Preferences and quiet hours | Master spec §Notifications | Member → control noise | `ME-021`, `ADM-013` | `PATCH /v1/me/notifications` | `notification`.preference | Transactional cannot be disabled | `NTF-003-*` (4) | `SPECIFIED` |
| SRCH-001 Universal search | Master spec §Search | Member → find anything | `DISC-002`, `DISC-003` | `GET /v1/search` | `search`.index | Messages excluded (T-08) | `SRCH-001-*` (6) | `SPECIFIED` |
| SRCH-002 Trends and discovery ranking | Master spec §Discover | Member → see what's hot | `DISC-004` | `GET /v1/discover/trends` | `search`.trend | Ranking policy = PL decision | `SRCH-002-*` (4) | `SPECIFIED` |
| SRCH-003 People, creators, product search | Master spec §Search | Member → narrow | `AUTH-008`, `DISC-001`, `DISC-005`, `DISC-007`, `MKT-004` | `GET /v1/search?type=` | `search`.index | Blocking filter on every type | `SRCH-003-*` (5) | `SPECIFIED` |
| GLO-001 Localisation — Hausa, Igbo, Yoruba | Localisation rules | Member → use own language | `ME-022` | `GET /v1/i18n/:locale` | `platform`.locale | OD-25 native translators | `GLO-001-*` (5) | `BLOCKED` — OD-25 |
| GLO-002 Currency, timezone, number format | Market decision | Member → read money/time | `ME-022` | `/v1/config` | `platform`.config | Integer minor units end-to-end | `GLO-002-*` (6) | `SPECIFIED` |
| REL-001 Idempotency, retries, recovery | Engineering rules | System → survive retry | `GLO-007`, `GLO-012` | all mutating routes | `platform`.idempotency_key | T-07 key scoping | `REL-001-*` (7) | `SPECIFIED` |
| OBS-001 Logs, metrics, traces, alerts | Engineering rules | Operator → diagnose | `ADM-014`, `ADM-015` | internal | `platform`.log | OD-52 SDK; C3 redaction | `OBS-001-*` (5) | `BLOCKED` — OD-52 |
| OBS-002 Log redaction and PII safety | Security rules | Operator → not leak | `ADM-011`, `ADM-018` | internal | `platform`.log | T-09 deny-by-default allowlist | `OBS-002-*` (5) | `SPECIFIED` |

---

## 11. Traceability matrix — Safety, Admin, Business, Compliance

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SAF-001 Reporting and moderation queue | Safety rules | Member/moderator → act | `GLO-004`, `ME-019`, `ME-027`, `ADM-006`, `ME-026` | `POST /v1/reports`, `GET /v1/admin/reports` | `safety`.report | Append-only decision; severity order | `SAF-001-*` (7) | `SPECIFIED` |
| SAF-002 Moderation actions and SLAs | Safety rules | Moderator → enforce | `ADM-006`, `ADM-007`, `ME-028` | `POST /v1/admin/actions` | `safety`.moderation_action | OD-54 staffing | `SAF-002-*` (5) | `BLOCKED` — OD-54 |
| SAF-003 Blocking, muting, appeals | Safety rules | Member → protect; appellant → contest | `ME-019`, `ME-028`, `AUTH-011` | `POST /v1/blocks`, `/appeals` | `safety`.block, appeal | Reviewer ≠ decider constraint | `SAF-003-*` (6) | `BLOCKED` — OD-49 (age band) |
| ADM-001 Admin console and roles | Admin rules | Admin → operate | `ADM-001`, `ADM-010` | `GET /v1/admin/overview` | `admin`.role | T-04; 2FA mandatory; audit | `ADM-001-*` (6) | `SPECIFIED` |
| ADM-002 User and content administration | Admin rules | Admin → manage | `ADM-002`, `ADM-003`, `ADM-005` | `POST /v1/admin/users/:id/action` | `admin` | Two-person approval; audit row | `ADM-002-*` (6) | `SPECIFIED` |
| ADM-003 Audit log and privileged actions | Admin rules | Admin → accountable | `ADM-011`, `ADM-012` | `GET /v1/admin/audit` | `admin`.audit_log | Append-only DB grant; 24m retention | `ADM-003-*` (7) | `SPECIFIED` |
| ADM-004 Private Owner console | Admin rules | Owner → oversee | `ADM-012` | `GET /v1/owner/overview` | `owner` grant only | Step-up; staff 403; gated financial panels (LQ-05) | `ADM-004-*` (7) | `SPECIFIED` |
| ADM-005 Owner authority and access history | Admin rules | Owner → delegate | `ADM-011`, `ADM-012` | `POST /v1/owner/delegations` | `owner` grant only | Step-up; no self-escalation; immutable audit | `ADM-005-*` (7) | `SPECIFIED` |
| BIZ-001 Business profiles and teams | Master spec §Business | Business owner → organise | `ME-006`, `ME-007`, `SHR-005`, `BUS-012` | `POST /v1/businesses` | `business`.business, member | Role within business scoped | `BIZ-001-*` (5) | `SPECIFIED` |
| BIZ-002 Business analytics | Master spec §Business | Business owner → measure | `ME-008`, `ME-030`, `BUS-001`, `BUS-010` | `GET /v1/business/analytics` | `analytics`.event | C5 aggregation; no individual exposure | `BIZ-002-*` (4) | `SPECIFIED` |
| CMP-001 Terms and privacy acceptance | Compliance rules | All → consent | `AUTH-009`, `AUTH-010`, `ADM-017` | `POST /v1/consent` | `compliance`.consent | Versioned record | `CMP-001-*` (4) | `SPECIFIED` |
| CMP-002 Data export and portability | Privacy rules | Member → take data | `ME-020` | `POST /v1/me/export` | `compliance`.dsar | Bounded, audited | `CMP-002-*` (5) | `SPECIFIED` |
| CMP-003 Account deletion and retention | Privacy rules | Member → leave | `AUTH-012`, `ME-020`, `GLO-005` | `DELETE /v1/me` | `compliance`.tombstone | 5-step sequence; no ID reuse | `CMP-003-*` (6) | `SPECIFIED` |
| CMP-004 Consent and privacy settings | Privacy rules | Member → control | `ME-020`, `ME-024` | `PATCH /v1/me/privacy` | `compliance`.consent | No toggle for unbuilt feature | `CMP-004-*` (5) | `SPECIFIED` |
| CMP-005 Regulated financial disclosures | Legal | User → understand | `ME-029`, `ADM-004`, `ADM-019` | `GET /v1/legal/:doc` | `compliance`.legal_doc | Approved text required | `CMP-005-*` (3) | `BLOCKED` — GATED |
| CMP-006 Age policy and restricted mode | Compliance rules | Minor → safe use | `AUTH-012`, `ME-024`, `ADM-016` | `POST /v1/me/age-band` | `identity`.age_band | **OD-49 conflict** | `CMP-006-*` (5) | `BLOCKED` — OD-49 |
| CMP-007 Prohibited goods and content policy | Safety rules | Seller/moderator → classify | `AUTH-009`, `ME-025`, `ADM-005`, `ADM-017` | `GET /v1/legal/prohibited` | `compliance`.policy | Taxonomy v1 before listings | `CMP-007-*` (4) | `SPECIFIED` |
| CMP-008 Cookie and tracking consent | Privacy rules | Member → control tracking | `ME-020`, `ADM-018` | `POST /v1/consent/tracking` | `compliance`.consent | Analytics off by default | `CMP-008-*` (4) | `BLOCKED` — OD-26 |
| CMP-009 Platform rules and community guidelines | Compliance rules | All → know rules | `AUTH-009`, `ME-025`, `ADM-017` | `GET /v1/legal/guidelines` | `compliance`.legal_doc | Owner-approved text | `CMP-009-*` (3) | `SPECIFIED` |
| CMP-010 Transparency reporting | Compliance rules | Public → see enforcement | `ADM-014` | `GET /v1/transparency` | `analytics` | Aggregate only; C5 | `CMP-010-*` (3) | `SPECIFIED` |

---

## 12. Route coverage — every route reaches a feature

| Prefix | Routes in P1-003 §4 | Unique feature IDs referenced | Unowned routes |
|---|---:|---|---:|
| `AUTH-*` | 12 | `CMP-001`, `CMP-003`, `CMP-006`, `CMP-007`, `CMP-009`, `ID-001`, `ID-002`, `ID-003`, `SAF-003`, `SRCH-003` | 0 |
| `HOME-*` | 8 | `SOC-001`, `SOC-002`, `SOC-005`, `SOC-006` | 0 |
| `DISC-*` | 7 | `AI-004`, `SOC-003`, `SOC-004`, `SRCH-001`, `SRCH-002`, `SRCH-003` | 0 |
| `MKT-*` | 16 | `AI-003`, `MKT-001`, `MKT-002`, `MKT-003`, `MKT-004`, `MKT-005`, `MKT-007`, `MKT-008`, `MKT-010`, `MKT-012`, `MKT-013`, `MKT-014`, `MKT-015`, `SRCH-003`, `WAL-005` | 0 |
| `CRT-*` | 10 | `AI-002`, `CRT-001`, `CRT-002`, `CRT-003`, `CRT-004`, `MKT-004`, `MKT-009` | 0 |
| `MSG-*` | 10 | `MKT-006`, `MSG-001`, `MSG-002`, `MSG-003`, `MSG-004`, `MSG-005`, `MSG-006`, `SOC-006` | 0 |
| `ME-*` | 30 | `AI-001`, `AI-005`, `BIZ-001`, `BIZ-002`, `CMP-002`, `CMP-003`, `CMP-004`, `CMP-005`, `CMP-006`, `CMP-007`, `CMP-008`, `CMP-009`, `GLO-001`, `GLO-002`, `ID-002`, `ID-003`, `ID-004`, `MKT-009`, `NTF-003`, `SAF-001`, `SAF-002`, `SAF-003`, `SOC-004`, `SOC-007`, `WAL-001`, `WAL-002`, `WAL-003`, `WAL-004`, `WAL-006` | 0 |
| `BUS-*` | 13 | `AI-003`, `BIZ-001`, `BIZ-002`, `MKT-004`, `MKT-006`, `MKT-008`, `MKT-009`, `MKT-011`, `MKT-015`, `WAL-006` | 0 |
| `GLO-*` | 12 | `AI-001`, `AI-004`, `CMP-003`, `MKT-002`, `MSG-001`, `MSG-004`, `MSG-005`, `NTF-001`, `REL-001`, `SAF-001`, `SOC-001`, `SOC-002`, `SOC-003`, `SOC-007` | 0 |
| `SHR-*` | 6 | `BIZ-001`, `ID-002`, `MKT-003`, `MKT-004`, `MKT-010`, `SOC-002`, `SOC-004` | 1 |
| `ADM-*` | 19 | `ADM-001`, `ADM-002`, `ADM-003`, `ADM-004`, `ADM-005`, `AI-005`, `BIZ-001`, `CMP-001`, `CMP-005`, `CMP-006`, `CMP-007`, `CMP-008`, `CMP-009`, `CMP-010`, `MKT-008`, `MKT-012`, `MKT-013`, `NTF-001`, `NTF-003`, `OBS-001`, `OBS-002`, `SAF-001`, `SAF-002`, `WAL-004` | 0 |
| **Total** | **143** | **77 unique feature IDs across the registry** | **1** |

142 of the 143 routes resolve to at least one Feature Register ID. The single exception is `SHR-001`
(`/`, the public root marketing entry), a platform surface with no feature owner; it is retained
deliberately as the store-listing entry point and is declared here rather than silently counted as covered. No route is a destination nobody asked
for, and no feature is unreachable.

---

### 12.1 Route acceptance test traceability (38 tests)

The 38 acceptance tests defined in P1-003 §11 are first-class test entries, not a count-only reference. The scope column names the canonical route IDs, route families or registry-wide rule each assertion covers. The linked feature/control column points to the requirement and control families; route-wide assertions intentionally cover more than one feature. Each entry has the accountable route-contract owner. All 38 remain **NOT RUN** because they require the integrated Phase 2 app/runtime; no repository check or POC result is substituted for them.

| Test ID | Route scope | Linked feature / control | Assertion | Pass condition | Test state | Accountable owner |
|---|---|---|---|---|---|---|
| `RT-001` | All 143 routes in P1-003 §4; parent/child links in §§5–6. | All 81 feature rows; shared route/navigation contract. | Every registered route is reachable through its declared parent/navigation entry; no orphan route. | No orphan routes. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-002` | Canonical destinations in P1-003 §§2.2 and 4.1–4.10; canonical profile, product, shop, conversation and shared-link destinations. | All route-owning features and canonical-destination ownership. | Each concept resolves to exactly one canonical authenticated destination; redirects/previews resolve to it without creating duplicates. | No duplicates. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-003` | All 143 route IDs in P1-003 §4 compared with prior accepted registry history. | All route-owning features; route-registry governance. | A published route ID is never reused or repurposed; retirement is recorded and IDs remain reserved. | Registry diff check. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-004` | All 143 route rows in P1-003 §4 plus auth, role and failure rules in §§7–10. | ID-001/003/004, SOC-007, SAF-*, ADM-*, MKT-*, MSG-*; all route-level controls. | Every route declares authentication and role requirements and has a defined denial/not-found/gated/error outcome. | Registry completeness check. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-005` | All path-bearing routes in P1-003 §4 and deep-link rules in §9; overlays/sheets retain documented non-route behaviour. | All route-owning features and shared-link platform surfaces. | Every registered path resolves to its same canonical route and resource identifier; redirects preserve the requested target. | Path/deep-link parity. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-006` | Externally shareable and notification deep-link paths, including SHR-002..SHR-006 and protected routes reached through links. | Identity, messaging, Marketplace, social and platform link handling. | No URL path, query, fragment or payload contains access tokens, credentials, message bodies or personal data. | Link audit. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-010` | All detail routes with a declared parent in P1-003 §4; stack rules in §§2.3, 5 and 6. | All route-owning features. | Back from a detail route returns exactly one level to its declared parent/origin without duplicating or skipping a route. | Destination matches parent. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-011` | Four stack-tab roots: HOME-001, DISC-001, MSG-001 and ME-001; previous-tab history in §2.3. | SOC-001, SRCH-003, MSG-001, ID-004; Create sheet rules. | Back at a non-root tab root returns to the previously selected tab; Create restores the underlying tab. | Tab switches, no exit. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-012` | HOME-001 Home root and app-shell exit behaviour in §§2.3 and 7. | SOC-001; platform navigation. | Back at Home root exits the app rather than switching tabs or reopening an overlay. | Exits. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-013` | HOME-001, DISC-001, MSG-001 and ME-001 roots and their descendants in §4. | Social, Discover/search, messaging, profile/settings and Marketplace entry routes. | Switching tabs preserves each stack and scroll offset for the session without resetting or needlessly refetching fresh lists. | State preserved. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-014` | HOME-001, DISC-001, MSG-001 and ME-001 tab roots; Create sheet rules in §2.2. | CRT-004 plus four stack-tab feature areas. | Re-tapping the selected tab pops its stack to root; re-tapping at root scrolls to top; Create dismisses to the previous tab. | Correct both times. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-015` | GLO-001..GLO-012 shared overlays/sheets and CRT-001 Create sheet; stack rules in §§2.2–2.3. | GLO-001..012, CRT-001/004, SOC-001/002, MSG-001/004, CMP-003. | Back dismisses the presented overlay/sheet and returns to the unchanged underlying route and tab. | Route unchanged. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-016` | CRT-002..CRT-008 composer, media, draft and listing-edit flows; unsaved form state in screen specifications. | CRT-002/003, CRT-004, MKT-009; create/listing editing. | Back from an unsaved composer or listing editor presents discard confirmation; retention or discard is explicit. | Confirmation shown. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-017` | MKT-011 cart, MKT-012 checkout and MKT-013 completion; transition in P1-003 §6. | MKT-007/008/012/013; gated commerce journey. | After completion/confirmation, Back cannot re-enter checkout or replay a paid transition. | Cannot reach MKT-012 by Back. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-018` | All Android app-shell route transitions and Back-stack destinations in P1-003 §§2, 5–6. | All mobile route-owning features; platform navigation. | Android predictive Back preview matches the route/overlay that will actually be revealed. | Preview matches. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-019` | All iOS app-shell detail, modal and sheet transitions in P1-003 §§2, 5–6. | All mobile route-owning features; platform navigation. | iOS edge-swipe pops one route; interception is limited to documented cases. | No global disable. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-020` | All declared navigation flows in P1-003 §§5–6, including auth, Marketplace, messaging, seller and overlay journeys. | All route-owning features. | No specified journey exceeds the six-route practical stack depth; overflow is restructured per contract. | Depth audit. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-030` | Protected routes in P1-003 §4 plus AUTH-001..AUTH-012; pending-target rules in §9. | ID-001/003, CMP-001/003/006 and all protected feature routes. | A signed-out user authenticates, then returns to the originally requested permitted target; no target is lost or opened before auth. | Target opens after sign-in. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-031` | Dynamic resource routes for product/shop/profile/conversation/order/listing/report/admin surfaces; error/not-found handling in §9 and P1-004 S-59. | MKT-003/004, MKT-005, ID-002, MSG-001/002, MKT-014/015, BIZ-001, ADM-002/003 and platform error handling. | A deleted or unavailable target resolves to a not-found state with a usable recovery path and no private-resource disclosure. | No dead end. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-032` | ME-002 authenticated profile and SHR-004 signed-out public profile. | ID-002, SOC-004; profile privacy controls. | A private profile is indistinguishable from a non-existent profile to an unauthorized visitor. | Not-found response. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-033` | MSG-002 one-to-one, MSG-007 group and MSG-010 product-context conversations. | MSG-001..MSG-006, MSG-007/008, MKT-006, SOC-006. | A non-participant receives the same not-found behaviour as an absent conversation; no membership or existence leak. | Not access denied. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-034` | Every read surface returning content/user/shop/message data where block rules apply across HOME, DISC, MKT, MSG, ME and SHR. | SOC-007, SAF-001/003 and all modules consuming protected content. | A blocked relationship cannot reveal content/resource existence through feeds, search, profiles, Marketplace, messaging or shared links. | Block not disclosed. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-035` | Every route attached to a GATED disposition in P1-001/P1-006-B; includes commerce/order, financial and regulated admin surfaces. | All GATED feature IDs; DEC-020 and P1-006-B controls. | Every gated destination shows the explanatory disabled state; no active-looking purchase, wallet or financial control is available. | No raw error, no fake control. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-036` | Pending deep-link lifecycle across auth, protected routing and shared-link resolution; AUTH-001..AUTH-006 plus P1-003 §9. | ID-001/003, SHR-002..SHR-006 and route restoration. | A pending target expires at the specified bounded lifetime and cannot reappear after expiry, logout or account switch. | Does not resurface. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-037` | Dynamic product/shop/content destinations, especially MKT-003..MKT-010 and MKT-011..MKT-016. | MKT-001..MKT-016, SRCH-001/003, catalogue and orders. | An outdated target returns current authoritative content/availability; no stale price or stock is rendered as current. | No stale-price display. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-038` | Notification centre and notification destinations for buyer/seller, messaging, order, safety and account events; GLO-001 and P1-003 §10. | NTF-001..NTF-003, MSG-001/002, MKT-014/015, BUS-001..BUS-013, ID-003 and SAF-*. | Notification deep links resolve to the permitted destination for the recipient's current role and membership. | Buyer/seller targets differ correctly. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-039` | Push payload producers and route targets for messages, moderation, financial/order and account events. | NTF-001/002/003, MSG-001..MSG-010, SAF-001/002, MKT-014/015, WAL-001..WAL-006. | Push payloads contain only minimum routing metadata; message text, enforcement reasons, order values and personal data are absent. | Payload audit. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-050` | CRT-002 post composer, CRT-004 edit and CRT-005 drafts; process death/relaunch. | CRT-001..CRT-003 and AI-002 where drafts assist composition. | A saved/autosaved composer draft restores exactly after process termination, without duplicate publication or silent loss. | Content restored exactly. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-051` | CRT-006..CRT-008 listing creation/edit/inventory plus BUS-002..BUS-004 seller listing surfaces. | MKT-009, MKT-004, BIZ-001; seller listing data. | Server-backed listing draft/edits survive process termination and restore to the correct seller/listing context. | Server draft restored. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-052` | Financial route family: ME-009..ME-014, MKT-012..MKT-016 and ADM-008/ADM-009 where financial/order data is shown. | WAL-001..WAL-006, PAY-001/002, MKT-007/008/012/013/016, ADM-003/004. | After relaunch, sensitive financial/order routes show loading then fresh server data; cached balances/transactions are never shown as current. | Loading state, then server data. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-053` | Four app-shell tab roots HOME-001, DISC-001, MSG-001 and ME-001; Create sheet has no separate restorable tab stack. | SOC-001, SRCH-003, MSG-001, ID-004, CRT-004. | After termination, tabs restore at their roots; no arbitrary deep stack or sheet is unexpectedly reopened. | Bounded restoration. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-054` | MSG-002, MSG-007 and MSG-010 conversation surfaces reached from MSG-001 or product context. | MSG-001..MSG-006, MKT-006, SOC-006. | Conversation restoration resumes at the last-read boundary with correct ordering/unread position, not the beginning. | Correct boundary. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-055` | Marketplace filters/results: MKT-001..MKT-010 and GLO-010. | MKT-001..MKT-005, MKT-008..MKT-010, SRCH-003. | Filters survive background/foreground within a session and reset on full process termination as specified. | As specified. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-060` | ME-008 identity switch while in BUS-001 Seller Centre; destination MKT-001. | ID-004, BIZ-001/002, MKT-009. | Switching from business to personal identity inside Seller Centre returns to Marketplace, never an unauthorized seller route. | No unauthorized route. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-061` | ME-008 and in-flight mutations from business context, including BUS-002..BUS-013 and CRT-006..CRT-010. | ID-004, BIZ-001, MKT-009; all seller mutation endpoints. | A role/identity switch cannot retarget an already-submitted mutation to the new identity; operation completes under original principal or is cancelled. | Original identity or cancelled. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-062` | Every route whose owning feature is GATED in P1-001/P1-006-B; payment, wallet movement, checkout, order and regulated admin routes. | All GATED feature IDs; DEC-020, CMP-005 and provider/legal gates. | With all gates closed, every gated route renders a truthful explanation and exposes no enabled-looking action. | No enabled-looking control. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-063` | CRT-006 seller-listing entry, CRT-009 shop creation, CRT-010 verification and BUS-001..BUS-013 Seller Centre. | MKT-004/009/011, BIZ-001/002, ID-004. | A signed-in non-seller is directed into shop creation/onboarding rather than an error or unauthorized seller surface. | Not an error screen. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |
| `RT-064` | All canonical route destinations and deeplink/notification navigation paths across P1-003 §§4, 6 and 9. | All route-owning features and platform navigation. | A rapid double-tap or duplicate delivery resolves to one stack entry and one destination; it is not stacked twice. | Single route. | **NOT RUN** — Phase 2 integrated runtime | Project Lead |

## 13. Threat coverage — every threat has a test and an owning feature

| Threat | Test | Feature(s) that carry the control |
| --- | --- | --- |
| T-01 credential stuffing | `SEC-T01-a/b` | ID-001 |
| T-02 session theft | `SEC-T02` | ID-001, ID-003 |
| T-03 IDOR | `SEC-T03-a..e` | All read/write features; MSG-001, MKT-003, MKT-009 |
| T-04 privilege escalation | `SEC-T04-a/b` | ADM-001, ADM-002, ADM-003 |
| T-05 SSRF | `SEC-T05` | CRT-001 |
| T-06 content-type confusion | `SEC-T06-a/b` | CRT-001, MSG-004 |
| T-07 idempotency poisoning | `SEC-T07` | REL-001 |
| T-08 message disclosure | `SEC-T08-a/b/c` | MSG-001, NTF-001, SRCH-001 |
| T-09 log PII leakage | `SEC-T09` | OBS-002 |
| T-10 duplicate webhook | `SEC-T10-a..c` | PAY-002 |
| T-11 out-of-order webhook | `SEC-T11` | PAY-002 |
| T-12 inventory oversell | `SEC-T12` | MKT-009 |
| T-13 mass assignment | `SEC-T13` | ID-002, all mutations |
| T-14 resource exhaustion | `SEC-T14-a/b` | All list endpoints, CRT-001 |
| T-15 minor exploitation | `SEC-T15` | CMP-006, SAF-003 |
| T-16 export exfiltration | `SEC-T16` | CMP-002, ADM-002 |

Sixteen threats, sixteen test groups, every one mapped to the feature that must carry the control.

---

## 14. Gaps this matrix exposed

Recording these is the point of building the matrix. Each is a real finding, not a formatting complaint.

| # | Gap | Consequence | Resolution |
| --- | --- | --- | --- |
| GAP-01 | `SRCH-002` trend ranking has no policy owner beyond "PL decision" | Ranking can ship inconsistent with the product promise | Added as OD-56 |
| GAP-02 | `MKT-015` verified-purchase reviews depend on orders, which are gated | Reviews cannot be "verified purchase" in R1 | Split: unverified reviews in R1, verified badge when MKT-008 opens |
| GAP-03 | `BIZ-002` analytics has no defined aggregation floor | Could expose individual behaviour | Set k-anonymity floor in Phase 2 task |
| GAP-04 | `CMP-010` transparency reporting needs SAF-001 data that does not exist yet | Empty report at launch | Publish only after 90 days of moderation data |
| GAP-05 | `NTF-002` push has no credential owner | Notifications silently fail | OD-24 already open; escalate in P1-008 |
| GAP-06 | `AI-001`..`AI-005` all blocked on one decision (OD-50) | A single unresolved contract blocks five features | Escalated to P1-008 as the highest-leverage decision |
| GAP-07 | `GLO-001` needs three language translators; no owner | Cannot claim localisation | OD-25 open; R1 English-only must be stated honestly |

---

## 15. Acceptance for P1-007-A

1. All 81 Feature Register IDs appear in exactly one matrix row. ✅
2. Every row carries requirement, persona, route, API/event, data owner, control and test IDs. ✅
3. 142 of 143 routes resolve to a feature, with the single documented exception above; zero orphan features in either direction. ✅
4. All 16 threats map to a test group and an owning feature. ✅
5. Every gated and later feature is marked `BLOCKED` with its specific gate or decision named. ✅
6. No row claims `PASS`. Every Phase 1 product-acceptance case is `NOT RUN`; separate Phase 0 POC
   tests are not substituted for these release acceptance cases. ✅
7. Seven genuine gaps are recorded with consequences and resolutions rather than smoothed over. ✅
8. All 38 route-acceptance test IDs from P1-003 §11 appear exactly once in §12.1, are linked to route scope and owning feature/control, and are explicitly `NOT RUN` until the integrated runtime exists. ✅

---

## Appendix — Change-impact (change impact) procedure (canonical plan P1-007 required work)

The plan requires a procedure so that a changed feature or contract updates dependent screens, APIs
and tests. This matrix is only trustworthy if it is maintained:

1. **Identify impact.** From the changed row, follow the chain outward: feature ID → routes →
   APIs/events → data owner → controls → tests. The matrix columns exist precisely to make this
   traversal mechanical.
2. **Classify the change.** Additive (no downstream edit), behavioural (dependent tests must be
   re-derived), breaking (routes/contracts change; version per P1-005-B Appendix B).
3. **Update the canonical artifact** and the decision log together; never edit one without the other.
4. **Obtain owner approval** for scope, visual, architecture, data, security or compliance changes.
5. **Re-derive acceptance tests** rather than reusing assertions that no longer describe the intent.
6. **Preserve history.** Superseded decisions are annotated with the superseding ID, never deleted.

**Accountability.** Every row carries one accountable owner and a reviewer; shared contracts (identity,
messaging, marketplace, ledger) additionally require the cross-workstream review the plan mandates
before being locked. A row with no owner is a defect.
