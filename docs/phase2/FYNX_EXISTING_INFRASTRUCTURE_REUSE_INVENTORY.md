# FYNX 2.0 — Existing Infrastructure Reuse Inventory

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-000 — Existing-resource audit and reuse gate  
**Status:** PARTIAL — repository and connected Railway/Neon inventory inspected; Cloudflare account/billing and provider-value mapping remain unverified  
**Inspection date:** 2026-12-11  
**Policy:** DEC-045 — reuse first; no duplicate paid services or provisioning without explicit Project Owner approval

## 1. Executive result

The old FYNX installation already has substantial infrastructure and backend capability. Phase 2 must reuse or adapt these resources before introducing anything new.

- Railway already hosts the old FYNX backend in a production project and an isolated-testing project.
- Neon already contains the existing PostgreSQL project and multiple FYNX branches. Private `fynx-media` buckets are present on the production, development, testing and recovery branches.
- The connected Railway production service has both Neon Object Storage and Cloudflare R2 variable-name families configured. The active value of `FYNX_MEDIA_STORAGE_PROVIDER` was deliberately not retrieved because doing so would also expose unrelated secrets. Therefore, do not assume which provider is currently active.
- The old backend already contains Gemini and Firebase FCM integration code. Railway's inspected service-variable names show Gemini key configured on testing but not production; no Firebase server-credential variable names were listed on either inspected Railway service. The integrations exist in code, but current server-side activation is not proven.
- PostgreSQL-backed background jobs already exist. No Redis dependency or Redis Railway service was found in the inspected backend package/project inventory.
- The old app is Node.js/Express, not NestJS. NestJS adoption must preserve/reuse suitable modules and contracts; do not assume a wholesale rewrite.
- One duplicate empty Railway testing project shell and one separate archived Neon dev-reset project exist. They are not being deleted or modified.

## 2. Verified inventory

### Railway

Connected Railway account inventory returned the following projects in the same workspace:

| Project | Environment | Service | Observed state | Classification |
|---|---|---|---|---|
| `FYNX-Production` | `production` | `fynx-backend-production` | Live service; latest deployment SUCCESS (2026-12-06); one replica in SFO; source `greyhoundshop073-coder/FYNX`, root `/backend`; health path `/health`; no volumes or Railway buckets | **REUSE** as existing host, subject to health, DB target, secrets and cost review |
| `FYNX-Isolated-Testing` (project ID `807bb8e2-00f4-4f2c-98cb-e393993f510a`) | `testing` | `fynx-backend-testing` | Live service with staged changes; latest deployment FAILED healthcheck (2026-12-05); source old FYNX integration branch; 7 staged changes | **ADAPT / INVESTIGATE**; preserve staged changes and diagnose before use |
| `FYNX-Isolated-Testing` (project ID `2a5931d4-e0a8-4c61-965e-39b45da3c184`) | `testing` | None | Empty project shell; no services, volumes or buckets | **NOT USED / DUPLICATE SHELL**; do not delete without Owner decision |

Production service variable names include `DATABASE_URL`, `FYNX_MEDIA_STORAGE_PROVIDER`, both `FYNX_NEON_*` and `FYNX_R2_*` configuration families, `JWT_SECRET`, `OPENAI_API_KEY` and Paystack/wallet settings. No `GEMINI_API_KEY` or Firebase service-account variable names were listed on this production service.

Testing service variable names include `DATABASE_URL`, `FYNX_MEDIA_STORAGE_PROVIDER`, `FYNX_NEON_*`, `GEMINI_API_KEY`, Paystack/wallet settings and other app integrations. No Firebase service-account variable names were listed. The testing service currently has seven staged configuration changes, including Neon storage variables. Do not accept, clear or overwrite those staged changes as part of this audit.

The failed deployment's build log shows that the backend `prestart` test chain aborts on `verify-marketplace-discovery-query.mjs:46`: assertion `legacy listing pagination must interpolate numbered PostgreSQL placeholders` fails. Railway then reports a healthcheck failure because the application does not complete startup. This is a test/prestart blocker, not evidence that the database or Railway host must be replaced. The deployment's logs also show several other backend checks passing before the assertion. Keep this as an old-app reference defect; do not patch the old app as part of the FYNX 2.0 reuse audit.

