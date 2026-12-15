# FYNX 2.0 — Phase 2 completion and integration report (AppJet, appjet branch)

- Repository: `greyhoundshop073-coder/FYNX-2.0`
- Delivery branch: `appjet`
- HEAD of the P2-002 evidence round: `298cf8e82b81f280d75440a0d1237fdd82546485`; CI follow-up fix: `7c4168d0b8e5fc450c95b3a004a15e55ad047d3b` (see §5)
- PR under review: #69 — `project-lead/p2-w0-w7-combined-delivery` at
  `617a7d1d65c61cdbf8cef8df7c2e5dfdbf07b328` → base `appjet` (open)

This report is the AppJet-side record of the P2 work delivered on `appjet`, the verified state of the
combined W0–W7 delivery branch, the checks that were actually executed, and the items that remain an
owner action.

## 1. What was delivered on `appjet` in this round

| Work item | Files | Commit |
| --- | --- | --- |
| P2-001 CI hardening — bounded Gradle repository retry wrapper for Maven HTTP 429/5xx | [`scripts/ci/gradle_retry_build.sh`](../../scripts/ci/gradle_retry_build.sh) | `55f4bce` |
| P2-001 regression tests for the retry wrapper (8 cases: 5 behaviour tests + 3 invalid-usage cases; stdlib-only `unittest`, no pytest dependency) | [`scripts/ci/test_gradle_retry_build.py`](../../scripts/ci/test_gradle_retry_build.py) | `a7aaf67`, `841751b`, `3374a64`, `7c4168d` |
| Workflow wiring: both Android `assembleRelease` steps use the wrapper; the governance job now runs the wrapper regression tests | [`.github/workflows/fynx-foundation.yml`](../../.github/workflows/fynx-foundation.yml) | `40deb1c`, `253c6fc` |
| P2-002 VIS-01 Home / VIS-02 Discover section composition: `Section` frame, single shared `SearchField`, Home sections (Search, Stories, gated AI Assistant, Shortcuts chip with the single `Open Marketplace` control, Featured Local Businesses, Feed "Your feed starts here", Handpicked Marketplace products), Discover sections (Search, Marketplace card with nested Seller Centre, Trending topics, gated Reels and Live, Creators, Nearby businesses, Curated collections, gated Ask AI) | `platform/apps/mobile/src/components/Section.tsx`, `SearchField.tsx`, `screens/HomeScreen.tsx`, `DiscoverScreen.tsx` | `3adcebc` |
| P2-002 layout regression tests (section order, one search control per screen, one `Open Marketplace` control per screen, no top-level Seller Centre action) | `platform/apps/mobile/test/home-discover-layout.test.tsx` | `3adcebc` |
| Regenerated shell evidence screenshots and capture report | [`docs/phase2/evidence/p2-002-shell/`](./evidence/p2-002-shell/capture-report.json) | `1022065d` |
| Screenshot gallery and P2-002 evidence update | [`evidence/p2-002-shell/GALLERY.md`](./evidence/p2-002-shell/GALLERY.md), [`P2-002_APP_SHELL_AND_DESIGN_SYSTEM_EVIDENCE.md`](./P2-002_APP_SHELL_AND_DESIGN_SYSTEM_EVIDENCE.md) | `298cf8e` |

No deployment, no merge to a protected branch, no paid infrastructure, no live payments and no Phase 3
code were started.

## 2. Integration ledger — status of the combined P2 delivery

