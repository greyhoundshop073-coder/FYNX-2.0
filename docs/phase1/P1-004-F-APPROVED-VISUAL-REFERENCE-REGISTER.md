# P1-004-F — Approved visual reference register and reconciliation controls

**Phase:** Phase 1 — Product Blueprint and Architecture Lock  
**Task:** FYNX-P1-004  
**Status:** PARTIAL — primary comparison completed; major mismatches documented; source asset hosting and nine-image source discrepancy remain open  
**Authority:** Project Owner confirmation recorded on 2026-12-10 in PR #19 comment 7578210019  
**Visual source of truth:** `FYNX 2.0 Reference Images Compilation & Visual Specification.pdf` (38-page compilation; cover claims 27 references, but only 18 embedded screenshot objects were extractable in the supplied copy; see P1-004-I)

## 1. Binding visual direction

The Project Owner confirmed that the supplied screenshots are the intended FYNX 2.0 design direction. Match their composition and placement: screen hierarchy, element order, relative position, proportions, spacing relationships, card structures, navigation placement, and pearl-white / silver mirror-glass surface treatment. Do not replace them with a generic wireframe aesthetic or the old app's UI.

The PDF documents approximate percentage positions and visible elements. It explicitly says exact pixel dimensions, icon sizes, border radii and colour codes are not measurable from the rendered screenshots. Do not invent exact design-token values from those images; derive measured tokens only from actual source design files or a documented measurement exercise.

## 2. Primary reference-to-screen mapping

| Owner-selected reference | Canonical Phase 1 screen contract | Route | Required use |
|---|---|---|---|
| Home — `watermarked_img_14831533339280642023.jpg` | S-08 Home feed | `HOME-FEED` | Match header, feed composition, Marketplace entry placement, content-card hierarchy and five-tab navigation. |
| Discover — `watermarked_img_8993534357623637653.jpg` | S-10 Discover hub | `DISC-HUB` | Match persistent search/header, prominent Marketplace entry, category/feature placement and Discover content hierarchy. |
| Marketplace — `watermarked_img_17081901013392313581.jpg` | S-13 Marketplace home | `MKT-HOME` | Match Seller Centre entry, category row, featured shops, two-column product-card geometry and Discover tab state. |
| Product Details — `watermarked_img_13730265192986940882.jpg` | S-16 Product detail | `MKT-PRODUCT` | Match product-media ratio, title/price/seller hierarchy, variant/detail sections and action placement. |
| Create — `watermarked_img_3895307023146082319.jpg` | S-27 Create — capture and compose; S-28 edit and publish | `CRT-COMPOSE`, `CRT-PUBLISH` | Map capture/composition and publish-preview stages to the corresponding contracts; do not collapse distinct stages if the reference shows separate screens. |

The 27-image compilation also includes supporting screens (for example Notifications, Seller Centre entry, Settings, media editing and composer). Those images must be mapped to their matching canonical screen contracts before claiming all-reference coverage. The five rows above are the Project Owner's specifically highlighted primary visual references, not a claim that the other 22 images are irrelevant.

## 3. Mandatory content-integrity rule

The screenshots are visual references, not a FYNX data source. Their example people, avatars, products, prices, ratings, order IDs, counts, messages, notifications and activity must never be copied into the app as live records. Do not invent replacement records either.

- Render only real, authorized data returned by the applicable product services.
- With no records, render the correct empty state in the reference-aligned position.
- While loading, use skeletons that preserve the intended geometry.
- On errors or offline state, show honest error/offline content and retry actions.
- Do not fake likes, cart additions, orders, message delivery, publishing, payment success or other state transitions.

## 4. Reconciliation checklist and current evidence boundary

| Check | Required evidence | Current status |
|---|---|---|
| Reference asset access | Actual images or durable repository-hosted asset bundle accessible to AppJet and future workstreams | **OPEN** — the PDF is currently in Project Owner-supplied Library material; PR #19's text comment is not an image asset. |
| Reference-to-screen mapping | Mapping for all 27 images, not only the five primary screens | **PARTIAL** — five primary mappings recorded above. |
| Composition comparison | Per-screen comparison of position, hierarchy, spacing, image/card ratio, controls, navigation, typography and surface treatment | **OPEN** — not yet evidenced by a completed side-by-side audit. |
| Preview fidelity | Corrected preview with approved reference composition, or explicit record of why a screen is only a wireframe | **OPEN** — current 59-screen catalogue remains a specification-derived wireframe and is not approved visual fidelity evidence. |
| Data integrity | No illustrative screenshot content represented as live app records; honest empty/loading/error states | **REQUIRED** — inspect every preview and future implementation against §3. |
| Native/device validation | Native render, accessibility and physical-device evidence | **OUT OF SCOPE FOR THIS PHASE 1 REVIEW** — physical OPPO A5 testing remains Project Owner-owned and must be recorded during the later implementation acceptance stage. |

## 8. Discrepancy categories to record during side-by-side review

For each mapped screen, record the reference observation, current preview/spec observation, severity, required correction and evidence link for:
1. Header height, alignment, title and action placement.
2. Vertical order and relative position of all major sections.
3. Horizontal margins, gutters, spacing and visible density.
4. Card dimensions, corner treatment, border/shadow and image aspect ratio.
5. Typography hierarchy, weight, line length and metadata treatment.
6. Primary/secondary action size, placement, visibility and tap-target separation.
7. Bottom navigation geometry, active state and safe-area relationship.
8. Pearl-white / silver mirror-glass surface treatment and restrained accent use.
9. Empty/loading/error/offline states preserving the same layout geometry without fabricated data.

Do not mark a comparison as passed merely because the screen name or content sections match. The composition must be reviewed against the actual image.

## 6. Side-by-side audit outcome\n\nThe primary reference comparison has now been performed against the latest successful 59-screen CI artifact. Six primary screens (Home, Discover, Marketplace, Product Details, Create capture and Create edit/publish) show major composition mismatches: the current preview is a text-heavy specification wireframe rather than a faithful image-led rendering of the approved screenshots. See `P1-004-H-PRIMARY-REFERENCE-SIDE-BY-SIDE-AUDIT.md` for per-screen findings and required corrections. The complete embedded-image inventory and screen mapping are in `P1-004-I-REFERENCE-SCREENSHOT-EXTRACTION-INVENTORY.md`.\n\n## 7. Existing browser preview — correct interpretation

The 59-screen preview and its Playwright captures remain useful for route coverage, section-order review and browser smoke tests. They are **not** proof that the 59 screens visually match the approved reference compilation. Keep those evidence types separate in reports and review packs.

P1-004 remains PARTIAL: the six-screen audit found major visual mismatches; only 18 of the claimed 27 screenshots are embedded in the supplied PDF; image binaries are not yet repository-hosted; and reference-aligned preview corrections are not yet complete. This document records the acceptance contract; it does not claim the visual work is complete.

## 7. Safety and phase boundary

Documentation and design-preview work only. No production implementation, customer data, live payments, provider activation or physical-device testing is authorized by this document. Keep PR #19 draft and unmerged pending Project Owner review.
