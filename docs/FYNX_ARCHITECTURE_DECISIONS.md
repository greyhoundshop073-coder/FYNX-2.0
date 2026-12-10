# FYNX 2.0 — Architecture Decisions
Status: principles recorded; stack not locked.

## Repository boundary
Preserve old `greyhoundshop073-coder/FYNX` as reference. Do not build FYNX 2.0 inside it. New private repository: `greyhoundshop073-coder/FYNX-2.0`.

## Mobile stack
**Selected direction: Expo + React Native + TypeScript (DEC-041; Project Owner approved 2026-12-10).** Use custom Expo development builds for the actual FYNX native runtime; Expo Go is not the production-development target. Adopt the React Native New Architecture and keep native modules/configuration available through Expo config plugins or native projects when required. This selection is a product/engineering direction, not a claim that the existing Phase 0 POC completed every end-to-end journey or proved a performance win over Flutter. Before Phase 2 implementation, close the focused acceptance gates in `docs/adr/ADR-041-mobile-framework-expo-react-native.md`: task-script traceability, native dependency compatibility, navigation/back/deep links, media, messaging/reconnect, notifications, accessibility/localization, reproducible Android/iOS builds and measured runtime evidence. Do not pin SDK/package versions until the chosen dependency set is verified together. Flutter was a credible candidate and built successfully in the POC, but is not selected; do not maintain two production mobile stacks.

## Backend
Provisional modular monolith plus separately deployed worker(s), not premature microservices. Modules: identity/access, profiles/social, feed/content/media, messaging, marketplace/orders, wallet/ledger/payments, AI, notifications, trust/safety and admin/audit.

## Infrastructure responsibilities
- GitHub: source, review and CI.
- Railway: API and worker hosting/deployment.
- Neon: PostgreSQL.
- Cloudflare R2: object/media storage.
These are distinct roles.

## Reliability/security
PostgreSQL authoritative for durable state. Wallet uses append-only double-entry ledger, idempotency and server authority. Messages persist before broadcast and deduplicate. Media uses authorized uploads and size/type validation. Jobs retry idempotently. Use least privilege, server-side ownership checks, secret rotation, rate limits, audit logs, privacy-aware retention and observability. Region/locale/currency must be explicit. Add Redis or multi-region only for measured needs.

## Compliance architecture
- `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md` is a governing register alongside security and engineering rules.
- Build consent/policy versioning, data inventory/deletion orchestration, age/region capability policy, UGC moderation, marketplace policy engine, payment/store-billing separation, vendor/SDK registry, AI governance, compliance evidence, support/complaints and incident response into the architecture.
- Separate Apple/Google digital-goods billing from external physical-goods payments; classify every SKU and storefront before enabling purchase.
- No live wallet, custody/escrow, payout or regulated financial capability without jurisdiction-specific legal review and written provider approval.
- No third-party SDK/provider is adopted without terms, data processing, security, privacy, retention, transfer and exit review.

## CI/release
PR checks: formatting, lint, type checks, unit/integration/security/build. UI/E2E and screenshot checks protect critical journeys. Artifacts must identify exact commits. Green compilation alone is not completion; real-device smoke tests are required.

## Open decisions
Backend framework/runtime and its final ADR; launch market/currency; payment provider/compliance; realtime and push providers; AI provider/data terms; deployment environments and secret ownership. The mobile framework direction is selected under DEC-041; exact Expo SDK, React Native, navigation and native-library versions remain validation items, not competing framework choices.
