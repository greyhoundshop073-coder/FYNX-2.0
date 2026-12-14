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


## Project Lead startup and fresh P2 evidence revalidation — 2026-12-14

**Phase:** P2 — Core Platform Foundation  
**Role:** Project Lead / integrated-candidate reviewer; not the owner of AppJet's mobile/backend implementation files.  
**Startup declaration:** Reviewed the repository startup/governance instructions, engineering/delivery rules, professional engineering standard, phase readiness standard, collaboration rules, master specification, feature register, navigation map, architecture/decision records, compliance/security rules, Phase 2 execution plan, W0–W7 wave plan, carry-forward matrix, infrastructure inventory, CI audit, task evidence P2-002 through P2-008, visual reference authority and Home/Discover layout contract. Preserve specialist ownership; this record is Project Lead-owned.

### Candidate and open-PR state

- Integrated W0–W7 candidate: `project-lead/p2-w0-w7-combined-delivery` at `ff444c0b2325c1824866fc92a628234fa71e9770`; PR #69 targets `appjet` at `b8388fc761b34599f588c1027c7977299dfa1320`. PR #69 remains draft, open and unmerged.
- PR #69 pull-request workflow run [#49152912480](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49152912480) completed successfully: 12/12 jobs, including governance, full-history secret scan, dependency/SBOM/licence checks, Android release APK, Android emulator, iOS simulator, 59-screen preview render, P2-002/P2-003 validation and mobile-to-backend health round trip. This was a pull-request merge-ref run for the PR's stated head; it is not formal P2 acceptance or a production deployment.
- PR #70 `project-lead/p2-001-ci-isolated-jobs-and-wave-control` at `1b1cbef9100aa0f41e61169a353cc87ee8abb9e7`, base `appjet`; run [#49153122231](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49153122231), 11/11 jobs success. Draft/open/unmerged.
- PR #71 `project-lead/p2-visual-preview-gallery` at `4d5efb4df580dd8d2bd4d7e2e6687e50c4152da3`, based on PR #70 at `a9e2ea0cb703724514d1d93dc9baf02597e43e82`; run [#49141782579](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49141782579), 12/12 jobs success. Its bot comment contains the 59-screen inline gallery, manifest and exact workflow link. Draft/open/unmerged. Compare against PR #69 reports diverged histories (merge base `appjet`); PR #71 is not integrated into PR #69 and must not be described as part of the combined candidate.
- PR #65 `project-lead/p2-000-phase2-evidence-reconciliation` at `222189591b095d7a2e3d52f889913217382c2466`; run [#49101647285](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49101647285), 10/10 jobs success. Draft/open/unmerged; stacked on the P2-007 identity/notification producer branch.
- PR #68 `project-lead/p2-002-android-avd-discovery` at `949af038e908077a08c10088974c823044cc8928`; run [#49024020561](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49024020561), 8/8 jobs success. Draft/open/unmerged; targets `appjet`.
- None of these independent runs is a substitute for an accepted integrated candidate. Retain PR #69 as the current W0–W7 integration line; reconcile PR #70/#71 tooling only after dependency and security review.

### W0 — repository governance and live infrastructure recheck

**GitHub settings (read-only verified):**
- GitHub branch metadata reports `protected=false` for both `main` (SHA `81a37afc60635510ba8a71be67967b3f0fe5be5b`) and `appjet` (SHA `b8388fc761b34599f588c1027c7977299dfa1320`).
- The repository rulesets listing is empty. Thus no required status-check enforcement, required review enforcement or force-push restriction is evidenced for these branches. The connected GitHub tool surface has no branch-protection/ruleset write action; this session made no settings change.
- `.github/CODEOWNERS` exists on PR #69 only and currently assigns all paths to `@greyhoundshop073-coder`. It is not present on the `appjet` base, so it is not active there until accepted and integrated. The single-owner pattern does not itself provide an independent second-person review.
- GitHub security-settings endpoints for Dependabot, secret-scanning and code-scanning alerts are not exposed by the connected read API; their enabled state and open-alert inventory remain NOT VERIFIED (not assumed clear).

