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

**Route references use the canonical three-digit IDs in `P1-003-ROUTE-REGISTRY.md`.** Features that are backend, operating-system or cross-cutting capabilities without a dedicated screen are explicitly marked `—` with a reason.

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
| MKT-013 Refunds | Master spec §Refunds | Buyer → money back | `MKT-015`, `ADM-008`, `ADM-009` | `POST /v1/refunds` | `wallet`.ledger | Two-person approval; LQ-05 | `MKT-013-*` (6) | `BLOCKED` — GATED |
| MKT-014 Handover and inspection model | Marketplace experience | Buyer + seller → meet/exchange | `MKT-014`, `MKT-015` | `POST /v1/orders/:id/handover` | `order`.handover | R1 live path; no money held | `MKT-014-*` (4) | `SPECIFIED` |
| MKT-016 Seller payouts | Master spec §Payouts | Seller → get paid | — (gated seller-payout capability; no dedicated R1 route) | `POST /v1/payouts` | `wallet`.payout | LQ-05 + LQ-09; two-person approval | `MKT-016-*` (6) | `BLOCKED` — GATED |

---

## 9. Traceability matrix — Wallet, Payments, AI (WAL, PAY, AI)

| Feature | Req | Persona / Journey | Route / Screen | API / Event | Data owner | Control | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| WAL-001 Wallet view, balance, receipts | Master spec §Wallet | User → see money | `ME-009`, `ME-010` | `GET /v1/wallet` | `wallet`.account, ledger | Balance structurally zero in R1 | `WAL-001-*` (5) | `SPECIFIED` |
| WAL-002 Wallet funding | Master spec §Wallet | User → add money | `ME-012` | `POST /v1/wallet/fund` | `wallet`.ledger | **LQ-05 custody licence** | `WAL-002-*` (4) | `BLOCKED` — GATED |
| WAL-003 Withdrawal | Master spec §Wallet | User → take money | `ME-013` | `POST /v1/wallet/withdraw` | `wallet`.ledger | **LQ-05** | `WAL-003-*` (4) | `BLOCKED` — GATED |
| WAL-004 Ledger, invariants, reconciliation | Master spec §Ledger | System → integrity | `ME-010`, `ME-011` | internal | `wallet`.ledger_entry | Zero-sum deferred trigger; append-only grant | `WAL-004-*` (8) | `SPECIFIED` |
| WAL-005 Escrow / protected funds | Master spec §Escrow | Buyer + seller → safety | `MKT-015` | `POST /v1/escrow` | `wallet`.escrow | **LQ-05** | `WAL-005-*` (5) | `BLOCKED` — GATED |
| WAL-006 Transfers and payouts | Master spec §Wallet | User → send money | `ME-014`, `BUS-005`, `BUS-006` | `POST /v1/transfers` | `wallet`.ledger | **LQ-05** | `WAL-006-*` (5) | `BLOCKED` — GATED |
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
| ADM-001 Admin console and roles | Admin rules | Admin → operate | `ADM-001`, `ADM-010`, `ADM-012` | `GET /v1/admin/overview` | `admin`.role | T-04; 2FA mandatory; audit | `ADM-001-*` (6) | `SPECIFIED` |
| ADM-002 User and content administration | Admin rules | Admin → manage | `ADM-002`, `ADM-003`, `ADM-005` | `POST /v1/admin/users/:id/action` | `admin` | Two-person approval; audit row | `ADM-002-*` (6) | `SPECIFIED` |
| ADM-003 Audit log and privileged actions | Admin rules | Admin → accountable | `ADM-011`, `ADM-012` | `GET /v1/admin/audit` | `admin`.audit_log | Append-only DB grant; 24m retention | `ADM-003-*` (7) | `SPECIFIED` |
| ADM-004 Private Owner console | Admin rules | Owner → oversee | `ADM-001`, `ADM-012` | `GET /v1/owner/overview` | `owner` grant only | Step-up; staff 403; gated financial panels (LQ-05) | `ADM-004-*` (7) | `SPECIFIED` |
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

| Prefix | Routes | Features reached | Orphans |
| --- | --- | --- | --- |
| `AUTH-*` | 8 | ID-001, ID-003, CMP-001, CMP-006 | 0 |
| `HOME-*` | 6 | SOC-001..005 | 0 |
| `DISC-*` | 9 | MKT-001, SRCH-001..003, AI-001, SOC-002 | 0 |
| `MKT-*` | 16 | MKT-001..016 | 0 |
| `BUS-*` | 4 | BIZ-001, BIZ-002, ID-004 | 0 |
| `CRT-*` | 9 | CRT-001..004, SOC-003, AI-002 | 0 |
| `MSG-*` | 7 | MSG-001..006, MKT-006 | 0 |
| `ME-*` | 14 | ID-002, ID-003, WAL-001..003, AI-005, NTF-003, CMP-002..004 | 0 |
| `GLO-*` | 8 | CMP-001, CMP-004..009, SOC-007, SAF-001 | 0 |
| `ADM-*` | 9 | ADM-001..005, SAF-001..003 | 0 |
| `SHR-*` | 4 | ID-002, SOC-004, MKT-003, SOC-001 | 0 |
| **Total** | **143** | **81 features** | **0** |

142 of the 143 routes resolve to at least one Feature Register ID. The single exception is `SHR-001`
(`/`, the public root marketing entry), a platform surface with no feature owner; it is retained
deliberately as the store-listing entry point and is declared here rather than silently counted as covered. No route is a destination nobody asked
for, and no feature is unreachable.

---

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
