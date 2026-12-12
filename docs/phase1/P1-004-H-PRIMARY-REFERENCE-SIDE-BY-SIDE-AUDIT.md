# P1-004-H — Primary reference side-by-side visual audit

**Phase:** Phase 1 — Product Blueprint and Architecture Lock  
**Task:** FYNX-P1-004  
**Status:** PARTIAL — audit performed against available source PDF and current CI preview; reference assets not yet repository-hosted  
**Audited:** 2026-12-10  
**Preview evidence:** GitHub Actions run [48494654601](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48494654601), 59-screen Chromium render artifact  
**Reference source:** Project Owner-supplied `FYNX 2.0 Reference Images Compilation & Visual Specification.pdf`

## 1. Scope and evidence integrity

The source PDF is 38 pages. Its cover states that it inventories 27 supplied reference images, but inspection of its embedded image objects yields **18 actual portrait screenshots** (756 × 1344 each). The document's 27-image statement and its 18 embedded screenshots do not reconcile. The nine-image difference is an unresolved source-package gap; no missing images have been invented or inferred.

The current repository preview artifact was retrieved from the latest successful Phase 1 CI run and compared side-by-side with the matching available screenshots. This is a browser-wireframe comparison, not a native app or physical-device comparison.

## 2. Primary reference comparison results

| Screen | Reference composition | Current 59-screen preview | Finding / required correction |
|---|---|---|---|
| S-08 Home feed | Rich, vertically scrolling social feed; profile/story strip; large media-led posts; embedded Marketplace content; five-tab bottom navigation. | Narrow specification-style frame with stacked text/placeholder cards and explanatory blocks; does not reproduce the reference feed composition or media proportions. | **MAJOR MISMATCH.** Rebuild preview composition around the actual feed hierarchy, media card proportions, stories and embedded Marketplace positions. Do not populate with screenshot example identities/content; use empty/loading states where no authorized data exists. |
| S-10 Discover hub | Search/header at top; prominent Marketplace destination; curated content categories and image-led discovery cards; bottom navigation. | Text-heavy vertical specification cards; the Marketplace entry and discovery card composition are not positioned or proportioned like the reference. | **MAJOR MISMATCH.** Match the search/header, Marketplace prominence, category placement and image-card grid/sections. |
| S-13 Marketplace home | Marketplace header; Seller Centre entry card; horizontal category navigation; featured shops; two-column image-led product grid; bottom navigation. | Single-column documentation-like stack; Seller Centre/category/shop/product hierarchy and two-column product geometry are not faithfully reproduced. | **MAJOR MISMATCH.** Recreate Seller Centre placement, category strip, featured shop row and two-column product-card layout. |
| S-16 Product detail | Large hero product image; thumbnail strip; product title/price/seller information; detailed sections; clear bottom action bar. | Text-led specification blocks; no comparable hero-media scale, thumbnail rail or bottom action composition. | **MAJOR MISMATCH.** Recreate hero image and detail/action hierarchy, preserving honest gated/disabled purchase behaviour where required. |
| S-27 Create capture | Full-screen camera/media capture; live viewfinder; capture controls and media-mode selection; clear close/next actions. | Plain explanatory form-like cards. It does not resemble a camera surface or preserve the reference's viewfinder/control geometry. | **MAJOR MISMATCH.** Render a camera-state preview with a neutral non-photographic placeholder/skeleton only when no camera feed exists; never fake a captured user photo. |
| S-28 Create edit/publish | Large media preview; edit toolbar; caption and metadata controls; product attachment/audience options; strong publish action. | Text-only vertical sections; no large media canvas, compact edit toolbar or matching composer/publish hierarchy. | **MAJOR MISMATCH.** Match media canvas, toolbar, caption/metadata and publish placement. Keep publishing as a truthful non-live preview state. |

## 3. Cross-screen discrepancy summary

