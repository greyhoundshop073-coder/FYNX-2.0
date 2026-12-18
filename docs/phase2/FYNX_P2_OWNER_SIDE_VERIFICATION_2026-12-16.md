# FYNX 2.0 — P2 Owner-Side Verification and Integration Reconciliation

> Historical snapshot as of 2026-12-16. Phase status and transition are superseded by `P2_EXIT_DECISION_2026-12-17.md`: P2 is closed for phase progression with restricted carry-forward and P3 is active. This note does not waive any technical, security, provider, owner, recovery or release gate recorded in this document.


**Phase:** P2 — Core Platform Foundation  
**Tasks:** FYNX-P2-000, FYNX-P2-001, FYNX-P2-002; W0 integration verification  
**Status:** PARTIAL / HOLD — this report does not close P2 or authorize P3  
**Owner:** Project Lead (ChatGPT)  
**Inspection date:** 2026-12-16  
**Base branch:** `appjet`  
**Base SHA:** `8d15de24d2b12f5ed137e6e0b11fdaa151ffa8ee`  
**Delivery branch:** `project-lead/p2-owner-side-verification-2026-12-16`  
**Change scope:** New owner-side verification record only; no AppJet implementation files changed.

## 1. Purpose and safe-work boundary

This report refreshes the owner-side infrastructure, repository-control, CI, mobile-shell and integration evidence using the latest accessible repository/account metadata.

The inspection was read-only for Railway and Neon. No environment-variable values, credentials, connection strings, database rows, object contents or customer data were read. No infrastructure, database, bucket, deployment, payment provider, secret or production configuration was changed. No new paid service was created. The old FYNX repository remains legacy/reference only. No PR was merged, no ruleset enabled and no P3 work started.

AppJet owns P2 implementation modules and task evidence for P2-003 through P2-008. This report does not modify those files or claim their work as Project Lead implementation.

## 2. Executive disposition

| Area | Current disposition | Safe work completed in this audit | Remaining hard gate |
|---|---|---|---|
| P2-000 — environment readiness | **PARTIAL / intentionally dormant** | Refreshed legacy inventory and recorded Owner-created FYNX 2.0 Railway staging project/empty API-worker services plus a READY Neon staging branch | No source attached, variables/secrets configured, DB connection or deployment; Cloudflare/R2 and Firebase/FCM ownership/usage remain separate verification items |
| P2-001 — repository/CI/supply chain | **PARTIAL** | Verified CODEOWNERS, ruleset state, CI controls, supply-chain checks, PR ancestry and exact run summaries | Required rules are not enforced; 15 licence review entries need Owner/legal disposition; server-side security alert settings not verified; stale PR bases need reconciliation |
| P2-002 — mobile shell/navigation | **PARTIAL** | Inspected Expo route tree, navigation model and shell/layout regression tests; confirmed native CI artifacts | Physical OPPO A5, accessibility/manual acceptance, original Home/Discover reference assets and human visual comparison remain outstanding |
| P2-003 through P2-008 | **PARTIAL** | Reconciled latest AppJet commit and current evidence boundary | Integrated lineage, live provider checks, recovery/operations and owner/provider gates remain open |
| P2 integrated candidate | **HOLD** | Identified draft PR dependency divergence and latest candidate/test runs | No single reviewed, non-conflicting integrated candidate SHA is yet demonstrated |

**Overall P2: PARTIAL / HOLD. P3 is not authorized.**

The Owner's later 2026-12-16 timing instruction is recorded in §11 and in the scope comment on PR #75. It supersedes this report's earlier assumption that all hosted/provider activations should remain immediate P2 exit tasks. It does not waive source-code security, data-integrity, privacy, CI, visual or device acceptance.

## 3. P2-000 — current infrastructure inventory

### Railway workspace

| Project | Environment/service | Source | Observation |
|---|---|---|---|
| `FYNX-Production` — `487fd5aa-cb16-4a87-a37d-0e36ee8e35a0` | `production` / `fynx-backend-production` | `greyhoundshop073-coder/FYNX`, root `/backend` | Legacy FYNX service; no staged changes observed |
| `FYNX-Isolated-Testing` — `807bb8e2-00f4-4f2c-98cb-e393993f510a` | `testing` / `fynx-backend-testing` | `greyhoundshop073-coder/FYNX`, root `/backend` | Legacy FYNX service; 7 staged changes remain; not accepted or deployed |
| Duplicate `FYNX-Isolated-Testing` — `2a5931d4-e0a8-4c61-965e-39b45da3c184` | `testing` / no service | — | Empty duplicate legacy project |