Variable **names only** were inspected; secret values were not retrieved or copied.

### Neon / PostgreSQL

The existing Neon project `patient-lab-43403708` (AWS `us-east-2`, PostgreSQL 18) contains these branches:

| Branch | State | Approx. logical data size | Private `fynx-media` bucket |
|---|---|---:|---|
| `production` | Ready; default; active compute | 34.6 MB | Present |
| `fynx-dev-backend-20261122` | Ready; active compute | 111.2 MB | Present |
| `fynx-testing` | Ready; active compute | 82.8 MB | Present |
| `live-recovery-20261101` | Ready; compute idle/suspended | 96.7 MB | Present |
| `backup-live-recovery-20261114-pre-backend-repair` | Archived | 96.7 MB | Not rechecked; archived |
| `fynx-cloudflare-worker-test-20261109` | Archived | 96.7 MB | Not rechecked; archived |

The production, development and testing branch endpoints report active read/write computes. The recovery branch is idle/suspended. The existing private bucket name is repeated per Neon branch because Neon Object Storage is branch-scoped; this is not a recommendation to create additional providers.

A second Neon project, `spring-mode-34864088` (display name `fynx-dev-backend-reset-20261122`, PostgreSQL 17), contains one archived default branch, `fynx-dev`, and no object-storage bucket. This appears to be a separate/duplicate dev-reset project; it is **not** selected as the primary database. Keep it untouched until the database target and retention need are confirmed.

**Important unresolved mapping:** Railway's `DATABASE_URL` values were not read. We have not yet proved which Neon project/branch each Railway environment connects to. Map this through a safe, non-secret endpoint/branch identifier check before any migration, schema change or deployment. Never paste the connection string into GitHub or reports.

### Old backend capabilities

Repository inspection of `greyhoundshop073-coder/FYNX` confirms:

| Capability | Evidence | Phase 2 disposition |
|---|---|---|
| Node.js + Express API | `backend/package.json` includes Express 4; old backend is an Express application | **ADAPT** toward the approved NestJS-with-Express direction, preserving sound modules and API behavior |
| PostgreSQL | `pg` dependency and shared `backend/databasePool.js` | **REUSE** existing Neon/PostgreSQL; avoid second DB provider |
| Background jobs | `backend/backgroundJobs.js` stores/claims/retries/idempotently processes jobs in PostgreSQL table `fynx_background_jobs` | **REUSE / ADAPT**; benchmark and test before adding Redis. A separately run worker is a process boundary, not a reason to add another host |
| Gemini AI | Gemini provider implementation and tests; testing Railway environment lists `GEMINI_API_KEY` | **REUSE** existing Gemini integration. Production activation/configuration is not proven by current variable-name inventory |
| Firebase FCM | `backend/notificationPush.js` implements FCM HTTP v1 delivery | **REUSE** existing FCM integration. Railway service-account credentials were not found by variable name in either inspected service; verify Firebase project/app and secret source before enabling |
| Media storage | `docs/FYNX_MEDIA_STORAGE_ROLLOUT.md` and backend adapter support PostgreSQL, Neon Object Storage and Cloudflare R2 | **REUSE ONE** suitable active object store. Existing Neon private buckets are verified; Cloudflare R2 account/bucket status still needs Cloudflare-side verification |

### Cloudflare R2

The Project Owner confirms an existing Cloudflare account/resource. The old backend supports R2, and the Railway production service lists the `FYNX_R2_*` variable-name family. This is evidence of an R2 integration/configuration path, **not** proof that the bucket exists, has data, is billed, or is the currently selected active provider.

Cloudflare account/bucket/usage/billing details could not be verified through the connected read-only tools available in this session. Before selecting R2 over the existing Neon private `fynx-media` buckets, inspect the existing Cloudflare account and bucket without creating, deleting or changing anything.

