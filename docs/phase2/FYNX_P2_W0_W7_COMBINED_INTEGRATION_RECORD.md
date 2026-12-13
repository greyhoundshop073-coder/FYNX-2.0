# FYNX 2.0 — P2 W0–W7 Combined Integration Record

**Phase:** P2 — Technical Validation and Delivery  
**Status:** Integrated candidate assembled; fresh exact-head CI and formal acceptance pending  
**Branch:** project-lead/p2-w0-w7-combined-delivery  
**Base:** bc2a4cac55c620a579eec6b030afb1aefae588dc

## Combined source work

This candidate groups the existing validated P2 implementation branches into one reviewable source tree rather than asking the owner to advance wave by wave.

- **W0 / governance and infrastructure evidence:** carries forward the corrected read-first, engineering rules, phase roadmap, decision records, infrastructure reuse inventory and current P2 blocker matrix.
- **W1 / native shell and backend foundation:** carries forward the corrected Expo navigation contract, retained per-tab stacks, nested Discover → Marketplace → Seller Centre routes, the Create modal, and the current PostgreSQL modular foundation.
- **W2 / identity and security:** retains server-side identity/session authorization and adds shared PostgreSQL registration throttling with HMAC-pseudonymized identifiers.
- **W3 / media lifecycle:** adds a server-side byte-inspection port and outbox-driven worker transition; provider and inspector remain unconfigured and fail closed.
- **W4 / shared platform services:** retains the existing authenticated Notifications centre and exposes it from Home and Discover without enabling push-provider delivery.
- **W5 / operations and observability:** combines privacy-safe outbox batch summaries, lease-loss counters, an operations runbook and synthetic backup/restore verification.
- **W6 / regression and visual validation:** combines the corrected Android/iOS CI jobs with Home/Discover section-order tests, route-tree tests, backend concurrency tests and existing device/build checks.
- **W7 / P2 acceptance:** records the integrated evidence and outstanding owner/external gates. This candidate does not declare P2 complete or P3 active.

## New mobile shell work in this candidate

Home and Discover now follow their approved section order with honest empty states until real API-backed content is available. Search and Cart are gated rather than represented as working services. The header's Notifications action opens the existing in-app notification route. These changes do not constitute pixel-level sign-off: the owner reference JPEGs still need reproducible binary custody and a human comparison, and physical OPPO A5 CPH2727 validation remains outstanding.

## CI composition

The candidate workflow keeps secret-history scanning and dependency/SBOM/licence checks, includes provenance attestation, adds the synthetic PostgreSQL backup/restore check, and uses the corrected Expo, Android AVD/JDK and FYNX iOS scheme jobs. The prior PR #65 evidence branch completed 10/10 checks, and PR #68 completed 8/8 on its own exact head. Neither is proof of this combined source SHA; this branch requires a new exact-head run.

## Acceptance blockers retained deliberately

1. No approved FYNX 2.0 Railway deployment target or safe DATABASE_URL-to-Neon branch mapping is verified. Legacy Railway production/testing still point to the old repository and were not touched.
2. Cloudflare/R2 ownership, billing and policy remain unverified. No media provider or malware inspector is activated; media stays disabled/fail-closed.
3. Firebase ownership and FCM/APNs credentials/device lifecycle are not verified; push remains disabled.
4. No safe isolated live restore target exists. The synthetic backup/restore check is not a live Neon recovery exercise.
5. Fifteen package licence items need owner/legal review.
6. GitHub repository branch protection and required checks are not verified through the connected integration.
7. Physical OPPO A5, accessibility and human reference-image comparison remain outstanding.

No new spending, paid infrastructure, legacy production changes, real customer data, payment-provider activation, wallet/escrow activity or production deployment was performed.

**Acceptance rule:** P2 remains PARTIAL/BLOCKED until the combined branch passes its own CI and all mandatory integration, provider, recovery, legal, device and repository-governance gates are evidenced. P3 must not be represented as active before formal P2 acceptance.