**Railway and Neon (read-only verified 2026-12-14):**
- The connected Railway workspace contains `FYNX-Production` project `487fd5aa-cb16-4a87-a37d-0e36ee8e35a0`, `FYNX-Isolated-Testing` project `807bb8e2-00f4-4f2c-98cb-e393993f510a`, and a duplicate empty `FYNX-Isolated-Testing` project `2a5931d4-e0a8-4c61-965e-39b45da3c184`. No FYNX 2.0 Railway project or service is present.
- Production service `fynx-backend-production` sources `greyhoundshop073-coder/FYNX` (legacy repository), has one SFO replica and latest deployment SUCCESS on 2026-12-06. It was not repointed or changed.
- Testing service `fynx-backend-testing` sources legacy `greyhoundshop073-coder/FYNX`, branch `integration/fynx-single-apk-20261013`, and latest deployment is FAILED (2026-12-05). It has seven existing staged changes. The staged patch and failed legacy service were not accepted, cleared, deployed or modified.
- Railway OAuth access redacted all environment variable values. Both services have a `DATABASE_URL` variable name; the actual Neon project/branch mapping is NOT VERIFIED. Do not infer it from the variable name.
- Production has both `FYNX_NEON_*` and `FYNX_R2_*` variable-name families. Testing exposes the `FYNX_NEON_*` family but no `FYNX_R2_*` family. The active media-provider selector value is redacted; this does not establish which provider is active. Firebase service-account variable names were not found in either inspected service. No secret was read or copied.
- Neon project `patient-lab-43403708` is PostgreSQL 18 in `aws-us-east-2`. Its branches show the lineage `production` → `fynx-testing` → `live-recovery-20261101` → `fynx-dev-backend-20261122`; the two dated backup/test branches are archived descendants of the recovery branch. The inspected branches are not a clean, Owner-approved FYNX 2.0 isolated restore target.
- Private `fynx-media` buckets exist on production, testing, dev-backend and recovery branches. Bucket existence does not prove R2 ownership, current provider selection, scan/processing integration or safe synthetic-data boundaries. Existing objects were not read, downloaded, overwritten or deleted.
- No Cloudflare or Firebase administration source is connected to verify bucket ownership/billing/policy or Firebase project/app/APNs/FCM credentials. No Railway or Neon resources, deployments, variables, buckets, branches or database rows were mutated.

**W0 disposition:** PARTIAL / BLOCKED. The live topology is now freshly revalidated. A safe FYNX 2.0 Railway target, non-secret database branch mapping, Cloudflare provider status, Firebase ownership/configuration, isolated restore target and repository branch governance remain external/admin-controlled gates. Do not use or repoint legacy FYNX resources as substitutes.

### Visual review — P2-002

The integrated candidate has the five-tab shell and the approved Home/Discover section ordering, nested Discover → Marketplace → Seller Centre route and Create destination. The source still uses generic empty-state blocks for Featured Local Businesses, the social-feed/post area, handpicked products, Discover trends, reels/live, nearby shops and curated picks. The controls remain gated honestly; fake users, products, counts and prices are not fabricated. This is safer than fake content, but it does not yet reproduce the reference card geometry or visual density.

The source-of-truth layout contract identifies original Home/Discover uploads `22937.jpg` and `22938.jpg` and their SHA-256 digests, but explicitly records that the original binary JPEGs have not been committed to `docs/assets/visual-reference/`. Do not redraw, crop, recompress or substitute them. The PR #71 inline gallery currently renders 59 contractual screens on PR #71, not an exact Home/Discover visual comparison to the missing original uploads. Physical OPPO A5 CPH2727, safe-area/text-scaling/screen-reader acceptance and human reference comparison remain NOT RUN.

**P2-002 disposition:** PARTIAL. Route structure and automated native emulator/simulator checks have passing evidence on candidate workflows; exact owner-reference visual acceptance and physical-device/accessibility gates are not passed.

### Consolidated P2 requirement disposition

