# FYNX 2.0 — Visual Dashboard Workstream Handoff Contract

**Document ID:** DASH-001  
**Owner:** Visual Dashboard workstream  
**Applies to:** Every FYNX specialist chat/workstream contributing implementation, UX, architecture, security, compliance, QA or research evidence  
**Branch:** `poc/phase0-technical-validation` unless Project Lead explicitly changes it  
**Purpose:** Let the Project Lead see what is actually being built, how screens are positioned, what has changed, and what has passed—without requiring the dashboard owner to guess from chat narration.

## 1. Authority and limits

- Read `FYNX_READ_FIRST.md`, `AGENTS.md`, applicable governing documents and your task-specific documents before work.
- The dashboard is a reporting and visualisation layer. It does not approve product decisions, architecture, compliance, or production release.
- Respect DEC-025 and all current authorization limits. No production merge, paid/cloud deployment, production credentials, real customer data, live payment or production service without explicit approval.
- Keep each workstream's source files under its assigned owner. Dashboard contributors must not edit another workstream's implementation to create a preview.
- Do not fabricate screenshots, status, test results, task completion, or visual polish. Mark mockups, synthetic previews, emulator screenshots and physical-device captures distinctly.
- A chat message alone is not durable dashboard evidence. Commit the evidence or reference it in the repository, then tell the Dashboard workstream the commit SHA and paths.

## 2. What every workstream must send

At the end of each meaningful implementation/design/research batch (not every tiny edit), provide the Dashboard workstream with:

1. Workstream name and owner.
2. Branch and exact commit SHA.
3. What changed, in plain language (maximum 3–6 bullets).
4. Screens/routes/components affected, including screen names and navigation entry/exit.
5. Screenshot(s) or short recording where UI exists.
6. For each image: exact artifact path, device/emulator, OS, viewport/resolution, build type, date, and whether it is mockup, simulator/emulator, or physical device.
7. Tests/checks run, exact command or workflow URL, result, and commit SHA tested.
8. Known gaps, failures, skipped checks, blockers and decisions needed.
9. Whether the change is ready for review or still in progress.

Never label a workflow green unless it completed successfully on the exact commit being reported. If a screenshot cannot be captured, state why and supply a screen recording or a written screen layout/interaction description instead.

## 3. Shared evidence folder and naming

Place visual evidence owned by your workstream in:

`experiments/poc/dashboard/evidence/<workstream>/<feature-or-task>/`

Use descriptive filenames, for example:

- `home-feed-expo-emulator-android.png`
- `profile-flutter-emulator-android.png`
- `messages-empty-state-expo.png`
- `marketplace-product-detail-review.png`

Do not overwrite another workstream's files. Do not commit secrets, tokens, personal data, production data, private messages, or copyrighted user content. Use only approved synthetic fixtures.

If your tool cannot write image files to the repository, attach the image to the PR or handoff message and give its exact GitHub attachment URL. Do not claim the image is committed.

## 4. Dashboard data contract

The shared status manifest is:

`experiments/poc/dashboard/dashboard-data.json`

When your workstream has a meaningful update, either update your own entry in this manifest (coordinate with Dashboard owner if concurrent edits would conflict) or send the Dashboard owner the complete information so the Dashboard owner can update it. Do not overwrite other workstreams' entries.

Each workstream entry must contain:

- `workstream`: stable ID (e.g. `product-ux`, `architecture`, `backend`, `security-compliance`, `qa`)
- `displayName`
- `owner`
- `status`: `not_started`, `in_progress`, `blocked`, `in_review`, or `done`
- `summary`
- `branch`
- `commit`
- `updatedAt` (UTC ISO-8601)
- `screens`: array of objects with `name`, `route`, `state`, `artifact` (repository-relative path or exact GitHub attachment URL), `captureType` (`design_mockup`, `static_prototype`, `simulator`, `emulator`, `physical_device`, or `none`), `device`, `resolution`, and `notes`
- `checks`: array with `name`, `status` (`passed`, `failed`, `running`, `skipped`, `not_run`), `commit`, `url`, and `notes`
- `blockers`: array of strings
- `nextSteps`: array of strings

The manifest must only contain verifiable facts. Unknown values should be `null` or explicitly marked unknown, not guessed.

## 5. Screen review requirements

For every changed screen, provide enough information to review:

- Screen title and purpose.
- Where the user enters from and where primary actions lead.
- Main content hierarchy and element positioning.
- Loading, empty, success, error and offline states where applicable.
- Compact phone and larger layout behavior, including keyboard and large text when relevant.
- Accessibility labels, focus order, contrast and touch target considerations.
- Any difference between approved UX and implemented screen, with reason and owner.

The Dashboard workstream will turn these artifacts into a screen gallery and side-by-side development/evidence view. A screenshot proves only the captured state; it does not prove backend behavior or task completion.

## 6. Required end-of-batch handoff format

Send the following in your chat when your batch is ready:

```text
FYNX DASHBOARD UPDATE
Workstream:
Owner:
Branch:
Commit SHA:
Feature/task:
What changed:
Screens/routes affected:
Screenshot/recording paths or exact attachment URLs:
Capture type/device/resolution:
Checks and exact results (with tested SHA):
Known gaps/failures/skips:
Blockers / decision required:
Next step:
```

If you need the Project Lead to decide how something should look, include:
- current screenshot,
- proposed alternative(s) or a short annotated description,
- the exact issue (spacing, hierarchy, navigation, wording, interaction, accessibility),
- the consequence of each option,
- your recommended option and reason.

## 7. Dashboard owner responsibilities

The Dashboard workstream will:

1. Read the latest branch and the evidence manifest before updating the display.
2. Check that reported commit SHAs, screenshot paths and workflow results exist.
3. Keep status labels tied to exact evidence; stale or mismatched data is marked stale/unverified.
4. Display actual screenshots separately from illustrative mockups.
5. Show workstream progress, screen gallery, build/test evidence, blockers and decisions needed.
6. Provide the Project Lead with a concise copy-ready handoff when another specialist chat needs to change a screen or resolve a visual issue.
7. Never modify specialist-owned implementation files without explicit coordination.
8. Refresh the in-chat visual dashboard after meaningful updates. A private GitHub repository file is not automatically a continuously hosted public website; until a permitted viewer/hosting route is approved, the in-chat dashboard is the live presentation surface and the repository is the durable evidence store.

## 8. Important current limitation

The initial HTML dashboard is a committed, local/static view. It is not yet a live telemetry service and does not automatically watch other chats. Cross-chat visibility requires each workstream to commit its evidence and send the handoff above. The dashboard owner then verifies and incorporates it. This is deliberate: it prevents invented progress and avoids unauthorized cloud deployment.
