# FYNX-P2-002 — App shell evidence gallery (VIS-01 Home / VIS-02 Discover)

All images in this gallery were produced by `platform/apps/mobile/scripts/capture-shell-evidence.mjs`
against a fresh build of the mobile component tree served through the `react-native-web` preview
harness on `http://127.0.0.1:5199`. They are browser renders of the real components, **not** device
screenshots and not photography of the Owner's reference assets. The OPPO A5 CPH2727 was not
available, so no physical-device claim is made.

- Captured from appjet commit `1022065d3b1a88472bcbb8f3a2a2c6afa84ae883`
- Composition implemented in `3adcebc2cca394995217a5121ea21101b97d70d9`
- Machine-readable record: [`capture-report.json`](./capture-report.json)
- Work package evidence: [`../../P2-002_APP_SHELL_AND_DESIGN_SYSTEM_EVIDENCE.md`](../../P2-002_APP_SHELL_AND_DESIGN_SYSTEM_EVIDENCE.md)

## VIS-01 — Home (390×844)

![Home standard viewport](./01-home.png)

Section order follows the connected product specification: Search, Stories, AI Assistant (gated
placeholder), Shortcuts (the single `Open Marketplace` control), Featured Local Businesses, Feed
("Your feed starts here"), Handpicked Marketplace products. Sections with no server data show an
honest empty state instead of invented content.

## Marketplace opened from Home (390×844)

![Marketplace opened from Home](./02-marketplace-from-home.png)

## Seller Centre nested inside Marketplace (390×844)

![Seller Centre](./03-seller-centre.png)

## Back from Seller Centre to Marketplace (390×844)

![Back to Marketplace](./04-back-to-marketplace.png)

## Back out of Marketplace to the originating tab (390×844)

![Back to origin tab](./05-back-to-origin-tab.png)

## VIS-02 — Discover (390×844)

![Discover standard viewport](./06-discover.png)

Discover carries the single search control, the Marketplace card (with Seller Centre nested inside
it), Trending topics ("Nothing to discover yet"), gated Reels and Live entries, Creators, Nearby
businesses, Curated collections and a gated Ask AI entry.

## Me — connection state (390×844)

![Me connection](./07-me-connection.png)

![Me offline retry](./08-me-retry-offline.png)

The Me screen auto-runs the health round trip. With no backend listening on the preview host it
reports the unreachable backend honestly and `Try again` keeps the offline state. The two
`ERR_CONNECTION_REFUSED` console entries in the capture report are this intentional check, not a
failure of the preview.

## VIS-01 — Home on the desktop viewport (1280×800)

![Home desktop viewport](./09-home-desktop.png)

## Capture flow checks executed on this run

| # | Check | Result |
| --- | --- | --- |
| 1 | Home shows the product promise (`Connect. Discover. Trade.`) | PASS |
| 2 | Home Marketplace entry opened `/discover/marketplace` | PASS |
| 3 | Seller Centre opened from Marketplace and offers Back to Marketplace | PASS |
| 4 | Back from Seller Centre returned to Marketplace | PASS |
| 5 | Back out of Marketplace returned to the originating tab | PASS |
| 6 | Discover shows Marketplace with no top-level Seller Centre action | PASS |
| 7 | Me performed the round trip and reported the unreachable backend | PASS |
| 8 | Try again re-ran the request and kept the honest offline state | PASS |

## What these renders do not claim

- No visual grading against the Owner's reference images; that remains an Owner/Project Lead
  review item.
- No measured spacing, typography or performance values beyond the shared design tokens already
  documented in P1-004.
- No physical-device or Android/iOS runtime validation.
