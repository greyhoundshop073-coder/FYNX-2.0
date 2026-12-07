# FYNX 2.0 — Phase 0 Visual Preview

**Branch:** `poc/fynx-visual-preview`  
**Purpose:** phone-friendly, navigable visual review of the proposed FYNX information architecture and mirror-glass visual direction.

## Open the preview

After GitHub Pages is enabled for this repository with **Build and deployment → Source: GitHub Actions**, push this branch and allow the `FYNX Visual Preview` workflow to deploy. The preview URL will be:

`https://greyhoundshop073-coder.github.io/FYNX-2.0/`

The workflow publishes only the root `index.html` file. It does not publish repository documentation, backend source, secrets, or native POC files.

## What is included

- Five proposed primary destinations: Home, Discover, Create, Messages and Me.
- Marketplace discovery and sample product cards.
- Sample feed, status row, conversation list and profile surface.
- Responsive phone-first layout, safe-area padding, restrained mirror-glass surfaces and simple bottom navigation.
- Basic local interactions for tab navigation and a sample like state.

## Important limitations

This is a **static visual prototype**, not the Expo native application and not a production build. All people, listings, prices, messages and activity are synthetic placeholders. Buttons that show preview notices are not connected to APIs, authentication, uploads, payment providers, notifications or persistent storage. No real transactions or messages can occur.

The prototype is an early visual aid, not an approved final design. Product/UX must reconcile it with the master specification, navigation map, task script and outstanding design decisions before it becomes an implementation baseline. The Expo and Flutter experiments under `experiments/poc/mobile` remain the technical candidates for Phase 0 comparison.

## Review checklist

- Open on the OPPO A5 CPH2727 and check portrait layout, text wrapping and bottom navigation.
- Check scrolling and system safe areas.
- Review each of the five tabs.
- Record visual defects and approved changes before changing the shared native POC.
- Do not use sample prices or content as real marketplace data.

## Local preview

Open `index.html` directly in a browser, or run a simple static server from the repository root, for example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
