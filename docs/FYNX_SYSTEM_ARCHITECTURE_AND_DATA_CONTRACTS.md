# FYNX 2.0 — System Architecture and Data Contracts

**Document ID:** ARC-001  
**Status:** Phase 1 architecture blueprint standard — detailed diagrams/contracts and stack lock outstanding  
**Version:** 0.1 · 2026-12-11  
**Authority:** Architecture Decisions and approved Decision Log entries.  
**Purpose:** Make system boundaries, data ownership and cross-module integration explicit before implementation.

> This is a required architecture deliverable and contract template, not a claim that unresolved technology choices or schemas are approved. The mobile framework remains subject to POC review. The backend modular-monolith direction remains provisional. Do not infer final schema, region, hosting topology or service decomposition from examples.

## 1. Architecture views required

The architecture pack MUST maintain current, version-controlled diagrams for:

1. System context: users, mobile clients, FYNX backend/worker and external providers.
2. Container/deployment: mobile apps, API, workers, PostgreSQL, object storage, push, AI and third-party integrations, with environment boundaries.
3. Module/component: module responsibilities, public interfaces and allowed dependencies.
4. Critical sequence diagrams: sign-in/session, publish media, send message, search, product listing, checkout/payment callback, delivery/inspection, dispute/refund, AI tool confirmation and account deletion.
5. Data-flow/trust-boundary diagrams: personal data, private messages, media, payment references, AI provider processing, admin access and third-party SDK flows.
6. Deployment/network/security view: ingress, identity, secrets, network boundaries, backups and operational access.

Each diagram needs title, scope, legend, owner, version/date, assumptions, decision references and links to detailed contracts. Mermaid source or another reviewable editable source MUST live in GitHub; rendered images alone are insufficient.

## 2. Module ownership contract

Use business capability boundaries. The following are proposed initial modules consistent with the current architecture baseline; exact package names and deployment boundaries remain subject to approved architecture decisions.

| Module | Owns authoritative rules/data | Other modules must use |
|---|---|---|
| Identity & Access | accounts, sessions, credentials, role grants, recovery | identity/authorization interfaces |
| Profiles & Shops | personal/business profile, shop identity, shop staff scope | profile/shop interfaces |
| Social & Content | posts, comments, reactions, follows, Status visibility | content interfaces/events |
| Media | upload authorization, media metadata, processing and access policy | media lifecycle interface |
| Messaging | conversations, participants, messages, receipts, requests | messaging interface/events |
| Groups & Communities | membership, roles, community content and moderation state | membership/community interface |
| Discovery & Search | indexing, query policy, ranking inputs and result access filtering | search interface |
| Marketplace Catalogue | products, variants, listing state, seller/shop ownership | catalogue interface |
| Orders & Fulfilment | order lifecycle, fulfillment, receipt and inspection | order interface/events |
| Payments & Ledger | provider references, immutable financial entries, reconciliation | payment/ledger interface |
| Trust & Safety | reports, blocks, moderation cases, appeals and policy outcomes | trust/safety interface |
| AI | tool registry, AI sessions, provider abstraction, usage and confirmation | authorized capability interface |
| Notifications | delivery preferences, templates, attempts and deep-link routing | notification interface |
| Administration & Audit | privileged workflows, staff scope, audit events | audited admin interfaces |
| Platform Services | localization, configuration, observability and feature gates | shared platform contracts |

No module may directly mutate another module's tables or bypass its authorization/business rules. A shared database does not mean shared ownership.

## 3. Canonical data ownership and invariants

The architecture must explicitly define one canonical record/ID for each business entity. At minimum:

- One user/account identity with linked personal and business/shop identities.
- One canonical product/listing identity reused by product detail, Home/Discover cards, shopfront, chat, cart, order, review, inventory and permitted ads.
- One canonical order identity shared by buyer order management, seller operations, notifications, tracking and order-linked chat.
- One conversation/message identity with participant and audience authorization.
- One media asset identity with owner, purpose, processing state, audience and retention policy.
- One authoritative payment/provider reference and immutable financial-operation/ledger records; client state is never authoritative.
- One moderation/support case identity with access scope, evidence handling and audit.

Every entity specification must include: identifier strategy, owning module, fields and types, nullability, uniqueness, foreign-key/relationship rules, tenant/user scope, lifecycle/state, data classification, retention/deletion, audit policy, indexes/query patterns and migration/backfill strategy.

## 4. ERD and data dictionary acceptance

Before database implementation, create an editable entity-relationship diagram and data dictionary for each domain. Each table/aggregate must identify its owner, primary key, foreign keys, constraints, indexes, soft/hard deletion semantics, PII classification, retention, audit and migration strategy. Include cardinality and cross-domain references. Avoid storing duplicated copies of mutable product, shop, user, order or payment truth in feed/chat/search projections; projections must identify source-of-truth and refresh/rebuild strategy.

Money and inventory require explicit invariants and concurrency handling. Payment/ledger entries are append-only where required; corrections use compensating entries, never silent edits. Inventory reservation, order state, payment state, protected-funds state, fulfillment state, dispute/refund and payout are separate but coordinated state machines. Do not collapse them into one status field.

## 5. State-machine contract

For every lifecycle entity, document:
- States and meaning.
- Allowed transitions and the actor/system allowed to request each.
- Preconditions and invariant checks.
- Side effects and emitted events.
- Idempotency/deduplication behavior.
- Timeout/expiry and retry behavior.
- Cancellation, reversal, compensation and dispute behavior.
- Audit record and user-visible explanation.

Mandatory state machines: account/session, content publication/moderation, media processing, conversation/message delivery, group/community membership, product/listing/inventory, cart, order, payment, ledger operation, fulfillment, receipt/inspection, dispute, refund, payout (gated), AI action confirmation, support case and moderation case.

## 6. Integration and consistency patterns

- Define synchronous module interfaces and asynchronous event contracts explicitly.
- Events are versioned, immutable facts; include event ID, type/version, occurred-at, producer, aggregate ID/version, correlation/causation IDs and privacy classification.
- Consumers must be idempotent, tolerate duplicate/out-of-order delivery where applicable and expose retry/dead-letter/replay procedures.
- Use transactional outbox/inbox or an explicitly approved equivalent for database-to-event consistency.
- Avoid distributed transactions. Define saga/compensation behavior for multi-step workflows.
- Provider callbacks/webhooks are untrusted until signature, timestamp/replay window, reference, amount, currency and expected state are verified server-side.
- External provider outages must not create fake success or lose durable user intent.

## 7. Architecture decision records (ADRs)

Every material architecture choice uses an ADR with: ID, title, date, status (proposed/accepted/deprecated/superseded), context, constraints, options considered, decision, positive/negative consequences, security/privacy/compliance impact, operational/cost impact, migration/reversal plan, owner and evidence. Do not mark an ADR accepted solely because a POC exists.

## 8. Required Phase 1 outputs

- System context, container/deployment and module/component diagrams.
- Critical journey sequence diagrams and trust/data-flow diagrams.
- Domain ownership map and canonical entity glossary.
- ERD/data dictionary and state-machine catalogue.
- Integration/event catalogue and consistency/recovery patterns.
- ADRs for mobile framework, backend framework/runtime, persistence/queue, realtime, media, push, AI provider, environments and deployment/security boundaries.
- Explicit TBD/OPEN list with owner, decision needed, due gate and blocked work.

No architecture artifact may claim a final stack or schema until the corresponding Decision Log/ADR is approved. 