### Owner-created FYNX 2.0 staging resources — 2026-12-16

A later Owner update on PR #75 confirms a separate FYNX 2.0 staging project:

- Railway project `FYNX-2.0` — `eb59e621-4303-467a-aa28-d7b9a8e32540`; environment `staging` — `3490a585-7988-40f4-a7c6-f4d73492db58`.
- Empty API service `fynx-api-staging` — `6c863099-bf0c-4000-be2b-388ac7e6233a`.
- Empty worker service `fynx-worker-staging` — `24fa8d47-3070-4c67-b1ad-d5d58b0112b9`.
- No source repository/branch attached, no variables configured and no deployment triggered.

This Owner-reported setup supersedes the earlier statement that no FYNX 2.0 Railway service existed. The two services are separate from the three legacy/old-app projects above. Under the newer UI-first direction, leave the two new services empty and dormant; do not connect, configure or deploy them now.

Both legacy Railway services still point to the old repository. Variable *names* were inspected only; `DATABASE_URL` values were never read. The existence of a project and empty services does not establish a live FYNX 2.0 runtime or database connection.

Variable *names* were inspected only. Both existing services expose a `DATABASE_URL` name, but its value was not read; therefore no Railway-to-Neon project/branch mapping is established. The production service has both R2 and Neon Object Storage variable-name families; the testing service has Neon Object Storage names and staged storage changes. Selector values and Cloudflare account ownership/billing cannot be verified from the connected account. Firebase project, FCM and APNs ownership/credential scope also remain unverified.

### Neon workspace

Two existing projects were identified:

- `patient-lab-43403708` — PostgreSQL 18, AWS `us-east-2`, history retention 21,600 seconds (six hours).
- `spring-mode-34864088` — `fynx-dev-backend-reset-20261122`, PostgreSQL 17, same region.
- Owner-created project `fynx-2-0-staging` — project ID `winter-base-14387579`, Free plan, AWS `eu-west-2`, PostgreSQL 18. Its default branch `staging` (`br-wild-mode-bjeq6cy9`) was read as **READY**; database `fynx_staging`, role `fynx_app`. Owner-reported compute min/max is 0.25 CU and branch history retention is 21,600 seconds (six hours). Project metadata reports `suspend_timeout_seconds=0`; verify effective compute suspension behaviour before any future workload, without changing it now.

All six branches in the older `patient-lab-43403708` project were archived on 2026-12-15: `production`, `fynx-testing`, `live-recovery-20261101`, `fynx-dev-backend-20261122`, `backup-live-recovery-20261114-pre-backend-repair` and `fynx-cloudflare-worker-test-20261109`. The `fynx-dev` branch in `spring-mode-34864088` was also archived on 2026-12-06. The new `fynx-2-0-staging` branch is a separate READY staging target, not one of those archived branches. No SQL, application data, bucket or secret was created/read in the Owner-reported setup; no Railway-to-Neon connection was configured.

Do not unarchive, reset, restore, truncate, migrate or repurpose archived production-derived branches for a new test. A safe FYNX 2.0 database target requires an explicitly approved isolated branch/project and a secret-safe mapping from the intended Railway environment.

**P2-000 is PARTIAL / intentionally dormant.** The Owner has created a separate FYNX 2.0 Railway staging project with empty API/worker services and a separate READY Neon staging project/branch. No application source is attached, no Railway environment variables/secrets or database URL are configured, and no deployment or database connection has occurred. The Owner has directed that these resources remain dormant until a consuming app feature is ready. Do not activate them now. Cloudflare/R2 account/bucket policy and Firebase/APNs ownership remain unverified through this connector; Cloudflare and email receiving are Owner-confirmed existing setup.

## 4. P2-001 — GitHub governance, CI and supply chain

### Branch controls

The repository-owner-created ruleset `29701300`, named `FYNX Protected Integration Branches.`, targets `main` and `appjet`, but its enforcement is **disabled**. It currently contains deletion restriction, non-fast-forward restriction and a pull-request requirement with **zero required approvals**. Code-owner review, required conversation resolution and required status checks are not configured. The live branch metadata reports `protected=false` for `appjet`.

