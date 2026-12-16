# FYNX 2.0 — P2 Owner-Side Verification and Integration Reconciliation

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
| P2-000 — environment readiness | **BLOCKED / PARTIAL** | Refreshed Railway project/service and Neon branch metadata | No verified FYNX 2.0 Railway target, active isolated Neon DB, safe DATABASE_URL map, Cloudflare/R2 ownership or Firebase/FCM verification |
| P2-001 — repository/CI/supply chain | **PARTIAL** | Verified CODEOWNERS, ruleset state, CI controls, supply-chain checks, PR ancestry and exact run summaries | Required rules are not enforced; 15 licence review entries need Owner/legal disposition; server-side security alert settings not verified; stale PR bases need reconciliation |
| P2-002 — mobile shell/navigation | **PARTIAL** | Inspected Expo route tree, navigation model and shell/layout regression tests; confirmed native CI artifacts | Physical OPPO A5, accessibility/manual acceptance, original Home/Discover reference assets and human visual comparison remain outstanding |
| P2-003 through P2-008 | **PARTIAL** | Reconciled latest AppJet commit and current evidence boundary | Integrated lineage, live provider checks, recovery/operations and owner/provider gates remain open |
| P2 integrated candidate | **HOLD** | Identified draft PR dependency divergence and latest candidate/test runs | No single reviewed, non-conflicting integrated candidate SHA is yet demonstrated |

**Overall P2: PARTIAL / HOLD. P3 is not authorized.**

## 3. P2-000 — current infrastructure inventory

### Railway workspace

| Project | Environment/service | Source | Observation |
|---|---|---|---|
| `FYNX-Production` — `487fd5aa-cb16-4a87-a37d-0e36ee8e35a0` | `production` / `fynx-backend-production` | `greyhoundshop073-coder/FYNX`, root `/backend` | Legacy FYNX service; no staged changes observed |
| `FYNX-Isolated-Testing` — `807bb8e2-00f4-4f2c-98cb-e393993f510a` | `testing` / `fynx-backend-testing` | `greyhoundshop073-coder/FYNX`, root `/backend` | Legacy FYNX service; 7 staged changes remain; not accepted or deployed |
| Duplicate `FYNX-Isolated-Testing` — `2a5931d4-e0a8-4c61-965e-39b45da3c184` | `testing` / no service | — | Empty duplicate project; not treated as a selected FYNX 2.0 target |

Both existing Railway services still point to the old repository. No FYNX 2.0 service was identified. The existence of an environment named "testing" or a second empty project does not prove isolation or suitability for FYNX 2.0.

Variable *names* were inspected only. Both existing services expose a `DATABASE_URL` name, but its value was not read; therefore no Railway-to-Neon project/branch mapping is established. The production service has both R2 and Neon Object Storage variable-name families; the testing service has Neon Object Storage names and staged storage changes. Selector values and Cloudflare account ownership/billing cannot be verified from the connected account. Firebase project, FCM and APNs ownership/credential scope also remain unverified.

### Neon workspace

Two existing projects were identified:

- `patient-lab-43403708` — PostgreSQL 18, AWS `us-east-2`, history retention 21,600 seconds (six hours).
- `spring-mode-34864088` — `fynx-dev-backend-reset-20261122`, PostgreSQL 17, same region.

All six branches in `patient-lab-43403708` were archived on 2026-12-15: `production`, `fynx-testing`, `live-recovery-20261101`, `fynx-dev-backend-20261122`, `backup-live-recovery-20261114-pre-backend-repair` and `fynx-cloudflare-worker-test-20261109`. The `fynx-dev` branch in `spring-mode-34864088` was also archived on 2026-12-06. No active/ready FYNX 2.0 test branch exists in these inspected projects.

Do not unarchive, reset, restore, truncate, migrate or repurpose archived production-derived branches for a new test. A safe FYNX 2.0 database target requires an explicitly approved isolated branch/project and a secret-safe mapping from the intended Railway environment.

**P2-000 exit remains BLOCKED** until the Project Owner selects/approves the FYNX 2.0 test/deployment target, confirms database mapping without disclosing secrets, verifies the single object-storage provider and Firebase configuration, and identifies a safe recovery target. This audit did not provision or change anything.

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
- the original owner reference JPEGs `22937.jpg` and `22938.jpg` are not in repository custody, so exact image comparison is blocked;
- physical OPPO A5 CPH2727 install/fit/runtime and TalkBack/screen-reader, dynamic text, keyboard/focus, gesture and real-network acceptance have not been performed in this audit.

**P2-002 remains PARTIAL.** CI build and simulator evidence pass on the stated candidate; physical-device and reference-based acceptance do not.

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

**Do not move these into a later feature phase as if they are irrelevant.** P2 must retain the infrastructure, security, recovery and core-shell acceptance gates needed for a safe foundation. Provider-dependent features can remain disabled after a documented BLOCKED disposition and owner acceptance, but the lack of any approved FYNX 2.0 test database/hosting target and the absent physical/accessibility validation still prevent a clean P2 GO under the current acceptance plan.

## 9. Required next integration actions

1. AppJet: continue owned implementation on its dedicated development branch; submit one draft PR with the updated exact source SHA and task-level evidence. Do not write additional changes directly to `appjet`.
2. Project Lead: reconcile the divergent PR branches and select a single integration lineage; preserve historical commits and do not force-push or merge stale PRs blindly.
3. Project Owner/admin/legal: complete the environment, account security, licence and device acceptance gates identified above.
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