1. **Overall visual language:** current preview is a documentation/wireframe catalogue rather than a faithful rendering of the approved pearl-white / silver mirror-glass references.
2. **Composition and positioning:** the current vertical sequence of explanatory cards does not reproduce the reference screen's section order, density or relative positions.
3. **Media/card proportions:** the reference set is image-led; current previews rely heavily on text and generic placeholder blocks. Product and social media aspect ratios are not represented faithfully.
4. **Marketplace prominence:** the actual reference has a distinct Marketplace hierarchy, including Seller Centre, category navigation, shops and product grid. The current preview does not yet reproduce that arrangement.
5. **Create experience:** the camera capture and edit/publish screens are distinct visual workflows in the reference; current preview represents them as documentation forms.
6. **Navigation:** the preview must reproduce the five-tab shell's actual visual geometry and placement, not merely list the tab names.
7. **Typography/surface treatment:** the preview has not demonstrated reference-level typography hierarchy, card treatment, pearl-white surfaces or restrained metallic accents.
8. **Content integrity:** the source screenshots contain illustrative data. None of those people, products, prices, ratings, counts, messages or activity may be used as live FYNX records. A visual preview may use non-data layout scaffolding, but must clearly identify it as a preview and must not imply a successful live action.

## 4. Correction priority

**P0 — Must fix before visual Phase 1 acceptance**
- Replace the six primary wireframe compositions with reference-aligned layouts.
- Ensure all six retain accurate section order, positioning, media/card ratios and bottom navigation.
- Remove fake/live-looking sample data; render honest empty, loading, unavailable and gated states.
- Keep camera capture, composer and publish preview distinct.

**P1 — Required for complete 27-image source reconciliation**
- Obtain the missing nine reference images or a corrected source compilation.
- Map the full available 18 images to the canonical screen contracts and map the nine missing assets when supplied.
- Host the source assets in a durable repository location so AppJet and future contributors can inspect them without relying on a private Library attachment.

**P2 — Later implementation acceptance**
- Native Expo rendering, screen-reader and accessibility validation, responsive/native safe-area checks and Project Owner OPPO A5 physical-device acceptance. These are not claimed as Phase 1 browser-preview passes.

## 5. Decision

The successful 59-screen CI render proves that all 59 screen contracts can be rendered by the browser preview harness. It does **not** prove visual fidelity. The six primary screens have major composition mismatches in the current artifact.

Therefore:
- P1-004 remains **PARTIAL**.
- The current 59-screen preview remains a route/coverage aid, not an approved visual design.
- Do not close the visual-reference work based on screen count or CI success alone.
- This audit predates the Owner's DEC-044 authorization of Phase 2 on 2026-12-10. P1-004 findings remain PARTIAL carry-forward acceptance gates to be closed through P2-002; DEC-044 authorizes foundation work but does not waive the visual, native, accessibility or device evidence above.
- Keep PR #19 draft and unmerged pending Owner review and remaining source-asset work.


## 6. Follow-up preview correction evidence (2026-12-10)

After the initial comparison above, six custom reference-oriented compositions were added to `docs/phase1/preview/59-screen-preview.html` for S-08, S-10, S-13, S-16, S-27 and S-28. The layouts now represent the key structural hierarchy: Home feed/story/media/Marketplace sections; Discover search/Marketplace/categories/grid; Marketplace Seller Centre/category chips/curated shelves/trust strip/two-column products; Product Details hero/thumbnail/details/action bar; separate Create camera capture; and separate edit/compose/publish preview.

The renderer uses neutral skeletons and explicit empty camera/publish states. It does not use screenshot sample people, product images, prices, ratings, counts or activity as FYNX records. These compositions are intentionally labelled reference-oriented approximations, not pixel-perfect copies or final native designs.

**Verified run:** [48497188505 — SUCCESS](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497188505). Governance validation and Playwright browser smoke both passed; 59/59 PNGs and the 11 connected journey assertions completed. The dedicated Marketplace assertions (Category chip row, Curated shelves, Trust strip, All-products grid) also passed.

A follow-up correction removes the duplicated generic app bar from the six primary custom screens and activates the correct Home/Discover bottom-tab state, including Marketplace under Discover. This is verified in [run 48497739318 — SUCCESS](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497739318) at PR head `a62ff1eb166dd0daf3a17ec3c985ebcdb642e5e3`.

The earlier MAJOR MISMATCH findings describe the original generic preview before this correction. The new layouts address the principal structural mismatch, but a human comparison against all original reference assets is still required. Repository-hosted screenshot binaries remain outstanding, and the supplied PDF still has a nine-image discrepancy. P1-004 remains PARTIAL.