## 3. Duplication and cost conclusions

| Proposed component/provider | Already available? | Decision |
|---|---|---|
| Railway hosting | Yes; production and testing services exist | Reuse. No second host by default. |
| PostgreSQL / Neon | Yes; existing Neon PostgreSQL project and branches | Neon is the managed service; PostgreSQL is the database engine. Do not buy another PostgreSQL host. |
| Cloudflare R2 / Neon Object Storage | Both integration paths exist; Neon private buckets verified; Cloudflare bucket still to verify | Alternative object-store providers. Select one active target; do not run duplicate active media stores by default. |
| Gemini | Integration code and testing key variable exist | Reuse Gemini; do not add another AI vendor by default. |
| Firebase FCM | Integration code exists | Reuse FCM; do not add a second push provider. Confirm credentials/configuration before activation. |
| PostgreSQL job queue | Exists in old backend | Reuse/test first. |
| Redis | No Redis dependency in old backend package and no Redis Railway service found | Not currently required. Add only if benchmark evidence proves a gap and Owner approves cost. |
| NestJS | Not present in old backend dependency list | Framework migration/adaptation only; not a duplicate hosting/database service. Preserve existing working Node/Express capabilities where sound. |
| Separate worker | PostgreSQL-backed worker/job capability exists in code; no dedicated Railway worker service found | Determine process isolation need through workload tests. Use existing Railway capacity where suitable; no new hosting vendor. |

## 4. Required next actions

1. Confirm the active database target for each Railway environment without exposing credentials; identify Neon project/branch only.
2. Inspect Cloudflare R2 bucket existence, jurisdiction, contents/usage, billing and current production use. Do not create or modify a bucket.
3. Verify the active media provider selector through a secret-safe mechanism; do not retrieve unrelated secrets.
4. Verify Gemini and FCM configuration sources and whether production needs activation, without copying secret values.
5. Review the failed Railway testing deployment and its staged changes separately; the current known startup blocker is the prestart assertion in `verify-marketplace-discovery-query.mjs:46`; do not mutate the old service or staged configuration during inventory.
6. Decide which existing Neon project/branches are canonical and document retention/backup requirements before archiving or deleting anything.
7. Only after the inventory is accepted, design the NestJS/Express adaptation and worker execution plan against these existing resources.

## 5. Safety and non-actions

- No Railway project/service/environment/variable/deployment was created, edited or deleted.
- No Neon project, branch, compute, bucket, credential or database was created, changed or deleted.
- No Cloudflare resource was created, changed or deleted.
- No secret values or connection strings were retrieved into the report.
- No old FYNX source code was modified.
- No production app code, schema migration, data migration or live payment operation was performed.
- The duplicate empty Railway project and archived Neon dev-reset project remain untouched pending Owner decision.

## 6. Evidence sources

Old repository:
- `backend/package.json`
- `backend/databasePool.js`
- `backend/backgroundJobs.js`
- `backend/notificationPush.js`
- `backend/geminiAssistantProvider.js`
- `docs/FYNX_MEDIA_STORAGE_ROLLOUT.md`

Live read-only account inspection on 2026-12-10:
- Railway project/service/environment inventory for the connected FYNX workspace.
- Railway production and testing service configurations, variable names and recent deployment metadata.
- Neon project/branch/compute/object-storage/bucket inventory for the existing FYNX projects.

Account inspection is a point-in-time snapshot; billing and service state can change.


## 7. Follow-up Neon Object Storage verification (2026-12-11)

A further read-only check confirmed the existing Neon Object Storage state without creating
or changing any resources:

| Neon project / branch | Region | Storage enabled | Bucket state | Objects observed |
|---|---|---|---|---:|
| `patient-lab-43403708` / `production` | `aws-us-east-2` | Yes | Private `fynx-media` | 0 |
| `patient-lab-43403708` / `fynx-testing` | `aws-us-east-2` | Yes | Private `fynx-media` | 7 (about 8.58 MB) |
| `patient-lab-43403708` / `fynx-dev-backend-20261122` | `aws-us-east-2` | Yes | Private `fynx-media` | 0 |
| `spring-mode-34864088` / `fynx-dev` | `aws-us-east-2` | Yes | No bucket listed | 0 |