| Task | Current disposition | Evidence boundary / closure item |
|---|---|---|
| P2-000 Resources | PARTIAL / BLOCKED | Fresh Railway/Neon inventory above; FYNX 2.0 target, DB map, Cloudflare/Firebase and isolated restore not verified. |
| P2-001 Repo/CI | PARTIAL | PR #69 exact merge-ref run 12/12; 15 review-required licence entries remain for Owner/legal disposition; branches unprotected/no rulesets; Dependabot/server alert state not verified; PR #71 gallery not integrated into PR #69. |
| P2-002 Mobile shell | PARTIAL | Shell/routes/section ordering and CI pass; original assets absent; reference geometry not matched; physical OPPO/accessibility checks pending. |
| P2-003 Backend | PARTIAL | NestJS/PostgreSQL modular foundation, migrations, transaction outbox, dedupe, lease fencing and migration-concurrency tests are present; PR #69 CI passes; sustained-load/SLO, restored-data migration/rollback and operational worker-recovery evidence remain open. |
| P2-004 Identity | PARTIAL | DB-backed accounts/sessions, digest-only token storage, generic login failure, HMAC-pseudonymized throttles, least-privileged member registration and lifecycle tests are present; production rate-limit secret, trusted-edge/network controls, email verification, recovery, MFA/passkeys, physical secure-store/device and privileged step-up remain unverified/deferred gates. |
| P2-005 Media | PARTIAL / BLOCKED | Metadata, owner authorization, checksum contract, fail-closed upload lifecycle and inspector port are present; no selected provider or real scanner/processor is active; real object-byte upload/download/delete, retry and retention E2E not run. |
| P2-006 Operations | PARTIAL | Privacy-safe structured request/DB/outbox telemetry, process-local metrics and synthetic backup/restore tooling exist; no durable alert channel, distributed traces/metrics, measured SLO, approved live backup/restore/RPO/RTO or incident drill. |
| P2-007 Shared platform | PARTIAL | Typed in-app notifications, recipient-owned records/read APIs, preferences, cursor pagination and outbox idempotency are present; FCM/APNs disabled pending ownership/credential/device verification; deep-link target authorization and quiet-hours scheduler not complete. |
| P2-008 Privacy/security | PARTIAL | Secure headers, exact-origin CORS, protected routes, PostgreSQL throttles and least-privilege diagnostic containment are implemented/tested; trusted proxy/TLS/client-IP, production origins/config, retention/deletion/export, privileged step-up and independent threat-model review remain open. |

**W0–W7 status:** W0 evidence refreshed; W1 integrated candidate assembled with 12/12 CI; W2–W5 implementation slices are present but carry external and operational gates above; W6 automated candidate checks pass but visual/device/security/recovery acceptance is incomplete; W7 is NOT CLOSED.

**Decision:** HOLD — do not declare P2 accepted and do not activate P3. No unresolved critical/high finding has been proven absent across all relevant systems because server-side security-alert state and external provider surfaces are not accessible. The candidate remains draft/unmerged. Revisit GO only when all mandatory P2 exit criteria are evidenced against one exact integrated source candidate and the required owner, legal, provider, admin and physical-device decisions have been completed.

### Project Lead handoff ownership

- Project Lead retains ownership of this integration record, cross-PR dependency reconciliation and P2 closeout.
- AppJet remains primary implementation owner for the native shell/backend implementation task files. It must complete the VIS-01/VIS-02 measured card layout against the exact original owner assets once those bytes are available in-repo, and provide reproducible screenshot comparison plus device/accessibility evidence. Do not edit its owned application files from this Project Lead record update.
- Repository owner/admin: configure protected `main` and `appjet` rules and an independent review path, and verify server-side security features.
- Owner/legal: disposition the 15 review-required licence entries.
- Owner/provider admins: verify existing Cloudflare R2 and Firebase resources/ownership/credentials and select an approved FYNX 2.0 target/isolated restore boundary. Do not expose secrets in GitHub.
- Device owner: run OPPO A5 CPH2727 physical and accessibility acceptance and provide the exact evidence.


## Reference binary custody recheck — 2026-12-14

The Project Lead found the two exact image binaries in the user's Library as `22937.webp` (75,060 bytes) and `22938.webp` (70,860 bytes). Both inspect as WebP at 864 × 1536, and their SHA-256 values match the existing VIS-01/VIS-02 manifest exactly:
- Home: `6d6449f856b1e99d5d871c687da73cac95e01c01b956a6a275f1549d1633de2f`
- Discover: `dea9b8d43aeef4c1d2cb48495057b476aaf0d61f7fe46b766e07bd42ccbbcfef`

This corrects the earlier statement that the reference binaries were missing from the Library. They are available and hash-verified there; they are still not present in the Git tree, so CI/review cannot yet retrieve them from the repository. The canonical target filenames have been corrected to preserve the actual WebP format rather than mislabeling WebP bytes as JPEG. No conversion, recompression or visual alteration was performed.