The `.github/CODEOWNERS` file exists on `appjet` and assigns all paths to `@greyhoundshop073-coder`. This records ownership but does not prove review enforcement. Keep the ruleset disabled until the development-branch workflow and required checks have been verified; do not treat a disabled ruleset as active protection.

### Proprietary licensing

No open-source licence was added. This is intentional: FYNX 2.0 is proprietary. Do not add a public MIT/Apache/GPL licence as a way to clear dependency checks.

The third-party dependency licence audit is present and runs in CI. The latest successful integrated candidate audit reports **1,099 package entries: 1,084 allowed, 15 review-required, 0 blocked**; the audit's seven regression tests passed. Review-required entries include CC-BY-4.0 attribution obligations for `caniuse-lite`, MPL-2.0 terms for `lightningcss` platform packages, and the dual BSD-3-Clause/GPL-2.0 expression for `node-forge`. Automated classification is not legal approval. Owner/legal must document the appropriate notice/selected licence disposition before release.

Backend and mobile npm audits in the same candidate run reported **zero vulnerabilities**. CycloneDX SBOM generation, exact-SHA artifact attestation and uploads succeeded. The current workflow has immutable SHA pins for the actions it invokes, includes Trivy native Android/iOS scans and HIGH/CRITICAL vulnerability gates, and sets artifact retention (30 days for package SBOMs and preview evidence; 14 days for native build/scan evidence). These checks are strong CI controls, not a complete security certification.

GitHub server-side Dependabot, secret-scanning/push-protection and code-scanning alert states remain **NOT VERIFIED** through the connected administrative surface. Repository-history Gitleaks scan success does not prove those GitHub account settings are enabled.

## 5. P2-002 — mobile shell and navigation review

The current mobile application uses Expo Router and React Native. Source and tests inspected on `appjet` confirm:

- Five-action navigation order: Home | Discover | Create | Messages | Me.
- Create is a modal overlay, not a separate stack tab.
- Marketplace is nested inside Discover; Seller Centre is nested inside Marketplace.
- Switching tabs preserves each tab's stack; reselecting a tab returns to root/requests scroll-to-top.
- Back unwinds Seller Centre → Marketplace → Discover and then tab history.
- Deep links use the same route contract; unknown hosts/paths, unsafe credentials, PII query keys and fragments are rejected.
- Shared screen-header safe-area spacing has a regression test with an injected top inset.
- Shell tests assert accessible tab labels/selection, honest empty/gated states, Marketplace entry points, no fabricated activity and no Wallet money action.

The current route-tree and shell tests provide meaningful coverage of the **implemented shell routes**. They do not prove that all 143 planning routes from the wider route registry are implemented and accepted.

### Native and visual evidence boundary

PR #75 workflow run `49801837854` completed **14/14 jobs successfully** on its PR merge ref `0370ea6529fda3178ec43d5947b928fe92c3db37`, testing source head `7a4b591c60507ca486f6761c46aa62e4730f2197`. It includes successful backend/mobile foundation validation, mobile-to-API round trip, Android APK build/emulator launch, iOS simulator build/install/launch, preview rendering, SBOM and secret scanning. The run produced native and visual evidence artifacts.

However:
- the 59-screen images are specification wireframes, not 59 finished native screens;
- Home/Discover browser previews are not physical-device screenshots;
- the original Owner reference images `22937.webp` (Home) and `22938.webp` (Discover) have now been located in the Library and visually inspected. Their SHA-256 digests match the canonical manifest (`6d6449f856b1e99d5d871c687da73cac95e01c01b956a6a275f1549d1633de2f` and `dea9b8d43aeef4c1d2cb48495057b476aaf0d61f7fe46b766e07bd42ccbbcfef` respectively); the unchanged binary files are still not committed at their documented repository paths, so repository asset custody remains open;
- physical OPPO A5 CPH2727 install/fit/runtime and TalkBack/screen-reader, dynamic text, keyboard/focus, gesture and real-network acceptance have not been performed in this audit.