The seven testing objects were grouped under the `media/` prefix. Object names and contents
were not copied into this inventory. This does not establish that the objects are disposable
or test-only; preserve them until their owner and purpose are verified.

The primary Neon project is in `aws-us-east-2`, a region supported by Neon Object Storage.
The existing private buckets are therefore technically usable by the backend when the exact
Railway-to-Neon branch mapping and credential scope are verified. Their existence does not
prove that the new FYNX 2.0 backend is using them.

**Provider selection remains OPEN.** Cloudflare R2 bucket existence, location, contents, usage
and billing have not been verified. The Railway media-provider selector value was not
retrieved. Do not select Neon or R2 as the active provider, create another bucket, copy objects,
or change a production setting until the existing active provider and its data are identified.

This follow-up used read-only Neon project, branch, storage and bucket/object-list operations.
No storage credentials, connection strings, object names, or object bytes were retrieved.
No Neon, Railway, or Cloudflare resource was modified.

## 9. Read-only live account revalidation — 2026-12-12

Inspection was repeated against the connected Railway workspace and Neon account. Only resource metadata, service configuration without variable values, variable names, branch state and object counts were inspected. No credentials, connection strings, object keys or object bytes were retrieved.

### Railway: current connected workspace

| Project | Environment / service | Source | Current deployment / state | Reuse finding |
|---|---|---|---|---|
| `FYNX-Production` (`487fd5aa-cb16-4a87-a37d-0e36ee8e35a0`) | `production` / `fynx-backend-production` | `greyhoundshop073-coder/FYNX`, root `/backend`; no branch override | Live; latest deployment SUCCESS on 2026-12-06; one SFO replica; no volumes, Railway buckets or staged changes | Existing old-FYNX production host only. It is not a FYNX 2.0 service and must not be repointed as part of this P2 task. |
| `FYNX-Isolated-Testing` (`807bb8e2-00f4-4f2c-98cb-e393993f510a`) | `testing` / `fynx-backend-testing` | `greyhoundshop073-coder/FYNX`, root `/backend`, branch `integration/fynx-single-apk-20261013` | Live service with a STAGED patch of seven changes; latest deployment FAILED on 2026-12-05; one SFO replica; no volumes or Railway buckets | Old-FYNX testing service only. Do not deploy FYNX 2.0 here or accept/clear the pending patch during this audit. |
| `FYNX-Isolated-Testing` (`2a5931d4-e0a8-4c61-965e-39b45da3c184`) | `testing` / no services | No source | Empty project; no services, volumes or buckets | Duplicate empty project shell. Do not delete or repurpose without Owner approval. |

The testing service's seven staged additions are the source branch plus `FYNX_MEDIA_STORAGE_PROVIDER` and the five `FYNX_NEON_*` endpoint/region/access-key/bucket settings. Railway reports the patch as STAGED and non-destructive; the encrypted values remain redacted. It is not accepted or deployed. The current production service lists both `FYNX_NEON_*` and `FYNX_R2_*` variable-name families; the testing service lists the Neon family but no R2 variable names. Neither selector value was read, so variable names do not prove the active provider.

**Critical finding:** none of the three Railway projects/services in the connected workspace currently deploys `greyhoundshop073-coder/FYNX-2.0`. Both live services still point at the old `greyhoundshop073-coder/FYNX` repository. There is therefore no verified FYNX 2.0 Railway deployment target yet. Do not switch either old service's repository or accept the staged test patch as a shortcut.

`DATABASE_URL` is present by variable name on the old production and testing services, but the OAuth connection redacts its value. The exact Neon project/branch mapping remains unverified. No attempt was made to retrieve or print the connection strings.

### Neon: current branch and object-storage state

Project `patient-lab-43403708` (PostgreSQL 18, `aws-us-east-2`) currently exposes six branches:

| Branch | State | Default / primary | Private `fynx-media` objects |
|---|---|---|---:|
| `production` | Ready | Yes / yes | 0 |
| `fynx-dev-backend-20261122` | Ready | No / no | 0 |
| `fynx-testing` | Ready | No / no | 7 |
| `live-recovery-20261101` | Ready | No / no | 0 |
| `backup-live-recovery-20261114-pre-backend-repair` | Archived | No / no | Not inspected (archived) |
| `fynx-cloudflare-worker-test-20261109` | Archived | No / no | Not inspected (archived) |

The four ready branches each have a private `fynx-media` bucket. The seven objects in the testing bucket were counted only; keys and bytes were not retrieved. Preserve those objects until their owner and purpose are confirmed. No bucket was created, modified or deleted.

The Neon project reports a 21,600-second (six-hour) history-retention setting. A read-only snapshot listing returned no snapshots. This is not evidence of a tested backup/restore process and does not close P2-006.

Project `spring-mode-34864088` (`fynx-dev-backend-reset-20261122`, PostgreSQL 17) still has one archived default branch, `fynx-dev`, and no object-storage bucket. It remains an unselected dev-reset project; do not delete or repurpose it without the Owner's decision.

### Provider and hosting decision boundary

- **Railway:** the current live projects are old-FYNX services, not FYNX 2.0. The duplicate empty project is not automatically approved as a target. No new service or deployment was created.
- **PostgreSQL:** `patient-lab-43403708` is the existing multi-branch Neon project and is a candidate for reuse, but the old Railway `DATABASE_URL` targets are still not mapped. No schema or data migration is authorized by this inventory.
- **Media:** private Neon buckets exist, including seven existing testing objects. Production R2 variable names exist, but Cloudflare-side bucket/usage/billing and active selector values remain unverified. Keep P2-005 fail-closed; do not select a provider or copy data.
- **Push:** neither inspected Railway service lists Firebase service-account variable names. Firebase project ownership, service-account source, Android app registration and APNs credentials remain unverified. Keep device-token registration and FCM delivery disabled.
- **Safety:** no Railway staged patch was accepted, no service source or variable was changed, no Neon branch/compute/bucket was changed, and no production or customer data was read or modified.

### P2-000 status after revalidation

**PARTIAL / BLOCKED on owner-controlled resource verification.** The live inventory is now more precise, but it does not prove the `DATABASE_URL` mapping, Cloudflare R2 account/bucket/billing, active media provider, Firebase ownership/credentials or an approved FYNX 2.0 Railway target. These are genuine external/account decisions, not missing application code. Continue implementation and CI work independently; do not make an unapproved provider or deployment change.

## Read-only provider mapping revalidation — 2026-12-12

### Railway

- `FYNX-Production` / `fynx-backend-production` sources legacy `greyhoundshop073-coder/FYNX`, root `/backend`.
- The populated `FYNX-Isolated-Testing` / `fynx-backend-testing` service also sources legacy `FYNX`, root `/backend`; it has seven staged changes, left untouched.
- A second `FYNX-Isolated-Testing` project has no services.
- No inspected Railway service sources `greyhoundshop073-coder/FYNX-2.0`.
- Variable values were not retrieved; no deployment or configuration was changed.

### Neon

- Existing project default branch is `production`; `fynx-testing` is a child of `production` and itself a parent of `live-recovery-20261101`.
- The `fynx-testing` branch contains seven pre-existing media objects of unknown purpose.
- Project history-retention metadata is 21,600 seconds (six hours).
- No connection string, SQL query or table contents were accessed; no branch/database/resource was changed.

**Reuse conclusion:** current production/testing services and branches are legacy/production-derived, not proven FYNX 2.0 synthetic environments. Do not repurpose them for P2 tests. The empty isolated Railway project is only a candidate; service/database creation or compute enablement requires explicit Owner approval and a cost boundary. No new paid resource was provisioned.

## 10. Live read-only revalidation — 2026-12-13

