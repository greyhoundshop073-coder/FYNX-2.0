# TASK-09 — Canonical marketplace catalogue and product-context chat

**Task:** POC-TASK09-MARKETPLACE-01  
**Scope:** DEC-025 isolated backend POC only. Synthetic PRODUCT-A / SHOP-A / CONVO-A fixtures; no real sellers, buyers or payments.

## Implemented contract

- `GET /poc/marketplace/listings` returns one canonical listing per product ID, with variants nested under that listing. It supports bounded query/category filters, newest/price sorting and offset pagination.
- `GET /poc/marketplace/listings/:productId` returns active canonical product detail and authoritative variant price/currency/available-stock fields. Unlisted, deleted and unknown products are not exposed as active listings.
- Product-linked messaging accepts only `contextProductId` as commercial context. The server resolves the active listing and seller shop from PostgreSQL, requires an active seller-shop member and a buyer outside that shop in the conversation, then persists only the canonical product ID with the message.
- Price, stock, order and payment fields are rejected from chat payloads; message/outbox records do not duplicate those commercial facts.
- The existing TASK-10 reservation harness remains the concurrency authority. This package adds no checkout, purchase, reservation or payment flow.

## Verification

**Verified at exact code head:** `5e1ffd7309ecb5230ceade7ac549b4e7bb34268f` in POC workflow run #180 (`47762840894`). The dedicated marketplace/chat PostgreSQL step passed, as did backend and Expo jobs. The overall run is **FAIL** only because the separately owned Flutter static-analysis job reports seven unresolved `ValueKey` references; widget tests were skipped. See `experiments/poc/evidence/POC_RUN_LOG.md` for the exact run record.


- `npm run test:marketplace-api`: PostgreSQL/NestJS catalogue integration tests for PRODUCT-A, variants, stock, search/category filters, price sorting, pagination, unlisted/missing products and input bounds.
- `npm run test:messaging-api`: extended product-context tests for canonical listing existence, seller/buyer conversation membership, no unauthorized side effect, and rejection of forged commercial facts.

## Remaining limitations

Mobile clients are not yet wired to these endpoints; search/filter/scroll restoration and product-to-chat navigation remain untested in Expo/Flutter. No seller listing creation/edit moderation, cart, checkout, payment, order, fulfillment, reservation or live commerce behavior is implemented. The POC catalogue is read-only and synthetic.
