# P1-004-I — Reference screenshot extraction inventory

**Phase:** Phase 1 — Product Blueprint and Architecture Lock  
**Task:** FYNX-P1-004  
**Status:** PARTIAL — extraction inventory verified locally; image binaries not yet hosted in the repository  
**Source:** Project Owner-supplied `FYNX 2.0 Reference Images Compilation & Visual Specification.pdf` (38 pages)

## Source package discrepancy

The PDF cover and introduction say 27 reference images. A direct inspection of its embedded image objects yields 18 portrait JPEG screenshots, each 756 × 1344 pixels. The PDF pages contain 18 filename records and 18 embedded screenshot objects. The missing nine are not present as extractable screenshot assets in this copy of the PDF. This is recorded as a source-package discrepancy, not as a completed 27-image delivery.

## Extracted screenshot inventory and canonical screen mapping

The sequence below follows the source PDF's own numbered headings. The `ref-NNN.jpg` labels are extraction-order identifiers only; they do not rename or replace the original reference assets.

| PDF image | Extracted image | Source screen title | Canonical Phase 1 screen mapping |
|---:|---|---|---|
| 1 | `ref-000.jpg` | Notifications | S-47 Notifications centre — `NTF-CENTRE` |
| 2 | `ref-001.jpg` | Marketplace Seller Centre Entry | S-13 Marketplace home — `MKT-HOME`; S-18 Seller Centre overview — `MKT-SELLER-CENTRE` |
| 3 | `ref-002.jpg` | Settings and Account Preferences | S-40 Settings — `ME-SETTINGS` |
| 4 | `ref-003.jpg` | Create Studio / Camera and Media Capture | S-27 Create capture and compose — `CRT-COMPOSE` |
| 5 | `ref-004.jpg` | Media Editing and Post Composer | S-28 Create edit and publish — `CRT-PUBLISH` |
| 6 | `ref-005.jpg` | Cart | S-24 Cart — `MKT-CART` (gated) |
| 7 | `ref-006.jpg` | Checkout and Payment | S-25 Checkout — `MKT-CHECKOUT` (gated) |
| 8 | `ref-007.jpg` | Orders and Tracking | S-26 Order detail — `MKT-ORDER` (gated); seller-order subflow requires separate mapping |
| 9 | `ref-008.jpg` | Marketplace Shopfront — Zuri Crafts | S-17 Shop storefront — `MKT-SHOP` |
| 10 | `ref-009.jpg` | Groups and Communities | Community/group route is not separately named in the 59-screen catalogue; record as a scope/mapping gap pending product decision. |
| 11 | `ref-010.jpg` | Search Results and Filters | S-15 Marketplace search results — `MKT-SEARCH`; shared universal search scope must be confirmed |
| 12 | `ref-011.jpg` | Home Feed — Device Mockup | S-08 Home feed — `HOME-FEED` |
| 13 | `ref-012.jpg` | Discover — Device Mockup | S-10 Discover hub — `DISC-HUB` |
| 14 | `ref-013.jpg` | Marketplace — Device Mockup | S-13 Marketplace home — `MKT-HOME` |
| 15 | `ref-014.jpg` | Product Details — Device Mockup | S-16 Product detail — `MKT-PRODUCT` |
| 16 | `ref-015.jpg` | Create Post — Device Mockup | S-27/S-28 Create capture/composition and edit/publish; exact split needs reconciliation with image 4/5 |
| 17 | `ref-016.jpg` | Messages — Device Mockup | S-33 Conversation list — `MSG-LIST`; S-34 Conversation — `MSG-THREAD` |
| 18 | `ref-017.jpg` | FYNX AI 2.0 Assistant — Device Mockup | S-48 AI Assistant — `AI-ASSISTANT` |

## Asset handling requirements

- Preserve the extracted original screenshot bytes and source order; do not re-create, recolour, crop, retouch or substitute the references.
- Before any image binary is committed, verify the image opens and its SHA-256 matches the extraction manifest generated from the Owner-supplied PDF.
- Do not copy any example user, seller, avatar, message, product, price, rating, order, notification or activity from the reference into the live app.
- The screenshot references are for layout and visual treatment only.
- Repository hosting remains **OPEN**. The extracted JPEGs are available in the current review workspace, not yet in the Git repository. AppJet and future contributors must not be told that they can browse these files from GitHub until the binaries are actually committed.
- The source compilation must be corrected or the missing nine source images supplied before claiming all 27 references are available.

## Mapping gaps requiring reconciliation

1. Groups and Communities reference (image 10) has no clearly corresponding standalone community screen among the 59 contracts.
2. Search Results and Filters (image 11) may overlap the shared universal search contract and Marketplace-specific search. Resolve one canonical route/screen ownership rather than creating duplicate search screens.
3. Image 16 Create Post must be reconciled with the two earlier Create Studio and Media Editing references; retain distinct capture and publish stages if the source flows show distinct screens.
4. Orders and Tracking (image 8) includes order tracking and delivery semantics while the current Phase 1 R1 order screens are gated. Keep the visual mapping, but do not enable gated order/payment actions.

## Related audit

See `P1-004-H-PRIMARY-REFERENCE-SIDE-BY-SIDE-AUDIT.md` for the six primary reference comparison and major visual mismatch findings.