**Inspection boundary:** connected Neon and Railway metadata only. No secret values, database URLs, SQL/table contents, object keys/bytes, Cloudflare account data, Firebase credentials or production customer data were retrieved. No resource, configuration, deployment, bucket, branch or data was modified.

### Railway — connected workspace

| Project / environment | Service | Source | Latest state | Result |
|---|---|---|---|---|
| `FYNX-Production` / `production` | `fynx-backend-production` | `greyhoundshop073-coder/FYNX` (legacy repository) | Deployment SUCCESS, 2026-12-06; no staged changes | Legacy production service only. Not a FYNX 2.0 target. |
| `FYNX-Isolated-Testing` / `testing` (project `807bb8e2-00f4-4f2c-98cb-e393993f510a`) | `fynx-backend-testing` | `greyhoundshop073-coder/FYNX`, branch `integration/fynx-single-apk-20261013` | Deployment FAILED, 2026-12-05; seven staged changes remain | Legacy testing service only. Staged patch left untouched. |
| Duplicate empty `FYNX-Isolated-Testing` project `2a5931d4-e0a8-4c61-965e-39b45da3c184` | No services | None | Empty | Not selected or repurposed. |

**Critical boundary re-confirmed:** no service in the connected Railway workspace deploys `greyhoundshop073-coder/FYNX-2.0`. Do not repoint either legacy service, accept the staged test patch, create a new service, or deploy from this workstream. The seven staged testing changes and the failed legacy deployment are preserved for their existing owner. Historical logs attribute the legacy startup failure to the old repository's prestart assertion at `verify-marketplace-discovery-query.mjs:46`; that defect is outside this FYNX 2.0 reuse task.

### Neon — PostgreSQL and object storage

- Project `patient-lab-43403708` remains PostgreSQL 18 in `aws-us-east-2`; project metadata was updated at `2026-12-13T08:00:46Z`.
- Six branches were returned: `production` (READY, default/primary), `fynx-dev-backend-20261122` (READY), `fynx-testing` (READY), `live-recovery-20261101` (READY), and two archived recovery/test branches.
- Read-only branch storage metadata confirms object storage is enabled in the four READY branches. Each exposes one private `fynx-media` bucket, with an S3-compatible regional endpoint in `us-east-2`.
- The prior 2026-12-12 listing recorded seven pre-existing objects (approximately 8.3 MB) in `fynx-testing/fynx-media`. This 2026-12-13 recheck did not enumerate or read those objects. Their owner, content and purpose remain unverified; preserve them and do not use the bucket for synthetic upload/delete tests.
- No `DATABASE_URL`, SQL, connection string, credentials or application data was inspected. The mapping of Railway environment → exact Neon project/branch remains NOT VERIFIED.

### Cloudflare R2 — access limitation and provider recommendation

The connected tool set in this session has no Cloudflare account/bucket inventory capability. A provider-directory search did not surface an installable Cloudflare connector. Consequently, R2 bucket existence, bucket name/account ownership, jurisdiction/location, contents, request activity, billing, lifecycle policy, encryption settings and current application usage remain **NOT VERIFIED**. Legacy Railway variable *names* include an `FYNX_R2_*` family; those names are not proof that a bucket exists or is currently used. The media-provider selector value was not read.

**Provisional technical recommendation (not provider activation): use Cloudflare R2 as the single intended FYNX 2.0 media object store, subject to account/bucket verification.** Reasons:
1. It aligns with the Project Owner's stated Cloudflare preference and DEC-045's reuse-first rule.
2. The legacy FYNX codebase already contains an R2-compatible adapter path, which is evidence of an implementation starting point, not proof of production readiness.
3. R2 supports short-lived S3-compatible presigned object requests and configurable CORS; this suits private, server-authorized media transfer when exact origins, methods and signed headers are configured.
4. R2's internet egress is free. Cloudflare's published standard-storage rate for new pay-as-you-go subscriptions beginning 2027-01-01 is $0.0185/GB-month; existing subscriptions retain the prior $0.015/GB-month rate until 2027-03-15. Class A/B operation charges and free monthly operation allowances still apply.
5. Neon Object Storage's published paid-plan storage rate is $0.023/GB-month, with no per-operation fee; transfer is measured against the associated Neon public network transfer allowance and may incur transfer charges when exceeded. For FYNX's likely photo/video delivery volume, predictable free public egress makes R2 the better default candidate, although actual cost depends on storage volume, request mix, cache hit rate, account plan and negotiated/current prices.