**P2-002 remains PARTIAL.** CI build and simulator evidence on prior candidates is not physical-device acceptance. A new Owner-first UI correction is now in PR #76 (draft): source HEAD `9323cf7ecdfedf6a78102715474b7038d204840b`. It adds the compact disabled Home search affordance specified by DEC-050, preserves Discover's full search field, removes stale Home assertions for duplicated Marketplace modules, and fixes the browser smoke test's multiple-tablist selector. The exact PR merge-ref run is [#960](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49874831340), merge SHA `692e4c96f40dec565e9a1a6a89e609b42e8642cb`. On that run: mobile shell/backend foundation passed (117 mobile tests passed, 1 skipped; 25 backend suites / 174 tests passed); synthetic PostgreSQL backup/restore passed; all 59 wireframes rendered; Home/Discover browser runtime previews rendered at 390×844 with section/navigation/overflow assertions passing. The Home/Discover preview artifact is `17035748227`; the 59-wireframe artifact is `17034119411`. At the time of this report update, the standalone Android APK compile had failed because the Android SDK Manager could not read a downloaded NDK 27.1.12297006 ZIP; the Android emulator and iOS simulator jobs were still running, and the dependency/SBOM job was skipped by the UI-only path classifier. These native jobs are not counted as passes. The run's final exact outcome must be refreshed before acceptance. PR #76 is a separate draft review line based on the older `appjet` baseline `1aa89b0`; it is not integrated to the current `appjet` SHA `8d15de2`. Physical OPPO A5 and human reference acceptance remain open.

## 6. Current PR and CI reconciliation

All PRs below were observed open, draft and unmerged. A successful workflow on an earlier branch or synthetic PR merge ref is not proof that the PR can safely integrate with the current `appjet` head.

| PR | Source head | Base at last inspection | Divergence vs current `appjet` `8d15de2` | Latest recorded workflow evidence |
|---|---|---|---|---|
| #70 CI concurrency/wave control | `1b1cbef9100aa0f41e61169a353cc87ee8abb9e7` | `appjet` at `b8388fc` | 31 ahead / 226 behind; diverged | Run `49153122231`: 11 jobs success |
| #73 consolidated P2 ledger | `e6099c4b043111acd46a086e1abdee5d875274d2` | `appjet` at `1aa89b0` | 12 ahead / 23 behind; diverged | Run `49655971991`: 14 jobs success |
| #74 fast feedback/native gating | `c3e4b48bfc317de7d308c2d6a0d5cae8fee97bc2` | `appjet` at `1aa89b0` | 5 ahead / 23 behind; diverged | Run `49680083519`: 12 jobs success |
| #75 integrated P2 candidate | `7a4b591c60507ca486f6761c46aa62e4730f2197` | `appjet` at `1aa89b0` | 61 ahead / 23 behind; diverged | Run `49801837854`: 14 jobs success on PR merge ref |
| #78 branch-workflow remediation | `9f567b502b610d7c8b300ef176357a664abd8eff` | `appjet` at `cfcaa37` | 2 ahead / 2 behind; diverged | Run `49818768458`: 3 applicable jobs success; 9 jobs skipped for docs-only change |

These PRs do **not** form one linear stack. Do not merge them in their current state without a deliberate base/patch reconciliation. #75 is the broad integrated candidate with the strongest current CI evidence, but it is substantially behind and diverged from current `appjet`; it requires a reviewed restack/integration decision and a fresh exact-candidate validation.

### Latest AppJet activity

Current `appjet` head at this report's base is `8d15de24d2b12f5ed137e6e0b11fdaa151ffa8ee`.

- Commit `8c875d757362e5c2aa54d4797d2148d98e5a67b9` updated backend alerting/AlertNotifier startup behavior. Push workflow `49829269125` passed the backend/mobile foundation and synthetic PostgreSQL backup/restore checks, mobile-to-API round trip, secret scan and summary. Native builds, visual previews and SBOM jobs were skipped by the backend-only path rule; these skipped jobs are not counted as passes.
- Follow-up commit `8d15de24d2b12f5ed137e6e0b11fdaa151ffa8ee` updated nine P2 documentation/evidence files. Push workflow `49829818300` passed change detection, Gitleaks and governance/traceability checks; app/native/supply-chain jobs were skipped under the docs-only path rule. This report is based on that latest appjet SHA and does not edit those files.

