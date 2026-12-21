# FYNX P3 — UGC Safety Gate Configuration

**Status:** Fail-closed by default. Public user-generated content (UGC) is not enabled by this document.

## Purpose

P3 includes public profiles, posts, comments, Stories and communities. Those surfaces must not accept new user-generated content until FYNX has approved policy text, a staffed moderation response path and verified abuse controls. A report endpoint or a passing unit test is not proof that an operational moderation service exists.

The backend content service requires every configuration item below before it will return `enabled: true` from `GET /api/v1/content/policy` or accept UGC writes. Unset variables are treated as false/empty. Do not put real contact details, policy copy, credentials or private runbook URLs in source control.

## Required environment configuration

| Variable | Required value before enabling |
|---|---|
| `FYNX_UGC_ENABLED` | `true` only after Project Owner approval of public UGC activation |
| `FYNX_UGC_MODERATION_ENABLED` | `true` only when moderation operations are staffed and running |
| `FYNX_UGC_REPORTING_VERIFIED` | `true` only after all enabled surfaces, including accounts/profiles, have tested report paths |
| `FYNX_UGC_BLOCKING_VERIFIED` | `true` only after server-side block enforcement is tested across every relevant surface |
| `FYNX_UGC_FILTERING_VERIFIED` | `true` only after the approved pre-publication filtering/moderation gate is verified |
| `FYNX_UGC_RATE_LIMITS_VERIFIED` | `true` only after abuse/rate-limit controls are tested for posting, comments, follows, mentions, reports and invitations |
| `FYNX_UGC_IP_CSAM_PROCESS_VERIFIED` | `true` only after the IP, non-consensual imagery and child-safety escalation process is approved and operational |
| `FYNX_UGC_POLICY_VERSION` | Non-empty, owner-approved version identifier; changing it requires fresh user acceptance |
| `FYNX_UGC_TERMS_URL` | Public HTTPS URL for the approved Terms of Use |
| `FYNX_UGC_COMMUNITY_STANDARDS_URL` | Public HTTPS URL for the approved Community Standards |
| `FYNX_UGC_SUPPORT_CONTACT` | Published support contact that is monitored |
| `FYNX_UGC_MODERATION_RESPONSE_OWNER` | Named, accountable moderation response owner with an actual coverage/backup arrangement |
| `FYNX_UGC_ESCALATION_URL` | HTTPS link to the controlled operational escalation runbook |

**Current safe configuration:** leave every boolean unset or `false`, and leave policy/contact values unset until the Project Owner approves them. The code's default is disabled. This repository contains no approved legal policy text or staffed support details.

## Versioned acceptance contract

Authenticated clients use:

- `GET /api/v1/content/policy` — returns whether publishing is enabled, the current policy version, policy links, support contact and the signed-in user's acceptance state.
- `POST /api/v1/content/policy/accept` — accepts only the currently configured version and requires both `termsAccepted: true` and `communityStandardsAccepted: true`.

Acceptance is stored in `content_policy_acceptances` by `(user_id, policy_version)`. A policy-version change requires fresh acceptance. The server independently checks the current configuration and acceptance before profile updates, post/story/group creation, content edits, comments, Story replies, drafts and draft publishing. A client-side checkbox is not trusted as authorization.

## Remaining work before public UGC can be enabled

1. Project Owner approves and publishes the final Terms of Use and Community Standards.
2. Project Owner confirms the support contact and named moderation response owner, including staffing/backup and response targets.
3. The operational runbook covers IP/copyright complaints, non-consensual intimate imagery, child-safety/CSAM escalation, evidence handling, escalation and lawful reporting.
4. Account/profile reporting is implemented and tested; current content report targets include posts, comments, Stories and groups, not every account/profile surface.
5. Server-side block enforcement, pre-publication filtering and rate limits/abuse detection are independently tested across all relevant routes.
6. Multi-account privacy, appeals, moderation audit, retention/deletion and accessibility checks pass on the exact candidate.
7. Project Lead records evidence and requests the separate Project Owner approval to enable public UGC.

Until then, the backend remains fail-closed. Do not set these variables to `true` merely to make a preview or test pass.


## Project Lead exact-head update — 2026-12-20

The exact integrated source head `a0877e1ed0074818a6e8ffcde0d6bdff81c4b1fa` passed [full PR validation #50533538983](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50533538983), with all 14 required jobs successful. The push validation [#50533534885](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50533534885) also passed backend typecheck/build, 31 suites / 261 tests, PostgreSQL backup/restore, secret-history scan and live health round trip.

The source now includes a Profiles-owned identity summary contract, audience-aware mention notifications, block-aware community invitation/join behavior, manager-gated invitation lookup and profile-report target support in the content reporting model. These source-level safeguards do not replace end-to-end multi-account verification or staffed operations.

The backend safety gate remains fail-closed. Owner authorization to proceed is acknowledged, but boolean environment flags must not be enabled until each operational requirement has been configured and independently evidenced. In particular, a policy URL/version, monitored support contact, named response owner, staffed coverage, approved IP/CSAM escalation, tested filters/rate limits, and trusted private-media provider/inspection credentials must exist before public UGC or uploads can be enabled.

Account/profile reporting support in the API/schema does not by itself prove that every profile screen exposes the report action or that reports are monitored and resolved. Verify the end-user path and operational response before UGC acceptance.
