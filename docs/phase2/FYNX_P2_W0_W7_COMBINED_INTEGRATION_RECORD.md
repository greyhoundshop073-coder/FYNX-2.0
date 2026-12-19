# FYNX 2.0 — P2 W0–W7 Combined Integration Record

> Historical snapshot as of 2026-12-16. Phase status and transition are superseded by `P2_EXIT_DECISION_2026-12-17.md`: P2 is closed for phase progression with restricted carry-forward and P3 is active. This note does not waive any technical, security, provider, owner, recovery or release gate recorded in this document.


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


## Formal W7 acceptance review — 2026-12-14

**Phase:** P2 — Core Platform Foundation  
**Review owner:** Project Lead  
**Implementation owner:** AppJet, within the existing task/file ownership boundaries  
**Candidate branch:** `project-lead/p2-w0-w7-combined-delivery`  
**Candidate source SHA reviewed:** `6902e37ef7a666f6411fe977a178d828a072e658`  
**Base:** `appjet` at `b8388fc761b34599f588c1027c7977299dfa1320`  
**Ancestry:** GitHub compare reports 181 commits ahead, 0 behind; merge base is the stated appjet SHA.  
**Candidate validation:** [PR #69 workflow run 49186391598](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49186391598) — completed/success, 12/12 jobs. GitHub's run metadata identifies the source `head_sha` as `6902e37ef7a666f6411fe977a178d828a072e658`; the displayed PR merge ref is `22e10cc74b783f203d238e5782d58ef1236cd864`. All 12 job results were inspected and completed successfully. This is exact-source PR validation, not a production deployment or human acceptance.

### P2-000 through P2-008 disposition

The statuses below use the Phase Readiness Standard vocabulary. **PASS** is reserved for an accepted requirement with relevant evidence; **FAIL** means a required control is known to be absent or non-conforming; **BLOCKED** means the implementation/evidence is incomplete because a named owner, provider, device or operational dependency is outstanding. No P2 item is N/A.

| Requirement | Status | Accountable owner | Exact evidence / candidate result | Required next action |
|---|---|---|---|---|
| P2-000 — existing resources and environment readiness | **BLOCKED** | Project Lead + Owner/provider administrators | `FYNX_EXISTING_INFRASTRUCTURE_REUSE_INVENTORY.md`; PR #69 at `6902e37...`; workflow 49186391598. No FYNX 2.0 Railway service exists in the inspected workspace. Both live Railway services still source the old FYNX repository. Secret-safe DATABASE_URL-to-Neon mapping is not proven; Cloudflare R2 bucket/usage/billing and active media selector are not verified; Firebase ownership/configuration is not verified. | Owner/admins identify the approved FYNX 2.0 environment, prove the database branch mapping without exposing values, verify existing R2/Neon storage ownership/cost/lifecycle, and confirm Firebase project/app ownership and environment configuration. Do not repoint the legacy services. |
| P2-001 — repository, CI and software supply chain | **FAIL** | Repository owner/admin + Owner/legal | PR #69 source SHA `6902e37...`; workflow 49186391598 (12/12 pass). API branch metadata reports `protected=false` for `main` SHA `81a37af...` and `appjet` SHA `b8388fc...`; rulesets endpoint returns an empty list. PR #69 contains `.github/CODEOWNERS`, but it is not active on appjet and assigns a single owner rather than independent review. License audit records 1,099 packages: 1,084 allowed, 15 review-required, 0 blocked. Server-side Dependabot/secret-scanning/code-scanning state is not accessible through this connection. | Repository owner/admin must configure and independently verify protected branch rules, required status checks/reviews, restricted bypass and deletion/force-push controls; enable/verify server-side security features; confirm CODEOWNERS identities/reviewers. Owner/legal must disposition the 15 license entries. Re-run checks after these changes. |
| P2-002 — mobile shell, navigation and design system | **BLOCKED** | AppJet + device owner / Product-UX | PR #69 source SHA `6902e37...`; workflow 49186391598: 59-screen render, Android emulator install/launch, Android APK compile and iOS simulator build/install/launch pass. Tests assert five-tab order and Discover → Marketplace → Seller Centre hierarchy. The exact owner Home/Discover WebP references are available in the Library and their hashes match the manifest, but original bytes are not in the Git tree. Empty-state blocks do not yet match the reference media/card geometry. OPPO A5 CPH2727 and screen-reader/dynamic-text checks have not been run. | Commit unchanged owner WebP assets with checksum verification; implement the approved Home/Discover geometry and compare runtime screenshots; complete route/back-state/accessibility checks and owner-operated OPPO A5 fit test. |
| P2-003 — backend foundation | **BLOCKED** | AppJet / Backend owner + Operations owner | PR #69 source SHA `6902e37...`; workflow 49186391598 backend/PostgreSQL validation and live mobile-to-API/database round trip pass. PostgreSQL transactional outbox, migration concurrency tests, idempotent worker patterns and DEC-047 lease fencing are present. The 250-event benchmark is a synthetic smoke test, not a sustained production workload. Synthetic restore CI is not a live Neon restore; migration upgrade/rollback against restored representative data is not evidenced. | Complete repeatable upgrade/rollback/recovery tests on an approved isolated target; run representative sustained-load and worker restart/recovery tests; derive baselines/SLO proposals from measured workload. |
| P2-004 — identity, sessions and authorisation | **BLOCKED** | AppJet / Identity owner + Security owner | PR #69 source SHA `6902e37...`; workflow 49186391598 backend/mobile tests pass. DB-backed sessions, digest-only persisted tokens, global protected-by-default guard, member-only registration and cross-instance login/registration throttles are implemented and tested. Production rate-limit secret/trusted edge controls and native SecureStore physical verification are not evidenced. Account verification/recovery and privileged step-up sessions are not implemented. | Verify the native token lifecycle on supported hardware; define and implement approved account verification/recovery boundaries; keep MFA/passkeys and privileged operations gated until approved; configure trusted edge abuse controls and production secrets via the owner-managed secret process. |
| P2-005 — media lifecycle | **BLOCKED** | AppJet / Media owner + Owner/provider administrators | PR #69 source SHA `6902e37...`; workflow 49186391598 media contract/unit/integration coverage passes. Owner-scoped metadata, SHA-256-bound upload intent, MIME/size restrictions, signed-grant port and fail-closed inspection contract exist. No storage adapter or real malware/content scanner is configured; upload endpoints remain unavailable; no real object bytes were uploaded, downloaded or deleted. | Select exactly one existing storage provider after P2-000 verification; approve its private bucket policy and credentials; integrate a real scanner/processor and run object-byte upload/scan/download/delete, cancellation/retry, orphan cleanup and retention tests. Keep uploads fail-closed until complete. |
| P2-006 — observability and operations | **BLOCKED** | Operations owner + Project Lead / Owner admin | PR #69 source SHA `6902e37...`; workflow 49186391598 privacy-safe telemetry/metrics, runbook and synthetic PostgreSQL backup/restore jobs pass. Current metrics are process-local; distributed traces, central durable metrics, alert delivery, measured SLOs and incident/rollback drill are absent. Existing Neon branches are not an approved isolated restore target and have production ancestry / pre-existing objects. | Owner approves a genuinely isolated recovery target and test data boundary; verify backup/PITR configuration and perform a real restore with integrity evidence; add approved trace/alert aggregation and run an incident/rollback exercise. Record achieved RPO/RTO rather than assumptions. |
| P2-007 — shared platform and notifications | **BLOCKED** | AppJet / Platform owner + Firebase administrators | PR #69 source SHA `6902e37...`; workflow 49186391598 API/client tests pass. Typed API/event contracts, recipient-owned in-app notification records, read/read-all, cursor pagination, preferences and outbox idempotency exist. Quiet-hours schedules are persisted but not enforced; full target/deep-link authorization/cold-warm behavior is incomplete. FCM/APNs project/app/credential ownership and device-token lifecycle are not verified; push is disabled. | Verify the existing Firebase project, Android package identity, APNs credentials and environment separation; implement and test token lifecycle, real push delivery receipts/retries, quiet-hours enforcement and complete authorized deep-link routing. Never report disabled push as delivered. |
| P2-008 — privacy, safety and API security | **BLOCKED** | AppJet / Security owner + Owner/admin + Privacy/legal owner | PR #69 source SHA `6902e37...`; workflow 49186391598 security header/CORS/auth/negative-test coverage passes. Protected-by-default routes, exact-origin CORS, safe headers, member-only roles and HMAC-pseudonymized attempt limits exist. Trusted Railway proxy/TLS/client-IP trust, production CORS/origin/secret setup, full retention/export/deletion, privileged step-up/admin controls and independent threat-model review are not evidenced. | Verify actual Railway TLS/proxy topology and trusted headers before enabling HSTS/IP controls; configure approved production origins/secrets; complete data inventory/retention/export/deletion and privileged audit/step-up controls; finish an independent threat-model review and security regression. |

### W0–W7 wave decision

| Wave | Status | Evidence / reason |
|---|---|---|
| W0 — baseline and branch control | **BLOCKED** | Repository and environment inventories were refreshed, but appjet/main branch protection is absent and external infrastructure mappings remain open. |
| W1 — integrated core candidate | **PASS** | One combined candidate exists at `6902e37...`, 181 commits ahead / 0 behind appjet, and the PR #69 exact-head validation run 49186391598 completed 12/12 jobs. It remains a draft review candidate, not merged. |
| W2 — identity and shared security | **BLOCKED** | Automated identity/security tests pass, but recovery, privileged step-up, trusted edge and physical secure-store checks remain incomplete. |
| W3 — media and provider boundary | **BLOCKED** | Fail-closed boundary is implemented and tested; no real provider or content scanner is approved/configured, so object-byte lifecycle remains unavailable. |
| W4 — notifications and shared platform | **BLOCKED** | In-app notification foundation is tested; FCM/APNs delivery and complete deep-link/quiet-hours acceptance remain unverified. |
| W5 — operations and recovery | **BLOCKED** | Synthetic recovery workflow passes; no owner-approved live isolated restore, measurable RPO/RTO, durable alerts or incident drill. |
| W6 — full regression and acceptance | **BLOCKED** | 12/12 automated jobs pass on the candidate source SHA, but physical device/accessibility/visual comparison, provider tests, recovery and admin/security acceptance are still open. |
| W7 — formal P2 closeout | **BLOCKED — HOLD** | Required P2 acceptance conditions are not all evidenced. The Project Lead does not close P2 or activate P3 on this candidate. |

### Formal phase decision

**W7 decision: HOLD. P2 is not accepted. P3 is not active and the authorized P3 transition is not yet ready.**

This is not a NO-GO for the technical direction: the integrated candidate is coherent and its automated validation is green. It is a HOLD because hard acceptance gates remain absent or blocked, including repository protection, owner/legal license disposition, approved environment/database mapping, real media provider and scanner, live isolated recovery, FCM ownership, physical-device/accessibility/visual acceptance and privileged/security/privacy operations. The 12/12 workflow result does not override these gates.

**DEC-048 boundary:** the Owner's conditional P3 transition authorization is in force, but its conditions have not been met. Once the Project Lead verifies all mandatory P2 gates on a single exact candidate, records a GO closeout and formally marks P3 active, no second routine phase-transition approval is required. No P3 implementation is authorized by this HOLD.

### External actions required to release HOLD

1. Repository owner/admin: enable and evidence branch protection/rules, required checks/reviews, CODEOWNERS and server-side security settings.
2. Owner/legal: resolve the 15 review-required package-license obligations.
3. Owner/provider admins: verify and approve the FYNX 2.0 Railway/Neon environment mapping, one media provider, real scanner configuration and Firebase/FCM/APNs ownership; keep legacy services untouched.
4. Owner/operations: approve a separate isolated recovery target and provide a real restore/rollback exercise with integrity/RPO/RTO evidence.
5. Owner/device: supply/commit the hash-verified original Home/Discover assets and run the OPPO A5 CPH2727 plus assistive-technology acceptance.
6. AppJet/security/privacy owners: finish the listed privileged session, trusted proxy, privacy lifecycle, deep-link and operational acceptance work within existing ownership.

### Related but separate preview / CI work

- PR #70 remains a separate draft PR at `1b1cbef9100aa0f41e61169a353cc87ee8abb9e7`; workflow [49153122231](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49153122231) passed 11/11 jobs. Its job-cancellation behavior has not been proven by a dedicated rapid-push/manual-run race test.
- PR #71 remains a separate draft PR at `4d5efb4df580dd8d2bd4d7e2e6687e50c4152da3`, stacked on PR #70; workflow [49141782579](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49141782579) passed 12/12 jobs. Its inline 59-screen preview gallery is visible at [PR #71 gallery comment](https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/71#issuecomment-7677065018). This gallery is not yet part of PR #69's branch and must not be presented as runtime visual acceptance or as a gallery generated from PR #69's exact source candidate.
- PRs #69, #70 and #71 remain open, draft and unmerged. No human review was submitted on any of them at this review.

**Safety confirmation:** no production service, old FYNX repository, paid resource, live provider, database, bucket, secret, customer record or financial capability was changed or activated during this review.


## Owner infrastructure reuse direction — 2026-12-14

**Owner direction received:** Reuse the existing infrastructure already used by the old FYNX application and bring it into FYNX 2.0. Do not create a separate Railway project or Neon project merely for the rebuild. Treat this as approval of the reuse-and-migration approach, not approval to expose secrets, overwrite live data, disable the old production app, activate wallet/payment functions, or deploy an unvalidated FYNX 2.0 release.

### Reuse target and migration boundary

- Railway: retain the existing `FYNX-Production` project for the legacy production service during migration. Retain the existing `FYNX-Isolated-Testing` project as the first candidate for FYNX 2.0 validation. Do not create another project. The duplicate, empty `FYNX-Isolated-Testing` project is not selected.
- Neon: reuse the existing PostgreSQL project `patient-lab-43403708` and its existing branch lineage only after selecting and validating a safe FYNX 2.0 branch. The existing `fynx-dev-backend-20261122` branch is a candidate to inspect, not yet an approved target; its ancestry includes the legacy production branch. Do not point FYNX 2.0 at production or assume that an existing branch is empty or synthetic.
- Media: reuse the existing configured media infrastructure after verifying the actual provider selector, bucket ownership/policy, credentials and object lifecycle. The old production service has both R2 and Neon S3 variable-name families; the old testing service has Neon S3 variables staged. Variable names alone do not establish which provider is active. Keep media upload/processing disabled in FYNX 2.0 until the chosen adapter and real malware/content inspection path pass end-to-end tests.
- Firebase/FCM/APNs: reuse the existing project and credentials if the owner confirms the project/app identities and environment separation. Do not copy secrets into GitHub or expose them in chat.
- Existing old-app data and user records are not to be migrated wholesale into test environments. Define an approved backup, schema migration, synthetic-data or anonymisation boundary before any data copy.

### Fresh read-only infrastructure state

- `FYNX-Production` / `fynx-backend-production` still sources `greyhoundshop073-coder/FYNX`. Its current live deployment is **CRASHED**, with zero running replicas and one critical notification. This is newer status evidence than the prior 2026-12-06 deployment snapshot. No production setting, source, deployment, variable or database was changed.
- `FYNX-Isolated-Testing` / `fynx-backend-testing` still sources the legacy `greyhoundshop073-coder/FYNX` repository on `integration/fynx-single-apk-20261013`. Its current live deployment is also **CRASHED**, with zero running replicas, one critical and one warning notification.
- The testing environment has an existing seven-change staged patch (`0953add2-40b0-470f-9408-44e13228ab9e`): a source-branch change and six encrypted Neon S3/media-provider variables. The secret values are redacted. This patch was not accepted, edited, discarded or deployed. Its intended provider state is therefore not verified.
- The testing service exposes legacy variable names including `DATABASE_URL`, `PAYSTACK_SECRET_KEY`, `FYNX_WALLET_*`, `JWT_SECRET`, `GEMINI_API_KEY`, `GIPHY_API_KEY` and Cloudflare SFU credentials. Their values were not read. FYNX 2.0 must not inherit or enable legacy wallet/payment settings by default; DEC-020 remains in force.
- Neon `patient-lab-43403708` contains the legacy `production`, `fynx-testing`, `live-recovery-20261101` and `fynx-dev-backend-20261122` branches. The dev-backend branch has production ancestry and pre-existing data. The existing private `fynx-media` bucket is present on multiple branches. No branch, bucket, object or row was modified.
- The separate empty duplicate Railway testing project is not needed for the approved reuse plan and is not selected.

### Execution decision and next safe steps

**Reuse approach: APPROVED by Owner. Infrastructure migration: NOT YET EXECUTED.**

1. Keep legacy production untouched while diagnosing its existing crash independently; do not combine old-app recovery with FYNX 2.0 deployment.
2. Inspect the existing testing service's staged patch and crash/build/runtime evidence. Do not accept its seven staged changes merely to make the environment look ready.
3. Select an existing non-production Neon branch only after checking schema, data classification, roles, extensions, migration history, connection limits, backup/recovery and whether the data is safe for FYNX 2.0 tests. If no existing branch meets that boundary, create a new isolated branch within the existing Neon project only after confirming the parent/data inheritance and cost; do not create a new Neon project.
4. Prepare FYNX 2.0-specific environment variables from the approved existing services using the platform's secret handling. Do not copy legacy wallet/payment variables. Verify database connection and migration/rollback on the isolated target before attaching a running service.
5. Keep the old production service and its domain serving the legacy app until the new app has passed owner acceptance and a separate cutover/rollback plan is approved.

**No infrastructure mutation was performed in this update.** No Railway source, staged patch, deployment, variable, Neon branch/database/bucket/object, Cloudflare resource, Firebase credential, production data or payment setting was changed. P2-000 is no longer blocked on the need to create new projects; it remains blocked on safe target selection, non-secret connection mapping, provider verification and migration evidence. P3 remains inactive until the full P2 exit gate is met.


### Legacy service crash diagnosis — 2026-12-14

A read-only inspection of the current legacy production deployment logs identified a concrete failure signal beyond the Railway health status:

- The production process repeatedly receives PostgreSQL SQLSTATE `53000` with the server message: `Your account or project has exceeded the quota. Upgrade your plan to increase limits.`
- The stack points to `pg-pool` and `marketplaceInspectionReconciliation.js` (`reconcile`). This indicates a database/account quota rejection during the old marketplace inspection reconciliation path. The exact quota dimension (compute, storage, connections or another account limit) is not identified by this log alone.
- Railway's production health endpoint initially succeeded during deployment, but the process subsequently logs the quota rejection and is currently CRASHED with zero running replicas.
- The old testing deployment's build completed, but its `/ready` health check repeatedly returned service unavailable and the deployment ended FAILED. No deploy-runtime log lines were returned for that failed deployment, so its root cause is not yet established.

**Disposition:** this is an existing old-app operations incident, not evidence of a FYNX 2.0 code failure. Do not change database plan, increase paid limits, restart/redeploy, alter production variables or change application source as part of this migration without a separate owner-approved cost/recovery action. Keep the legacy production and FYNX 2.0 migration work separate. The testing service remains unsuitable as a deployment target until its failed readiness check and staged patch are understood.


---

## Project Lead reconciliation addendum — 2026-12-15 (supersedes stale PR/run snapshots above)

**Current integrated branch state, verified against GitHub:**

- PR #69, `FYNX P2 | W0–W7 combined integration delivery`, was merged into **`appjet`** at 15:43 UTC on 2026-12-15.
- PR source head: `617a7d1d65c61cdbf8cef8df7c2e5dfdbf07b328`.
- Merge commit: `a9706dfff4c6402ff4435e5ba7db93f05e4c4f2e`.
- The current `appjet` HEAD is `1aa89b0339d308a01a627c2b513e938bf16c1159`, two commits ahead of that merge commit and not behind it.
- Exact-current-HEAD workflow run **#874 / 49580910729** completed successfully on `1aa89b0339d308a01a627c2b513e938bf16c1159` at 16:32:56 UTC: **12/12 jobs passed**, including backend/mobile validation, Expo/native generation, 59-screen preview rendering, dependency/SBOM audit, live mobile-to-backend health round trip, iOS simulator build/launch, Android emulator install/launch and standalone Android preview APK compilation.
- The earlier failed combined merge workflow and subsequent failed attempts are superseded for current automated CI status by run #874. Do not use the old PR #69 description or earlier status snapshots to describe the current `appjet` branch as unmerged or its latest workflow as failed.
- The conflict markers found in the merge commit's workflow file were removed by the later `appjet` update; the current workflow file at `1aa89b0` contains no conflict markers. This confirms the correction, not P2 acceptance.

**Repository governance remains a hard blocker:** GitHub currently reports `protected=false` and no required status checks for both `main` (HEAD `81a37afc60635510ba8a71be67967b3f0fe5be5b`) and `appjet` (HEAD `1aa89b0339d308a01a627c2b513e938bf16c1159`). Branch protection/rulesets, independent review requirements and active CODEOWNERS must be configured and verified by an authorized repository owner/admin. This addendum does not change branch settings.

**P2 decision remains HOLD — not accepted.** The green 12/12 run verifies automated checks on the current exact `appjet` HEAD; it does not close external, operational or physical acceptance gates. The following remain open based on the current evidence set:

1. P2-000: approve and verify the safe FYNX 2.0 Railway/Neon target and secret-safe database mapping; keep legacy services untouched.
2. P2-001: configure and verify branch protection/review/security settings and obtain Owner/legal dispositions for the 15 review-required licence entries.
3. P2-002: complete OPPO A5 CPH2727 physical acceptance, accessibility/dynamic-text checks and comparison against the original approved Home/Discover reference assets.
4. P2-003/P2-006: perform approved isolated live database recovery/restore and migration rollback testing, sustained-load/restart testing, and record measured RPO/RTO and operational alert evidence. Synthetic CI restore is not a live Neon recovery exercise.
5. P2-004/P2-008: close account verification/recovery and privileged step-up requirements; verify production secret, trusted proxy/TLS and privacy retention/export/deletion controls.
6. P2-005: select one approved existing object-store provider and configure a real inspection/scanning path; complete real object-byte upload, inspection, download, deletion, retry and retention tests. Keep media fail-closed until then.
7. P2-007: verify Firebase/FCM/APNs ownership and app/environment identity; complete token lifecycle, push delivery, quiet-hours enforcement and authorized deep-link acceptance. Push remains disabled until verified.

**Phase gate:** W1's integrated source and automated CI are now verified on the current `appjet` head. W0 and W2–W7 retain the blockers above; W7 remains **HOLD**. DEC-048 conditionally authorizes P3 only after the Project Lead verifies and records all mandatory P2 exit gates on one exact integrated candidate. Therefore P3 remains **NOT ACTIVE**. No merge to `main`, provider activation, production deployment, paid provisioning, real customer-data use or financial operation is authorized by this reconciliation.

**Safety:** this reconciliation was read-only apart from this documentation change on a separate review branch. No infrastructure, provider, secret, database, bucket, production deployment or financial capability was changed.


## Fresh read-only infrastructure revalidation — 2026-12-15

A fresh read-only check was performed after the GitHub reconciliation. It does not change the Owner-approved reuse-first direction in DEC-045 or the 2026-12-14 Owner reuse instruction.

### Railway

- The existing `FYNX-Isolated-Testing` project still contains only `fynx-backend-testing`, sourced from the legacy `greyhoundshop073-coder/FYNX` repository on `integration/fynx-single-apk-20261013`. Its latest deployment is FAILED/CRASHED; current status reports zero running replicas, one critical and one warning.
- Its existing staged patch `0953add2-40b0-470f-9408-44e13228ab9e` remains uncommitted with seven changes: the service source/config change and six Neon S3/media-provider variable changes. Variable values were not read. Do not accept or deploy this patch as a shortcut.
- `FYNX-Production` still contains `fynx-backend-production`, sourced from the legacy `greyhoundshop073-coder/FYNX`; its latest deployment is CRASHED with zero running replicas and one critical notification.
- The duplicate `FYNX-Isolated-Testing` project remains empty. No Railway project currently deploys the FYNX 2.0 repository.

### Neon

- Existing project `patient-lab-43403708` was found. Its branch listing currently returns **all six branches as archived**, including default `production`, `fynx-testing`, `live-recovery-20261101` and `fynx-dev-backend-20261122`; the latter has the recovery branch as parent and production ancestry. The remaining two historical branches are archived as well.
- The branch state-change timestamps are on 2026-12-15. This revalidation does not infer why the branches were archived.
- The project reports a six-hour history-retention window and the snapshots listing returned no snapshots.
- Read-only endpoint metadata still lists idle endpoints for five branches; this does not make an archived branch an approved or safe FYNX 2.0 target.
- No branch was activated, restored, created, deleted or modified. No database was queried or changed.

### Disposition

**P2-000 remains BLOCKED.** There is currently no verified live non-production Neon branch suitable to attach to FYNX 2.0, and no FYNX 2.0 Railway service. The existing legacy testing patch is not accepted. The Owner/operations administrator must confirm the cause and intent of the Neon branch archival state, select an approved safe branch or explicitly authorize a new isolated branch within the existing Neon project after reviewing data inheritance and cost, and approve a FYNX 2.0 Railway service mapping. Keep both legacy services and their staged changes untouched.

This was a read-only inventory. No Railway staged patch, deployment, service, variable, Neon branch, compute, database, bucket, object, credential or payment setting was changed.


## Current-baseline integration reconciliation — 2026-12-16

PR #75 remains a historical candidate, not an accepted integration: its head is 61 commits ahead / 23 behind current appjet and GitHub reports it non-mergeable. Its older identity controller/service must not overwrite the later AppJet identity implementation. The current candidate is draft PR #81, based on live appjet. It selectively ports the needed mobile session UI/API, current-session protection, W3C trace propagation and preview tooling while preserving the newer backend identity code. No branch reset, force-push to appjet/main or merge is authorized.

P2 remains HOLD until the final exact-head CI, repository governance, security review and Owner-only acceptance pass. External provider connections remain intentionally dormant. The current candidate does not create hosted infrastructure or activate payment, email-sending, push or media providers.

## Engineering closeout addendum — 2026-12-17 (PR #81 branch)

The P2 engineering closeout on `project-lead/p2-visible-shell-completion-2026-12-16` identified and corrected the remaining feasible local engineering defects below. Code changes through `cca0a34f065d27b4bfe74e365b8b8752a6c77d6d` (followed by this documentation commit) were verified locally; this addendum does not claim P2 GO or activate P3.

### Corrections delivered

- **P2-005 media deletion and inspection cleanup:** `media-lifecycle.service.ts` and `media.service.ts` now treat object deletion as a prerequisite for clearing `storage_cleanup_pending`; failed storage deletion or a stale/mismatched database update cannot falsely report cleanup as completed. Regression coverage in `media-service.test.ts` and `media-lifecycle.test.ts` exercises failed deletion, retry, and exact-row cleanup behaviour.
- **P2-002/P2-007 deep-link validation:** `navigation/paths.ts` now permits plaintext HTTP only for local preview hosts, rejecting insecure `http://fynx.app/...` links while continuing to accept reserved HTTPS hosts and the FYNX scheme. `navigation.test.ts` includes the regression assertion and retains local-preview coverage.
- No additional defect was evidenced in the reviewed request-id/W3C trace propagation contract, media migration schema (`0006` and `0012`), mobile identity/notification API clients, five-tab navigation/route tree, or CI workflow configuration beyond the items above. Real provider, database, device and hosted checks remain external as already listed in this document.

### Validation observed on this delivery

| Surface | Check | Result |
| --- | --- | --- |
| Mobile | `cd platform/apps/mobile && npm run typecheck && npx vitest run` | **PASS** — TypeScript clean; 12 test files, **132 passed**, 1 live round-trip test skipped without a running API target. |
| Backend | `cd platform/apps/backend && npm run typecheck && npm run build && npm run test:unit` | **PASS** — TypeScript/build clean; 22 unit suites, **141 passed**. |
| Dependencies | Repository dependency security scan (OSV, 905 resolved npm packages) | **PASS** — 0 high/critical findings; 1 local/unknown-source package outside public advisory coverage. This is not a whole-application security proof. |
| Backend PostgreSQL integration / live round trip | Requires an approved reachable isolated PostgreSQL database and API target | **Not executed locally on this candidate**; exact-head CI and approved hosted verification remain required. |

### Current disposition

P2 remains **HOLD** for Project Lead review and the external release gates already recorded (P2-000 infrastructure target/mapping, P2-001 governance/licences, P2-002 physical device/reference acceptance, P2-003/P2-006 isolated live recovery/load evidence, P2-004/P2-008 production security/privacy gates, P2-005 real approved media provider/scanner, and P2-007 approved push/deep-link verification). Payments, wallet custody, withdrawals, escrow, payouts and unapproved providers stay disabled. No merge, production deployment, P3 activation or external connection is authorized by this addendum.