The combined W0–W7 tree lives on the Project Lead's candidate branch
`project-lead/p2-w0-w7-combined-delivery` (PR #69 head `617a7d1d65c61cdbf8cef8df7c2e5dfdbf07b328`).
A branch comparison against `appjet` confirms that candidate branch holds the backend and evidence work
that is **not** on `appjet`:

- migrations `0003`–`0010` (outbox claim lease fencing, identity sessions, login/registration attempt
  limits, media assets and expected checksum, notification preferences and records),
- backend modules for identity, media, notifications and metrics, and the P2-004–P2-008 evidence
  documents (identity/session foundation, media lifecycle, observability, shared platform services,
  API security defaults), plus the combined integration record, completion wave plan and operations
  runbook.

`appjet` contains the earlier P2-003 modular backend foundation only (38 tracked backend files:
outbox, boundaries, database, health/system, migrations `0001`–`0002`) and the P2-002/P2-003 closeout
evidence.

| Item | State on `appjet` | Where the implementation lives | Owner action |
| --- | --- | --- | --- |
| P2-001 CI hardening | Delivered (`55f4bce` … `253c6fc`) | `appjet` | CI run on the new HEAD |
| P2-002 shell / design system | Section compositions delivered (`3adcebc`, `1022065d`, `298cf8e`) | `appjet` | Project Lead review of gallery |
| P2-003 backend modular foundation | Present (38 backend files, closeout evidence) | `appjet` | — |
| P2-004 identity/session foundation, P2-005 media lifecycle, P2-006 observability, P2-007 shared platform services, P2-008 API security defaults (W1–W7) | Not on `appjet` | PR #69 candidate branch `617a7d1` | Project Lead to merge candidate → `appjet`; AppJet sync targets only `appjet` |
| Combined integration record (`FYNX_P2_W0_W7_COMBINED_INTEGRATION_RECORD.md`) | Not on `appjet` | PR #69 candidate branch | Update ledger rows there with the `appjet` commits above when integrating |

The AppJet GitHub sync only writes to the selected `appjet` branch, so the ledger file itself could
not be edited on the candidate branch from here. This section is the ledger update for the `appjet`
side; the candidate-branch ledger should carry these rows forward on integration.

## 3. Verification executed in this round

| Check | Command | Result |
| --- | --- | --- |
| Retry-wrapper regression tests (stdlib unittest, pytest-free) | `python3 scripts/ci/test_gradle_retry_build.py` | PASS — 6 test methods (8 cases via subtests), OK in 0.135s |
| Mobile type check | `cd platform/apps/mobile && npx tsc -p tsconfig.json --noEmit` | PASS |
| Mobile unit/render tests | `cd platform/apps/mobile && npx vitest run` | PASS — 83 passed, 1 skipped (includes 6 new Home/Discover layout tests) |
| Shell evidence capture | `node platform/apps/mobile/scripts/capture-shell-evidence.mjs` | Ran to completion: 9 PNGs + `capture-report.json` written, 8/8 flow checks PASS in the report |

Notes:

- The evidence capture was executed at commit `3adcebc` and its outputs were committed as `1022065d`.
  The harness marked that check run as skipped under its freshness rule because the repository inputs
  changed while it ran (the script writes PNGs into the repository). The script exited 0 and its own
  report lists all 8 flow assertions as passed.
- The two `ERR_CONNECTION_REFUSED` console entries in the capture report come from the Me screen's
  intentional health round trip with no backend listening on the preview host; the screen is expected
  to show the honest offline state.

## 4. Governance validator run (local workspace)

`python3 scripts/phase1_validate.py` was run locally. Its three failing checks are workspace
environment artifacts, not repository content:

| Check | Local failure | Cause |
| --- | --- | --- |
| `no-conflict-markers` | 5 files named `README.md` | All five are installed dependencies under `node_modules` (argparse, streamsearch, js-tokens ×2, xml2js) whose README files contain `=======` setext headings. No first-party Markdown file contains conflict markers. |
| `relative-links-resolve` | 399 links | All broken links are relative links inside `node_modules` dependency README files. |
| `handover-shas-resolve` | 1 SHA: `30870ae90321438db165f0b50f187f9d288c7d65` | A Phase 1 visual-preview branch commit cited by the Phase 1 handover; the commit is not in this workspace's local git refs. The governance job fetches evidence branches before running the validator. |

The governance job does not run `npm ci`, so a CI checkout has no `node_modules` and the first two
failures cannot occur there. The third depends on the workflow's evidence-branch fetch list and could
not be verified in CI from this workspace.

## 5. CI status

From the public runs API for `appjet`:

- Run `49479598615` on `e17be7c68bf65d3ffcd041e474357aab7dfb6f08` completed as `failure`. Job-level
  step results:
  - Governance job: the new step *Run Gradle repository retry wrapper regression tests* failed — it
    ran `python3 -m pytest`, which the `ubuntu-latest` runner does not provide to the system Python.
  - Android emulator job: step *Create and boot an Android emulator* failed (boot loop did not reach
    `sys.boot_completed=1` within the 120 × 5 s window).
  - iOS simulator job: step *Install and launch FYNX on the simulator* failed. The macOS runner logs
    are not retrievable from this workspace (no authenticated Actions log access), so this failure
    is not diagnosed here.
  - All other jobs (live mobile↔backend health round trip, P2-002/P2-003 validation, Expo config /
    Android prebuild, 59 preview renders, standalone preview APK) passed.
- Fix in `7c4168d0b8e5fc450c95b3a004a15e55ad047d3b`:
  - [`scripts/ci/test_gradle_retry_build.py`](../../scripts/ci/test_gradle_retry_build.py) rewritten
    as stdlib-only `unittest` (same cases: 5 behaviour tests + 3 invalid-usage subtests, no `pytest`
    import). Local run: `python3 scripts/ci/test_gradle_retry_build.py` → 6 tests, OK, 0.135s.
  - [`.github/workflows/fynx-foundation.yml`](../../.github/workflows/fynx-foundation.yml) governance
    step now runs `python3 scripts/ci/test_gradle_retry_build.py` (workflow YAML validated locally).
- Runs on earlier HEADs (`3374a64`, `40deb1c`, `253c6fc`, `3adcebc`, `1022065d`, `298cf8e8`) are
  `cancelled`: the workflow uses a concurrency group, so each push cancels the previous run and only
  the newest run matters.

No green CI conclusion is claimed for the current HEAD from this workspace; the Project Lead should
read the latest run for `appjet`.

## 6. Limitations and remaining owner actions

1. Merge PR #69's candidate branch into `appjet` (or approve how W1–W7 should land) so that the
   combined P2 code and the `appjet` shell/CI work are on one head; the workflow file is the area
   where the two branches differ most and will need conflict resolution by the merge owner.
2. Verify CI for the resulting head, including the new governance step that runs the retry-wrapper
   tests and both Android `assembleRelease` wrapper steps.
3. Owner/Project Lead visual review of the regenerated Home and Discover renders; these are browser
   renders of the component tree, not device screenshots, and no visual approval is implied.
4. Physical-device (OPPO A5 CPH2727) and iOS validation remain unperformed in this workspace.
