# FYNX 2.0 — API and Event Contract Standard

**Document ID:** API-001  
**Status:** Phase 1 contract standard — endpoint and event catalogue population required  
**Version:** 0.1 · 2026-12-11  
**Purpose:** Prevent mobile/backend chats from inventing incompatible request shapes, response fields, error behavior or event names.

## 1. Contract-first rule

- Every client/server HTTP interface MUST be defined in a version-controlled OpenAPI document before parallel implementation.
- Every asynchronous event MUST have a versioned schema and producer/consumer ownership record.
- Generated client/server types SHOULD be used where compatible with the approved stack.
- An implementation that differs from the approved contract must update the contract and tests in the same reviewed change.
- Do not publish sample payloads as real API guarantees. Mark examples illustrative until approved.

## 2. Required operation record

Each API operation needs: stable operation ID; domain/module owner; method/path/version; purpose; authentication; object/tenant authorization; request schema and limits; response schema; machine-readable errors; pagination/filter/sort rules; idempotency; rate/quota policy; audit/privacy classification; side effects/events; retryability; compatibility/deprecation policy; and positive, negative, abuse and contract tests.

## 3. HTTP conventions

- Use HTTPS in all deployed environments.
- Validate all input server-side, including unknown fields, content types, file sizes, identifiers and pagination bounds.
- Use consistent resource naming and explicit versioning policy; do not introduce ad-hoc version prefixes per endpoint.
- Collections MUST define cursor/offset strategy, bounded page size, stable ordering and behavior when records change during pagination.
- Mutations with duplicate risk MUST define idempotency semantics, key scope, retention and response replay behavior.
- Use conditional writes/version checks for mutable resources where concurrent edits could overwrite user work.
- Time values use ISO 8601 UTC instants; user-local display is a client presentation concern. Money values use integer minor units plus ISO currency code; never floating-point arithmetic for financial totals.
- IDs are opaque to clients; never trust client-supplied owner, seller, price, fee, role or payment state.
- Upload flows define signed authorization, allowed MIME/type/size, checksum, expiry, processing status, malware/content checks and cleanup.

## 4. Standard error envelope

The exact serialized schema must be added to the OpenAPI contract. At minimum, errors expose:
- stable machine-readable code;
- safe user-facing message;
- request/correlation ID;
- retryable boolean or documented retry class;
- field-level validation details where safe.

Never expose stack traces, SQL, provider secrets, internal hostnames, tokens or private resource existence. Use consistent HTTP status mapping. Authorization failures must not leak whether another user's private object exists.

## 5. Authentication and authorization

Authentication identifies the principal; authorization decides whether the principal may perform the operation on the specific object and tenant/shop. Every protected operation must enforce server-side role, relationship, resource ownership, audience, state and policy checks. Staff permissions are shop-scoped and time-bounded where appropriate. Privileged Owner Admin actions require step-up authentication for sensitive operations and immutable audit.

## 6. Event contract

Each event schema MUST include:
- event_id (globally unique);
- event_type and schema_version;
- occurred_at;
- producer/module;
- aggregate_type, aggregate_id and aggregate_version;
- correlation_id and causation_id;
- actor/service identity where appropriate;
- data classification and privacy constraints;
- payload schema and compatibility policy.

Consumers must document idempotency key, ordering assumptions, retry schedule, poison-message handling, dead-letter ownership, replay safety and monitoring. Events must not contain secrets or unnecessary personal data. Prefer IDs and authorized retrieval over copying sensitive payloads.

## 7. Provider webhooks and external callbacks

Treat every callback as untrusted input. Verify signature using current provider instructions, timestamp/replay protections, merchant/account identity, reference, amount, currency, expected order and valid state transition. Persist callback receipt and deduplicate before applying effects. Reconcile provider reports against FYNX records. A browser/mobile redirect is never proof of payment.

## 8. Contract compatibility and lifecycle

- Additive optional fields may be backward-compatible only after client/server compatibility review.
- Removing/renaming fields, changing meaning, enum narrowing or changing authorization behavior is breaking.
- Deprecation requires usage evidence, owner, migration guide, minimum supported app version and removal date/phase.
- Maintain representative contract fixtures and compatibility tests.
- Never silently reuse an operation ID or event type for a different meaning.

## 9. Required contract deliverables

Phase 1 must produce:
1. OpenAPI specification for approved public/internal HTTP interfaces.
2. Event catalogue and schemas for asynchronous workflows.
3. Provider adapter contracts and webhook verification/reconciliation contracts.
4. Error-code catalogue and retryability rules.
5. API authorization matrix tied to roles/resources.
6. Contract test plan and representative fixtures.
7. Versioning/deprecation policy and client compatibility matrix.

Until populated and approved, endpoint details are TBD; mobile and backend contributors must not invent parallel contracts.
