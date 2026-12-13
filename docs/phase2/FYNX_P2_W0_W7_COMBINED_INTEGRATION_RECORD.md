# FYNX 2.0 — P2 W0–W7 Combined Integration Record

**Phase:** P2 — Technical Validation and Delivery  
**Status:** Integrated candidate assembled; fresh exact-head CI and formal acceptance pending  
**Branch:** project-lead/p2-w0-w7-combined-delivery  
**Base:** `appjet` at `b8388fc761b34599f588c1027c7977299dfa1320`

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


## Project Lead consolidated W0–W7 execution update — 2026-12-13

- One combined draft integration PR is maintained: [PR #69](https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/69), branch `project-lead/p2-w0-w7-combined-delivery`, base `appjet` at `b8388fc761b34599f588c1027c7977299dfa1320`. It consolidates the W0–W7 P2 workload; no wave is being delivered as a separate PR.
- Latest source head before this evidence update: `aaae33900b8806a534b0a7a133a5050eeae7c7c2`. PR remains draft and unmerged. The combined branch is not a production deployment.
- Commit `caa73615d55bc05e3a9400a4e325bfbf05296689` corrected false native bundle smoke markers and removed duplicate feature-branch push triggers / accidental active-run cancellation. Exact-head workflow `49117528262` completed 10/10 jobs.
- Commit `46824dff51013f254c3ea6633df25406ea999521` improved the Home shell and Assistant entry. Workflow `49119957358` validated backend/mobile tests (19 backend suites / 135 tests; 12 mobile files / 117 passed, 1 skipped) and the other completed checks, but its preview job failed the new Marketplace-heading visibility assertion. The root cause was the shared section gap; it was corrected in `aaae33900b8806a534b0a7a133a5050eeae7c7c2`. A fresh exact-head workflow was queued; this failed older run is not accepted as current-head evidence.
- P2 remains PARTIAL. Outstanding acceptance gates include: exact original Home/Discover reference assets and pixel comparison; physical OPPO A5/accessibility checks; GitHub branch protection and required-review configuration; Owner/legal disposition of 15 review-required licence entries; an approved isolated FYNX 2.0 deployment/database and recovery target; verified single media provider plus real malware scanner and deletion/retry E2E; verified Firebase/FCM/APNs lifecycle; external identity recovery/MFA/step-up provider acceptance; durable alert delivery and live backup/restore/incident drill; and production trusted-proxy/CORS plus privacy retention/export/deletion acceptance.
- These are explicit external/provider/admin/device gates, not green CI jobs. No production resource, payment capability, customer data, live provider, paid infrastructure or secret was activated or modified.
- P3 is NOT READY until the P2 exit gates above are evidenced and formally accepted.


## Integration ancestry verification — 2026-12-13

- GitHub compare for PR #69 reports the combined branch is 170 commits ahead of `appjet`, zero commits behind, with merge base `b8388fc761b34599f588c1027c7977299dfa1320`. This confirms the draft PR is based directly on the current integration branch; no specialist branch has been merged into `appjet` by this work.
- The PR remains draft, unmerged and mergeable. All W0–W7 work remains grouped in this one candidate branch; formal acceptance and merge are still withheld.


## Native build artifact attestations — 2026-12-13

The combined workflow now includes GitHub artifact provenance for all native preview outputs: the ARM Android release APK, the x86_64 Android emulator APK, and the archived iOS simulator application. Each native job has only the permissions required to create the attestation and publish its artifact. The exact-SHA SBOM/license report attestation remains in the supply-chain job. The latest exact-head workflow must complete successfully before this is considered verified; the earlier specialist branch's green workflow is not substituted for the combined branch's run.


## CI run supersession policy — 2026-12-13

The foundation workflow now supersedes an older run only when a newer commit arrives on the same pull request. Manual `workflow_dispatch` runs and main/appjet push runs are not auto-cancelled. This avoids queueing stale PR validation behind an obsolete run while preserving deliberate manual verification.
