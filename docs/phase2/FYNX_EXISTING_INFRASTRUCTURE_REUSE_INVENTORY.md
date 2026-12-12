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


## 8. Follow-up provider verification — 2026-12-12

Read-only inspection was repeated against the existing connected accounts; no variable values, credentials, object bytes, deployments or infrastructure settings were changed.

### Railway isolated testing
- Project: `FYNX-Isolated-Testing` (`807bb8e2-00f4-4f2c-98cb-e393993f510a`), environment `testing`, service `fynx-backend-testing`.
- The service still deploys the older repository `greyhoundshop073-coder/FYNX`, branch `integration/fynx-single-apk-20261013`; latest deployment remains FAILED (2026-12-05) and seven staged configuration changes remain. Do not deploy FYNX 2.0 to this service or accept/clear its staged changes.
- The OAuth connector exposed variable names only. Relevant names include `FYNX_MEDIA_STORAGE_PROVIDER`, `FYNX_NEON_S3_ENDPOINT`, `FYNX_NEON_S3_REGION`, `FYNX_NEON_S3_ACCESS_KEY_ID`, `FYNX_NEON_S3_SECRET_ACCESS_KEY`, `FYNX_NEON_STORAGE_BUCKET` and `GEMINI_API_KEY`. No `FYNX_R2_*` or Firebase service-account variable names were present on this testing service. The selector value and credentials were not readable; do not infer the active runtime provider from names alone.

### Neon Object Storage
- Existing project `patient-lab-43403708`, branch `fynx-testing` (`br-floral-shape-b5mbajl5`) remains READY in `aws-us-east-2`.
- Object storage is enabled; bucket `fynx-media` exists with private access.
- Seven pre-existing objects remain in the bucket (approximately 8.3 MB). Only object metadata/count was inspected; no keys or bytes were exported in this update. Their purpose/owner is not proven, so they are not to be overwritten or used for synthetic end-to-end tests.

### Old FYNX adapter and FCM evidence
- Read-only old-repository inspection confirms `backend/mediaStorage.js` supports `neon` and `r2` through the S3-compatible SDK; its default provider is `postgres`. The old Neon media deployment record states that the existing testing branch was selected as Neon in that separate runtime. This is reuse evidence, not proof that the current Railway test service's selector value or FYNX 2.0 runtime is Neon.
- Old `backend/notificationPush.js` implements Firebase FCM HTTP v1 and defaults its project identifier to `fynx-f0868`, but server credentials require `FIREBASE_SERVICE_ACCOUNT_JSON` or the pair `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY`. Those variable names were not present in the inspected Railway production or testing service inventories. Firebase project ownership, app registrations, service-account source and APNs credentials remain unverified.

### Decision boundary
- **Media:** Neon Object Storage is a credible existing reuse candidate; Cloudflare R2 remains unverified. The active selector value, credential scope, CORS, encryption, retention/lifecycle and bucket ownership still need account-owner verification. Keep P2-005 fail-closed; do not wire or activate a provider against the populated bucket.
- **Push:** existing FCM code is reusable reference only. No server credential evidence exists in the inspected Railway services; keep FCM and device-token registration disabled until the project owner verifies the existing Firebase project, credentials, Android app and APNs configuration.
- No Railway, Neon, Cloudflare or Firebase resource was modified. No production environment or customer data was accessed or changed.
