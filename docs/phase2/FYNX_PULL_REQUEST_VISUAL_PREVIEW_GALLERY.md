# FYNX Visual Preview Gallery — Evidence Types and Acceptance

**Phase:** P2 delivery tooling  
**Task:** FYNX-P2-002 / P2-001 CI evidence  
**Status:** Integrated candidate implementation — exact-head workflow verification required

## Purpose

Show visual evidence inside each same-repository pull request without confusing wireframes, browser shell previews and native application builds.

## Evidence classes

1. **App-shell runtime captures** — rendered from `platform/apps/mobile/src/App.tsx` using Vite + React Native Web. The gallery shows Home, Discover, Assistant, Create, Messages, Me, Marketplace and Seller Centre at 390×844, plus selected compact 360×800 captures. These are browser runtime previews, not native APK captures and not OPPO A5 acceptance tests.
2. **59-screen catalogue** — specification-driven route/section-order wireframes generated from the VIS/route catalogue. They provide coverage and traceability. They are not 59 completed native application screens, pixel-approved screens or proof of functional implementation.
3. **Android APK / emulator** — separate build artefacts. The device APK targets the actual ARM ABI families; the emulator APK is a separate x86_64 artifact. Their exact source SHA, workflow run, variant, ABI, signing mode and SHA-256 must be recorded in the build manifest.
4. **Physical-device acceptance** — the Project Owner's OPPO A5 CPH2727 runtime inspection. No CI screenshot or emulator result substitutes for it.
5. **iOS simulator** — separate simulator build/install/launch evidence.

## Publishing workflow

- The preview-rendering job generates and uploads the ten shell screenshots and the 59 specification wireframes as two separate artifacts in the same workflow run.
- A pull-request-only publisher downloads those exact artifacts and validates both manifests and every referenced PNG.
- The publisher stores the images in a PR-specific `fynx-visual-previews/pr-<number>` evidence branch and posts one updated gallery comment.
- The gallery displays the runtime shell captures first. The 59-screen catalogue is collapsed and explicitly labelled as specification wireframes.
- The comment records both the PR source SHA and the tested workflow/merge SHA; it links to the exact run and manifests.

## Security and limitations

- Publishing is limited to same-repository pull requests; fork code never receives write-capable credentials.
- The publisher consumes only artifacts from the current workflow run.
- Gallery storage branches are evidence-only and never become app source branches.
- A gallery is not a live emulator or a device acceptance test. Native builds, emulator, simulator, backend integration and owner device checks remain separate gates.
- A successful render validates only the assertions executed by the preview runner. It does not approve every screen design.

## Acceptance

- All ten runtime shell captures and the 59-screen wireframe catalogue are labelled distinctly.
- Manifest counts, paths and image presence are validated before publishing; filenames are unique and path-safe.
- Repeated runs update one PR-specific evidence branch and one marked comment.
- A gallery-publisher failure fails the required validation summary when visual preview is expected.
- Every screen-changing PR must carry exact-SHA preview evidence and a list of visual defects discovered during inspection.