The recent changes show active AppJet work, but no separate AppJet-owned P2 implementation PR was visible in the current open-PR list at inspection time. Recent direct saves to `appjet` are preserved; no history rewrite or rollback is proposed. The collaboration rules require the next AppJet changes to be made on its dedicated development branch and submitted as a draft PR, not saved directly to `appjet`.

### Cancelled versus skipped jobs

A cancelled run/job is not a pass. A skipped job is not a pass either; it is acceptable only where the path classifier makes that check inapplicable and the required summary confirms there are no failed, cancelled or unexpectedly skipped jobs. The current workflow uses job-level concurrency to limit supersession to equivalent jobs rather than cancelling unrelated work.

## 7. P2-003 through P2-008 — handoff boundary

AppJet owns implementation and its specialist acceptance records. The current P2 plan and its 2026-12-16 evidence update keep the following capabilities PARTIAL or gated:

- P2-003: backend integration, migrations, worker/outbox recovery and realistic operational baselines still need integrated acceptance.
- P2-004: session/authorization foundations have tests; external verification/recovery, MFA/passkeys, privileged step-up and physical secure-storage checks remain unverified or gated.
- P2-005: media lifecycle is fail-closed; selected provider, real scanner and isolated object-byte E2E are not active.
- P2-006: telemetry/runbooks and synthetic restore checks exist; live isolated restore, durable alerting, measured SLO and incident drill remain open.
- P2-007: in-app notifications/preferences exist; FCM/APNs ownership, device registration, push delivery and some deep-link/quiet-hour lifecycle checks remain gated.
- P2-008: secure defaults and rate-limit foundations exist; verified edge/proxy trust, full privacy retention/export/deletion and privileged-action evidence remain open.

Do not patch AppJet-owned implementation modules from this workstream. The final integrated candidate must reconcile each item with the actual latest task evidence and run one frozen complete regression suite.

## 8. Safe disposition: finish now versus external gate

**Safe and already performed here:** read-only service/project inventory; archived Neon-branch discovery; repository ruleset/branch/CODEOWNERS check; CI and supply-chain audit; exact PR ancestry comparison; mobile route/shell test review; evidence record preparation.

**Cannot be truthfully completed by this connected workstream:** selecting account/provider ownership, reading secret mappings, provisioning/activating isolated services, approving third-party licence obligations, enabling owner-controlled repository enforcement, running an isolated live restore/incident drill without an approved target, or physically testing the owner's OPPO A5 and accessibility settings.

**Superseding Owner timing instruction — 2026-12-16:** the Owner has explicitly directed the workstreams not to connect, provision, deploy or activate backend/provider services prematurely. The reason is to avoid consuming connection windows, credentials or service lifetimes before FYNX reaches the feature that needs them. Keep existing Railway/Neon staging resources dormant; do not unarchive old branches, attach source, set variables, migrate, deploy, rotate credentials, activate Resend sending, FCM/APNs, media scanning or payments. Do not alter existing Cloudflare settings or email receiving. The Owner confirms Cloudflare and email receiving are already set up; record this as Owner-confirmed, not independently verified by this connector.

This is a timing and sequencing instruction, not authorization to remove existing code or weaken safety. Preserve backend modules, contracts, migration definitions and tests. Continue synthetic/local CI validation; keep storage, push, email sending, payment and other external-dependent capabilities fail-closed until their consuming feature is ready and the corresponding provider/account/legal/privacy gates pass. Separate hosted activation/production-like drills from code-level P2 verification. The missing staging/database activation and provider configuration are deferred until a feature requires them, rather than reasons to connect now.

The Owner's physical OPPO A5 CPH2727 acceptance, screen-reader/dynamic text/keyboard/gesture review, human visual-reference approval, exact-current-integration validation, repository governance and required security/privacy/data-integrity controls are not waived by this instruction. The original Library assets 22937.webp and 22938.webp were located and their SHA-256 digests verified against the canonical layout contract; do not redraw, crop, convert or recompress them. They still need unchanged repository asset custody at the paths recorded in that contract before automated reference-based visual comparison can be added. The older compiled reference PDF is not a substitute.

P2 therefore remains **PARTIAL / HOLD** on the current evidence. The Project Lead must reconcile the phase-exit checklist and formal deferrals in the canonical decision/closeout records before declaring P2 GO. P3 is not active and no P3 implementation has started.

