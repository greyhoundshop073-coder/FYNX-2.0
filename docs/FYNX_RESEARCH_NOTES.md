# FYNX 2.0 — External UX and Platform Research Notes
Date: 2026-12-06
Status: Research inputs; apply only where they fit FYNX product goals.

## 1. Marketplace discovery and filtering — Baymard Institute
Sources:
- Product Listing Page UX: https://baymard.com/blog/product-listing-page-plp
- Product List & Filtering Research: https://baymard.com/research/ecommerce-product-lists
- Product Listing Information: https://baymard.com/research-articles/product-listing-information
- Product List UX 2025: https://baymard.com/research-articles/current-state-product-list-and-filtering
- Product Page UX 2026: https://baymard.com/research-articles/current-state-ecommerce-product-page-ux
- Filter UI: https://baymard.com/blog/ecommerce-filter-ui

Research implications for FYNX:
- Product lists should make scanning and comparison quick; product cards need enough essential information to judge relevance without opening every listing.
- Category-specific filters are important; a generic filter list will not serve electronics, fashion, vehicles, home goods and services equally.
- Applied filters should remain visible and removable; multi-select and result feedback reduce uncertainty.
- On mobile, an explicit apply/show-results action can avoid disorienting repeated refreshes while users configure several filters.
- Variants should not create unnecessary duplicate product cards.
- Product detail pages should expose critical choices and variant availability clearly.

These findings inform the acceptance requirements in FYNX_MARKETPLACE_PRODUCT_EXPERIENCE.md. They are not a reason to copy a competitor's interface.

## 2. Adaptive navigation and layouts — Android Developers
Sources:
- Adaptive Material guidance: https://developer.android.com/codelabs/adaptive-material-guidance
- Responsive navigation: https://developer.android.com/develop/ui/views/layout/build-responsive-navigation
- Window size classes: https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes

Research implications for FYNX:
- Layout should respond to available window width/height, not a phone brand or one fixed pixel size.
- Compact, medium and expanded classes help determine navigation and pane patterns.
- Bottom navigation can suit compact widths; rails/drawers may suit wider windows depending on item count and ergonomics.
- Layouts must remain flexible between breakpoints and respond when rotation, split-screen or fold state changes.
- System bars, navigation regions and content regions must be designed together.

## 3. Application to FYNX
- Use these references as quality criteria, not templates.
- Keep FYNX mirror-glass styling restrained so text, product imagery and actions remain clear.
- Test navigation models using actual task completion: find product, contact seller, manage shop, create post, open messages, access profile and wallet.
- Record the reference and the exact design decision it informs in the decision log when a decision is finalized.
