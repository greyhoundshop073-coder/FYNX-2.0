# P1-004-I — Reference screenshot extraction inventory

**Phase:** Phase 1 — Product Blueprint and Architecture Lock  
**Task:** FYNX-P1-004  
**Status:** PARTIAL — 18 source screenshots extracted and SHA-256 recorded; repository binary hosting and nine-image discrepancy remain open  
**Source:** Project Owner-supplied `FYNX 2.0 Reference Images Compilation & Visual Specification.pdf` (38 pages)

## Source package discrepancy

The PDF cover and introduction say 27 reference images. Direct inspection with Poppler `pdfimages -list` finds exactly 18 embedded portrait JPEG screenshots, each 756 × 1344 pixels. The PDF pages contain 18 filename records and 18 embedded screenshot objects. The missing nine are not present as extractable screenshot assets in this copy. This is a source-package discrepancy, not a completed 27-image delivery.

## Extraction verification

On 2026-12-10, the source PDF was materialized from the Owner's Library and the original JPEG streams were extracted with `pdfimages -j`. All 18 files were checked with `file`/image decoding and SHA-256. The hashes below identify the exact extracted bytes; they are not hashes of recompressed or edited images.

| Extracted image | SHA-256 |
|---|---|
| `ref-000.jpg` | `8590688769f5d1439e010e5e1c7fcec2aca3971a54168551e8828b0c2f00af73` |
| `ref-001.jpg` | `2a44a0091cc7ed924ec4a29e4f74425aac7990ced3d1824e1ea7cebd0722994b` |
| `ref-002.jpg` | `a0f4ea1078159c47e8b9beeb73432b703aae877fcb0f7ce7baf7f1c78a5d8591` |
| `ref-003.jpg` | `f722a8b67182360824ae4c310fa9ed934a8da050c3ef32b3a0758da4e1c86803` |
| `ref-004.jpg` | `d1d3981aa9a2ba4ce33c0497dc34754fffff174ca1b385a1af2146547570d24b` |
| `ref-005.jpg` | `9a063fd87d4ffb41ae090b500804e4c1b81fe1da923b0ae61443b5dc66bd3d4c` |
| `ref-006.jpg` | `63964db821802e2fadde8b2babfa765f8fc8a017d44e039c19277985c55ff68a` |
| `ref-007.jpg` | `914d972632dae355d215d32b0ca5c0d7b95187b8d831a166270d1368013898ee` |
| `ref-008.jpg` | `02fda3012890fd9d19566c6f479c168959e47eee4995b2e3f6c39b482c5241a6` |
| `ref-009.jpg` | `f1c6d1ad3b85f284583df5180d13ec2ce9f52c4fc741375db37d32fc74fa46b3` |
| `ref-010.jpg` | `25e3f1d4e5bbc359187ed8339c7776beaae520908b827e0e1b064f48715d1343` |
| `ref-011.jpg` | `c880bedf21d3c8e8cd29956a2c851ea79e24aae6c1102096dbd581cb6633d6fc` |
| `ref-012.jpg` | `fb688f6989fa3614da7473c34e4a975b2893f977addaaeace8195968debbc4ac` |
| `ref-013.jpg` | `2632c742c8a608a80eba633599d7a7c5bc7ab50931955ea0b14d8b93fcfc1ca6` |
| `ref-014.jpg` | `c8fa98d5768eb02a713d2ffda03db4639c12c12cd97c779730039f100ce8c97f` |
| `ref-015.jpg` | `7c9e1d76ca1cef335548f897009e01b39a823403efabb8b3d90eb9bd70126337` |
| `ref-016.jpg` | `8dd83e8c9cd88393f38323f6d7bcd7284f363f86b2da65df369135372f57a503` |
| `ref-017.jpg` | `20e7b0582b163db5ff016b17281759f59af682ebea1d010c5ffc8f58ad1bb287` |

## Extracted screenshot inventory and canonical screen mapping

The sequence follows the source PDF's numbered headings. The `ref-NNN.jpg` labels are extraction-order identifiers only; they do not rename or replace the original reference assets.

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
| 10 | `ref-009.jpg` | Groups and Communities | Group/community capabilities must be mapped to the existing messaging/group contract; do not invent a new standalone product area without a product decision. |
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
- Do not copy any example user, seller, avatar, message, product, price, rating, order, notification or activity from the reference into the live app.
- The screenshots are for layout, positioning, spacing, hierarchy, proportions and visual treatment only.
- **Repository binary hosting remains OPEN.** The exact image bytes were extracted and checksummed in the review workspace, but have not yet been committed as GitHub binary assets. Contributors must not be told they can browse them in the repository.
- Correct the source compilation or supply the missing nine screenshots before claiming all 27 references are available.

## Mapping gaps requiring reconciliation

1. Groups and Communities (image 10): reconcile with the existing group-chat/community capability and route ownership; do not silently omit it or add a new bottom tab.
2. Search Results and Filters (image 11): reconcile shared universal search with Marketplace search; retain one canonical search entry and clearly scoped result types rather than duplicate search products.
3. Create Post (image 16): reconcile with the separate Create Studio and Media Editing references; retain distinct capture and edit/publish stages if their flows are distinct.
4. Orders and Tracking (image 8): preserve the reference mapping, but keep order/payment/tracking actions gated until the relevant approvals and backend contracts exist.
5. Seller Centre Entry (image 2): it is a Marketplace entry/overview, not a new bottom navigation destination.

## Acceptance boundary

The six reference-oriented browser compositions are structural approximations, not pixel-perfect final UI. CI proves the 59-screen browser catalogue and its assertions render; it does not prove pixel-level visual fidelity or native implementation. P1-004 remains PARTIAL pending repository-hosted source images, reconciliation of the missing nine images, full mapping, and design-owner review. Native/device and screen-reader acceptance remain separate gates.

## Related audit

See `P1-004-H-PRIMARY-REFERENCE-SIDE-BY-SIDE-AUDIT.md` for the six primary reference comparison and major visual mismatch findings.