## 9. Required next integration actions

1. AppJet: continue owned implementation on its dedicated development branch; submit one draft PR with the updated exact source SHA and task-level evidence. Do not write additional changes directly to `appjet`.
2. Project Lead: reconcile the divergent PR branches and select a single integration lineage; preserve historical commits and do not force-push or merge stale PRs blindly.
3. Project Lead: preserve the Owner-created FYNX 2.0 staging resources in their current empty/dormant state. When a feature is ready to use hosted services, document the exact service/database mapping, expected usage/cost and required environment contract before any connection or deployment.
4. Freeze one integrated candidate SHA and run the entire required suite. Distinguish pass, skipped, cancelled, blocked and pending outcomes.
5. Update the master spec, feature register, decision log, P2 task evidence and carry-forward register, then record Project Lead GO/HOLD/NO-GO. P3 stays inactive until the P2 exit checklist is satisfied and the Project Owner approves.

## 10. Evidence links

- PR #70: https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/70
- PR #73: https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/73
- PR #74: https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/74
- PR #75: https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/75
- PR #78: https://github.com/greyhoundshop073-coder/FYNX-2.0/pull/78
- PR #75 integrated workflow: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49801837854
- AppJet backend verification: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49829269125
- AppJet documentation/governance verification: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49829818300
- PR #78 branch-workflow verification: https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/49818768458

**Final state:** this report is a reviewable owner-side evidence contribution only. It does not declare P2 complete, does not merge a PR, does not activate infrastructure or providers, and does not authorize P3.


## 11. Owner-directed sequencing update — 2026-12-16

The Owner has clarified the immediate delivery priority: finish the visible FYNX app foundation and its screen presentation before spending effort on dormant backend connections. The previous task instruction to implement/activate email-sending, push-provider and other hosted integrations is superseded by this direction.

### Current execution boundary

- Continue the actual mobile app shell, screen layout, route/navigation, interaction states, accessibility and preview/screenshot work.
- Do not provision, attach, connect, deploy, restore or alter Railway/Neon resources for this UI-first batch. Keep the already-created FYNX 2.0 staging project/services dormant.
- Do not activate Resend email sending, FCM/APNs push, media transfer/scanning, payment or other external provider integrations now.
- Preserve existing backend code, schema, API contracts, tests and fail-closed provider adapters. Do not delete or revert them.
- Cloudflare and email receiving are Owner-confirmed existing setup. Do not recreate or modify either; this report does not independently inspect Cloudflare/email account settings or secrets.
- No credentials, connection strings, account tokens, service values or customer data are to be read or copied into GitHub.

### How this changes P2 work-package sequencing

| Work package | Continue now | Intentionally dormant until a consuming feature is ready |
|---|---|---|
| P2-000 environment | Repository/environment inventory; document existing owner-managed Cloudflare/email setup and safe ownership boundaries | Hosted FYNX 2.0 service/database attachment, environment variables, deployment and hosted database mapping |
| P2-001 repository/CI | Exact-head CI, secret/dependency/security checks, branch/PR hygiene and proprietary licence controls | No new infrastructure connection; repository admin/licence decisions remain owner/admin gates, not waived |
| P2-002 app shell | Home, Discover, Create, Messages, Me, Marketplace/Seller Centre presentation, navigation, responsive states, browser/native preview and accessibility evidence | No backend activation merely to populate screens; use honest empty/gated states or clearly labelled local preview fixtures |
| P2-003 backend/data | Preserve typed contracts, migrations, API/worker code, deterministic integration tests and synthetic PostgreSQL migration/backup/restore tests in CI | Hosted migration/restore/rollback and staging smoke tests until a feature requires a live isolated target |
| P2-004 identity | Preserve session/auth/security code, ownership tests and mobile identity UX | Email sending/verification and recovery provider activation; do not confuse email receiving with outbound delivery |
| P2-005 media | Preserve authorization, upload-intent/checksum contracts, lifecycle tests and fail-closed behavior | Object transfer, scanner/processor and provider activation until Create/media feature acceptance |
| P2-006 operations | Preserve privacy-safe telemetry, metrics guards, runbooks and synthetic recovery tests | Hosted alert destination, paid monitoring, live backup/restore and incident drill until an approved environment is needed |
| P2-007 notifications | Preserve in-app records/preferences, idempotency, ownership and deep-link authorization tests | FCM/APNs credentials, device token registration and real push dispatch until native push is actually required |
| P2-008 API security | Continue authentication/authorization, rate-limit, validation, privacy and secure-default regression tests | Environment-specific TLS/proxy/edge validation until the actual hosting boundary is activated |

