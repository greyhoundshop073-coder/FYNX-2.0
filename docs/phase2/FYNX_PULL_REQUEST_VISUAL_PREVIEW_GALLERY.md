# FYNX Pull Request Visual Preview Gallery

**Phase:** P2 delivery tooling, to be used by P3 workstreams  
**Owner:** CI / delivery governance  
**Status:** Draft implementation; acceptance requires the pull-request workflow check to pass.

## Purpose

Make screen-level visual evidence visible on the GitHub pull request itself, including when the pull request is opened on a phone. The gallery supplements, and never replaces, build and test checks.

## Expected workflow

1. The existing preview-rendering job renders the 59 contracted screens and uploads the screenshot set plus `manifest.json`.
2. After that job succeeds, a pull-request-only publisher downloads that exact run's artifact.
3. For same-repository pull requests, the publisher refreshes a dedicated `fynx-visual-previews/pr-<number>` branch with the PNGs and manifest. Each PR has its own branch so concurrent PRs do not overwrite each other's evidence.
4. The publisher creates or updates one marked pull-request comment containing an inline thumbnail gallery. Tapping a thumbnail opens the full-size PNG. The comment records the source commit and links to the exact Actions run and manifest.
5. A later successful preview run replaces the screenshots and updates the same comment.

## Safety and scope

- The publisher runs only for same-repository pull requests. Fork pull requests do not receive write-capable tokens; their screenshots remain available as normal workflow artifacts.
- Write permissions are scoped to the publisher job: repository contents and pull-request issue comments. The workflow's default permission remains read-only.
- The publisher consumes only the screenshot artifact produced by the prerequisite preview job in the same workflow run.
- No screenshot is treated as proof that app behaviour works. Existing tests, native builds, emulator launch checks and the required validation summary remain authoritative.
- Preview branches are evidence storage, not application source branches. They are not merged into `appjet` or `main`.
- The gallery is not a live emulator. Interactive testing still uses the installable APK or a supported simulator/device.

## P3 delivery requirement

For each P3 pull request that changes screens or user journeys, require a successful preview-rendering job and a visible gallery comment. Record the exact source SHA, test run, screenshots and unresolved visual defects in the workstream evidence report. Backend-only or documentation-only changes may omit visual evidence when the path classifier correctly marks preview rendering as not required.

## Acceptance checks

- The publisher must wait for the screenshot-rendering job to succeed.
- It must verify the manifest and every referenced screenshot before publishing.
- Repeated runs for one PR must update one comment and one PR-specific evidence branch.
- Two different PRs must publish to different evidence branches.
- Fork PRs must not receive write-capable credentials.
- If publishing fails, the job must fail visibly; it must not claim that the gallery was published.
