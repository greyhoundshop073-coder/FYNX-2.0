# TASK-03 Profile API — isolated POC implementation record

**Task:** POC-TASK03-PROFILE-API-02  
**Status:** IMPLEMENTED ON TASK BRANCH / TESTS NOT RUN  
**Authorization:** User-authorized reassignment recorded in the shared coordination ledger  
**Starting POC commit:** e41ed333c8dc199df400d17eb7429180697cc553  
**Task branch:** poc/task03-profile-api  
**Scope:** DEC-025 synthetic Phase 0 backend only

## Startup declaration

```text
FYNX STARTUP CHECK — COMPLETED
Workstream / role: TASK-03 backend executor, reassigned directly by the user
Assigned task: POC-TASK03-PROFILE-API-02
Repository: greyhoundshop073-coder/FYNX-2.0
Starting POC branch / HEAD: poc/phase0-technical-validation @ e41ed333c8dc199df400d17eb7429180697cc553
Implementation branch: poc/task03-profile-api
Governing documents read from the current POC repository branch: FYNX_READ_FIRST.md; AGENTS.md; FYNX_MULTI_CHAT_COLLABORATION_RULES.md; FYNX_ENGINEERING_AND_DELIVERY_RULES.md; FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md; FYNX_COMPLIANCE_AND_PLATFORM_RULES.md; FYNX_SECURITY_PRIVACY_AI_RULES.md; FYNX_2.0_MASTER_SPECIFICATION.md; FYNX_DECISION_LOG.md; FYNX_ROADMAP.md; FYNX_UI_NAVIGATION_INTERACTION_RULES.md; FYNX_FEATURE_REGISTER.md; FYNX_ARCHITECTURE_DECISIONS.md; FYNX_PHASE0_POC_AUTHORIZATION.md; FYNX_OLD_REPOSITORY_AUDIT.md; FYNX_OLD_RULES_ADOPTION_REGISTER.md; FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md; FYNX_MULTI_CHAT_WORK_COORDINATION.md (coordination branch).
Applicable decisions: DEC-023, DEC-024, DEC-025, DEC-026, DEC-027 and DEC-028.
Owner and files: this chat; profile controller/service, AppModule registration, TASK-03 integration test, POC workflow test step and task-specific evidence note.
Dependencies: SessionService transaction-scoped authentication; PostgresPoolService; approved Product/UX TASK-03 contract.
Acceptance: approved TASK-03 bio-only own-profile journey and security/regression criteria recorded above.
Conflicts/blockers: no overlapping TASK-03 implementation claim remains active; GitHub Actions runner admission remains an external verification blocker.
Confirmation: current FYNX rules and DEC-025 isolation boundary are followed.
```

## Approved user journey

This implementation follows the approved TASK-03 script without changing its wording:

1. USER-A opens their own profile.
2. USER-A edits a harmless synthetic bio field and saves.
3. USER-A navigates away and returns; the profile must reflect persisted server data.
4. USER-A repeats with invalid input and a simulated server failure.

The user-facing script remains owned by Product/UX. This document records only the backend contract and technical evidence.

## API contract

### GET /poc/profile/me

- Requires a valid synthetic bearer session.
- Resolves the profile owner exclusively from the authenticated session subject.
- Returns only that subject's profile.

Example response:

```json
{
  "userId": "user-a",
  "bio": "Synthetic USER-A profile",
  "updatedAt": "2026-12-07T16:40:00.000Z",
  "synthetic": true
}
```

### PATCH /poc/profile/me

- Requires a valid synthetic bearer session.
- Accepts exactly one field: `bio`.
- Rejects client-supplied `userId`, `ownerId` and all other extra fields.
- Trims surrounding whitespace.
- Accepts plain text up to 500 Unicode code points; empty bio is allowed.
- Rejects non-text, missing, NUL-containing and oversized values with a field-specific `fieldErrors.bio`.
- Uses a parameterized SQL update scoped to the session-derived subject ID.
- Commits the transaction before performing a fresh database read-back.
- Returns the read-back row, not the submitted body or an uncommitted update result.