Reference material checked 2026-12-13:
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Cloudflare R2 presigned URLs: https://developers.cloudflare.com/r2/api/s3/presigned-urls/
- Cloudflare R2 CORS: https://developers.cloudflare.com/r2/buckets/cors/
- Neon Object Storage pricing: https://neon.com/pricing
- Neon Object Storage concepts: https://neon.com/docs/object-storage/overview

**Activation gate remains BLOCKED.** Before creating or wiring the adapter, verify the existing Cloudflare account and target bucket without changing it: bucket identity and owner; jurisdiction/location; data and current consumers; billing/plan and usage; encryption and private-access defaults; CORS; lifecycle/retention; least-privilege S3-compatible credentials and rotation; supported checksums/HEAD metadata and deletion semantics; and an isolated, explicitly approved test target. Confirm that no existing production or legacy application relies on the bucket. If a bucket must be created, a paid plan enabled, or new chargeable resources provisioned, obtain Project Owner approval first. Do not activate Neon and R2 simultaneously. Keep the FYNX 2.0 media adapter fail-closed until these checks and content-inspection/processing requirements pass.

### Other existing integrations

- **Firebase FCM:** no fresh credential/ownership check was possible in this read-only infrastructure revalidation. The previously recorded FCM project/app, server credential source, Android identity and APNs ownership remain unverified. Keep device-token registration and push delivery disabled.
- **Gemini:** existing integration/source evidence remains a reuse candidate; no secret values or production activation were checked in this update.
- **PostgreSQL jobs / Redis:** no new evidence justifies adding Redis or a second queue provider. Continue with the approved PostgreSQL transactional outbox unless measured workload and owner-approved costs establish a requirement for a different supporting workload.
- **FYNX 2.0 Railway target:** remains absent from the connected Railway projects. A dedicated FYNX 2.0 service/environment and safe database mapping must be explicitly approved before any deployment or environment mutation.

### P2-000 disposition after 2026-12-13 recheck

**Status: PARTIAL / BLOCKED — not ready for P2 closeout.** Read-only resource inventory is refreshed. The unresolved gates are external/account access or owner approval, not missing evidence that should be fabricated:
- Cloudflare bucket/account usage, region, billing and policy verification;
- provider-selector and Railway-to-Neon project/branch mapping through a secret-safe approved mechanism;
- an authorized isolated FYNX 2.0 Railway deployment target and database environment;
- FCM project/app and server-credential ownership verification.

No Cloudflare, Railway, Neon, Firebase, PostgreSQL, repository secret or production customer resource was changed. No new service or paid resource was provisioned.


## 2026-12-13 Project Lead read-only revalidation

- Railway Production and Testing services still point to the legacy `greyhoundshop073-coder/FYNX` repository, not FYNX 2.0. The legacy Testing service still has staged changes and a failed deployment. The separate connected testing project has no services. No Railway service, deployment, variable or environment was changed.
- Neon project `patient-lab-43403708` remains PostgreSQL 18. The branch `fynx-dev-backend-20261122` is a descendant of `live-recovery-20261101`, which is itself descended from `fynx-testing` and the default `production` branch. Treat it as production-derived, not as a clean isolated restore/test target. No database rows, connection strings, object keys or object bytes were read.
- Private `fynx-media` buckets exist on four Neon branches. Their presence does not prove provider ownership, billing approval, scanner integration, object deletion semantics or a safe test-data boundary.
- No connected Cloudflare or Firebase administration source is available to verify R2 ownership/billing/policy or Firebase project ownership, FCM/APNs credentials and device-token configuration. Those remain UNVERIFIED, not passed.
- GitHub branch metadata reports `protected=false` for both `main` and `appjet`; the accessible repository rulesets list is empty. Direct branch-protection reads return 403. Required reviews/checks, force-push restrictions and admin security controls are therefore not configured or not verifiable through the connected access.
- The latest dependency audit still has 15 review-required lockfile entries: two `caniuse-lite` entries under CC-BY-4.0 and thirteen `lightningcss`/platform-package entries under MPL-2.0. No blocked licence was reported; Owner/legal disposition is still required before declaring the licence gate closed.
- No live resource was provisioned, mutated, deployed, restored or deleted. No new spend was incurred.