This sequencing does **not** waive any critical/high security, privacy, authentication/authorization, data-integrity or legal requirement. It only prevents early activation of services whose consuming product flow is not ready. Every deferred capability must remain visibly disabled or fail-closed, with a named future dependency and a release gate.

### Current branch evidence and limitations

PR #76 contains the first UI correction from this independent workstream. It remains draft and unmerged. Its exact source SHA and run are recorded in §5. The current run evidence proves the Home/Discover browser previews and targeted tests described there; it does not prove that all screens are finished or that Android/iOS native acceptance passed. The P2 app-shell evidence document still needs a fresh grouped update after the native run and the broader five-destination screenshot checks.

### Closeout and P3

The UI-first order is now: (1) finish and verify the visible app foundation; (2) reconcile the P2 code/security/CI and provider-deferral register; (3) obtain physical-device and human visual acceptance; (4) freeze one integrated current `appjet` SHA and run the full required validation; (5) record Project Lead GO/HOLD with every P2 item and accepted deferral explicit. This report does not itself amend the canonical decision log or declare provider gates accepted; the Owner's instruction must be carried into the consolidated decision/closeout record.

**P2 status: PARTIAL / HOLD. P3: NOT ACTIVE.**

## 12. Owner reference asset revalidation — 2026-12-16

The original standalone WebP uploads 22937.webp (Home) and 22938.webp (Discover) were located in the Library and inspected directly. The files are unchanged against the canonical contract's recorded SHA-256 values:
- Home 22937.webp: `6d6449f856b1e99d5d871c687da73cac95e01c01b956a6a275f1549d1633de2f`.
- Discover 22938.webp: `dea9b8d43aeef4c1d2cb48495057b476aaf0d61f7fe46b766e07bd42ccbbcfef`.

The older report's statement that the original references were unavailable was incorrect and is superseded. The sources are available in Library; their binary copies have not yet been committed unchanged into the repository target paths. Until repository custody is established, automated visual diff/pixel comparison remains open. DEC-050's later Home/Discover responsibility split governs where the old Home image repeats broad commerce sections. Keep the originals untouched as visual-reference evidence.

## Owner clarification — storage resources (2026-12-17)

The Owner subsequently clarified that the three storage items reviewed in the earlier setup conversation were created for the older FYNX app, not FYNX 2.0. They must not be counted as FYNX 2.0 buckets, provider readiness, or an accepted storage configuration. The earlier inventory's references to existing R2/Neon Object Storage variable-name families and storage settings are observations about existing/legacy resources only; they do not establish a new-app storage target. FYNX 2.0 storage-provider ownership, bucket mapping, access policy, credentials and end-to-end object-byte/scanning workflow remain unverified and gated. Do not connect, repurpose or activate those old-app resources for FYNX 2.0 without explicit Owner approval.

## 2026-12-17 grouped closeout reconciliation

PR #81 is the single current closeout candidate. Its pre-closeout source head `7ae0238e0f212ba14e273abe96578b7624ec267c` passed exact-head merge-test workflow [50042610743](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50042610743), attempt 2, with 14/14 jobs successful. The new grouped commit must pass a fresh full workflow before it can be considered validated.

PR #78's two governance documents are carried into the current candidate; its two-commit branch is not merged. PR #75 remains divergent and is not merged wholesale. The unique `.github/PULL_REQUEST_TEMPLATE.md` is carried forward separately.

Original Home/Discover binaries `22937.webp` and `22938.webp` were not available as standalone files in the active runtime or Library. The available reference-compilation PDF embeds page images at 756×1344, which do not match the previously verified original 864×1536 files or their recorded SHA-256 values. No substitutes are represented as originals. Repository custody of the exact original binaries and checksum manifest remains OPEN until those files are recovered.

The three storage items reviewed in the earlier setup conversation belong to the old FYNX app and are not FYNX 2.0 storage resources. They are not counted as provider readiness and must not be repurposed without explicit Owner approval.