Example validation response:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Profile input is invalid",
  "fieldErrors": {
    "bio": "Bio must be text."
  }
}
```

A database write/read-back failure returns a safe 503 response and does not claim a successful save. Internal SQL or stack details are not returned.

## Persistence and authorization

- Table: `fynx_poc_profiles`, keyed by `user_id`.
- The profile row is selected/updated only using `SessionService.authenticateInTransaction(...).subjectId`.
- The session row is locked by the existing transaction-scoped session authorization path, preserving the existing revocation ordering.
- Profile updates serialize through PostgreSQL row locking; concurrent edits use database-serialized last-committer-wins behavior.
- The schema can be isolated per integration test with `POC_PROFILE_SCHEMA`; the default POC schema is `public`.
- Synthetic USER-A/USER-B/USER-C fixture rows are seeded only when absent.
- This POC uses the existing startup-DDL pattern. It is not a production migration strategy.

## Security and failure handling

- No endpoint accepts a profile owner identifier.
- SQL parameters are bound separately; SQL-like text is stored as data.
- HTML-like bio text is stored as text and must be rendered as text by any client; this API does not interpret or execute markup.
- Missing, expired and revoked sessions are rejected by the existing transactional session service.
- Unknown request properties are rejected instead of being silently trusted or ignored.
- Database exceptions are mapped to a generic retryable service error; database details are not exposed.

## Old FYNX experience review (DEC-024)

Reference snapshot inspected: old repository commit `ccfb41b726f2ebc722ee94f92379065c465a8073`.

- **ADAPT:** the old profile flow fetched remote profile data and waited for the remote update result before saving local profile preferences and leaving edit mode. FYNX 2.0 keeps server acknowledgement and authoritative remote state as the source of truth.
- **REJECT as authority:** old profile UI initialized from local preferences and could fall back to cached values when remote bio/display fields were blank. Local cache must not override the server's authoritative profile in this new POC.
- **DEFER:** old display name, username, country, photo/media, follower/following counts, reporting and social-graph behavior are outside the approved TASK-03 bio-only slice. No old source code or provider integration was copied.
- Old visual styling is not adopted; FYNX 2.0 follows its current design-system and navigation rules.

## Regression coverage added

`experiments/poc/backend/test/profile.api.integration.spec.ts` adds tests for:

1. Authenticated read, update, and fresh-GET persistence.
2. Session-derived ownership and rejection of client-supplied owner IDs.
3. Missing, malformed, non-text and oversized bio validation.
4. SQL-like and HTML-like text handling without query injection or cross-user data changes.
5. Missing, expired and revoked session rejection.
6. Concurrent updates and committed-state read-back.
7. Unicode code-point boundary and NUL-character validation.
8. Simulated PostgreSQL write failure, safe 503 response and unchanged persisted value.

The POC workflow now includes an explicit step for this test file; the existing workflow does not automatically execute every Jest integration suite.

## Verification status and limitations

- Source files and tests are committed to the task branch; no runtime test command has been executed in this environment.
- TypeScript typecheck: **NOT RUN**.
- TASK-03 PostgreSQL/Jest integration suite: **NOT RUN**.
- Exact-head GitHub Actions: **NOT RUN** for this task branch.
- The repository's latest POC Actions runs have failed before application steps/runner allocation. This infrastructure blocker does not establish either a pass or a source failure.
- The UI save-pending indicator, draft retention after a failed request, navigation-away/return journey and actual client rendering are not implemented or verified by this backend slice. They remain Product/UX/mobile integration acceptance work.
- The 500-code-point bio limit is a technical POC boundary, not an approved final product policy; Project Lead/Product review is required before treating it as a production rule.
- No production database, customer data, credentials, paid cloud service, live provider or financial operation is used.

**Current result:** backend implementation and regression suite added; execution evidence remains YELLOW / UNVERIFIED. No merge or deployment is authorized.

## Update 2026-12-08 — integration onto the backend hardening head and verification

This section supersedes the verification bullets above for the integrated state. The original
pre-integration status is preserved above as history.

### Integration performed

- Target branch: `poc/task05-backend-security-reliability` at `3740598ea077`.
- Source branch: `poc/task03-profile-api` at `3bef8cabb284` (PR #9).
- Merge commit: `932341ff30932a8b2f89958c9101a652e4b1d8cb` — a true merge commit, not a squash.
- All 12 TASK-03 commits are preserved as ancestors of the merged head; `git merge-base --is-ancestor` returns true, so no TASK-03 history was discarded.
- Single conflict: `experiments/poc/backend/src/app.module.ts`, in the `providers` array. Resolved by keeping both sides — `ProfileService` from TASK-03 plus `RateLimiter`, `APP_GUARD: RateLimitGuard`, `APP_INTERCEPTOR: RequestIdInterceptor` and `APP_FILTER: ApiExceptionFilter` from the backend hardening line. No provider or guard was dropped.

### Verification executed on the merged commit

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS (`tsc --noEmit` clean) |
| Unit suites | `npm run test:unit` | PASS — 11 suites, 88/88 tests |
| Security suites | `npm run test:security` | PASS — 5 suites, 44/44 tests |

### Why a green CI run still did not prove TASK-03

The step added by PR #9 lives in `.github/workflows/fynx-poc-validation.yml`, which triggers on
`poc/phase0-technical-validation` only. It therefore never ran on this branch. The workflow that does
run here, `.github/workflows/fynx-p0-005-backend-validation.yml`, had no profile step at all, so the
green run #68 (`932341f`) executed 11 PostgreSQL steps and none of them was TASK-03.

### Reconciliation of the error contract

First real execution (run #69) failed for a genuine reason: this suite asserted the pre-merge flat
shape `{ code: 'VALIDATION_ERROR', fieldErrors }` and `{ code: 'PROFILE_SERVICE_UNAVAILABLE' }`, while
the hardening branch intentionally returns `{ error: { code, message, requestId } }`.

Resolution, with no requirement dropped:

- The hardened envelope remains the single API error contract.
- `fieldErrorsFromException` in `src/http/api-errors.ts` now carries bounded field-level detail inside
  that envelope (`^[A-Za-z][A-Za-z0-9_]{0,39}$` field names, values capped at 200 characters), so a
  client can still point at the offending input without receiving internals.
- The example validation response shown earlier in this document is superseded: the field detail is now
  `error.fieldErrors.bio`, and the code is the generic `bad_request`. A service failure returns
  `error.code = "service_unavailable"` with a `requestId`.
- The spec asserts the real envelope and keeps every status code and field-specific expectation.

### Verification now complete

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS |
| Unit suites | `npm run test:unit` | PASS — 88/88 |
| Security suites | `npm run test:security` | PASS — 44/44 |
| TASK-03 PostgreSQL suite (local, PG 17) | `jest test/profile.api.integration.spec.ts` | PASS — 8/8 |
| TASK-03 PostgreSQL suite (CI) | run #71 @ `9440a0c`, step 15 | PASS |

Commits: workflow wiring `f23ae5e`, envelope reconciliation `78156e9`, spec alignment `9440a0c`.

### Verification still outstanding

The client-side TASK-03 journey (save-pending indicator, draft retention after a failed request,
navigation-away/return) remains unimplemented in both mobile clients; this backend slice does not
prove it.

**Revised result:** TASK-03 backend is SERVER VERIFIED on the merged hardening head, both locally on
PostgreSQL 17 and on the branch's GitHub Actions workflow (run #71, step 15). The mobile journey
remains unverified. No merge to `main` or deployment is authorized.