## 7. Current owner-safe infrastructure recheck — 2026-12-16

This recheck used read-only Neon and Railway inventory calls. No branch, project, service, deployment, variable, staged patch or storage resource was changed.

### Neon current state

Project `patient-lab-43403708` remains PostgreSQL 18 in `aws-us-east-2`, on the Free plan. All six branches now report `archived`:

- `production` — default branch, archived.
- `fynx-testing` — archived.
- `live-recovery-20261101` — archived.
- `fynx-dev-backend-20261122` — archived.
- `backup-live-recovery-20261114-pre-backend-repair` — archived.
- `fynx-cloudflare-worker-test-20261109` — archived.

The project is owned by organization `org-winter-silence-22635917`; effective permission for the connected integration is ADMIN. No unarchive, restore, branch creation, migration or SQL was performed. This remains a hard P2-000/P2-003 blocker until the Project Owner explicitly chooses and authorizes the isolated FYNX 2.0 database target and its lineage. Do not select the old production branch merely because it is the default.

### Railway current state

The Railway account exposes three FYNX projects in the same workspace:

| Project | Project ID | Current read-only result |
|---|---|---|
| `FYNX-Isolated-Testing` | `807bb8e2-00f4-4f2c-98cb-e393993f510a` | Service `fynx-backend-testing` still deploys old repository `greyhoundshop073-coder/FYNX`, branch `integration/fynx-single-apk-20261013`; latest deployment FAILED (2026-12-05); one replica; service has seven staged changes. Patch `0953add2-40b0-470f-9408-44e13228ab9e` remains STAGED. |
| `FYNX-Production` | `487fd5aa-cb16-4a87-a37d-0e36ee8e35a0` | Service `fynx-backend-production` still deploys old repository `greyhoundshop073-coder/FYNX`; latest deployment CRASHED (2026-12-06); one replica; no staged patch. |
| `FYNX-Isolated-Testing` | `2a5931d4-e0a8-4c61-965e-39b45da3c184` | Empty duplicate project: no services, volumes or buckets. |

The existing testing staged patch was not accepted or deployed. Production and testing services were not modified. The empty duplicate project was not deleted. No Railway FYNX 2.0 deployment exists in this inventory.

### P2-000/P2-003 disposition

Existing Railway and Neon resources cannot currently serve as a proven safe FYNX 2.0 non-production environment: the connected Railway services still source the old repository, the testing service has an unresolved staged patch and failed deployment, and every branch in the known Neon project is archived. Creating a new paid project or restoring/unarchiving an existing branch would exceed the approved safety boundary. The Project Owner must explicitly approve a specific isolated database target/lineage and any required resource action before the environment can be prepared.



## Owner-confirmed sequencing and reuse update — 2026-12-16

The Owner has confirmed that Cloudflare and email receiving are already set up. Preserve those settings; do not recreate, rotate or reconfigure them as part of this UI-first work. The Owner has instructed that external connections be deferred until the relevant implementation phase so credentials/services are not activated prematurely. Therefore no new Railway/Neon connection, deployment, database restore, email-sending provider, FCM/APNs, media provider/scanner or payment provider is activated by PR #81.

Existing code, staging resources and synthetic test paths are preserved. A resource being visible in a provider console is not evidence that FYNX 2.0 is connected to it. Record exact project/service/branch mappings only after the Owner authorizes the connection phase and the target is verified. No paid infrastructure or customer data is used.
