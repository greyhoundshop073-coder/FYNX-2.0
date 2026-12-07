-- DEC-025 isolated synthetic catalogue for TASK-09. Not a production migration.
CREATE SCHEMA IF NOT EXISTS fynx_poc_marketplace;

CREATE TABLE IF NOT EXISTS fynx_poc_marketplace.listings (
  product_id text PRIMARY KEY,
  seller_shop_id text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  status text NOT NULL CHECK (status IN ('ACTIVE', 'UNLISTED', 'DELETED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fynx_poc_marketplace.listing_variants (
  variant_id text PRIMARY KEY,
  product_id text NOT NULL REFERENCES fynx_poc_marketplace.listings(product_id) ON DELETE CASCADE,
  label text NOT NULL,
  sku text NOT NULL,
  price_minor bigint NOT NULL CHECK (price_minor > 0),
  currency char(3) NOT NULL,
  available_stock integer NOT NULL CHECK (available_stock >= 0)
);

CREATE INDEX IF NOT EXISTS fynx_poc_marketplace_active_category_idx
  ON fynx_poc_marketplace.listings (category, created_at DESC)
  WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS fynx_poc_marketplace_variants_product_idx
  ON fynx_poc_marketplace.listing_variants (product_id, variant_id);

INSERT INTO fynx_poc_marketplace.listings
  (product_id, seller_shop_id, title, description, category, status)
VALUES
  ('PRODUCT-A', 'SHOP-A', 'Synthetic blue jacket', 'Synthetic blue jacket listing', 'fashion', 'ACTIVE')
ON CONFLICT (product_id) DO NOTHING;

INSERT INTO fynx_poc_marketplace.listing_variants
  (variant_id, product_id, label, sku, price_minor, currency, available_stock)
VALUES
  ('VARIANT-A-BLUE', 'PRODUCT-A', 'Blue', 'SKU-A-BLUE', 150000, 'NGN', 2),
  ('VARIANT-A-LAST', 'PRODUCT-A', 'Limited edition', 'SKU-A-LAST', 180000, 'NGN', 1)
ON CONFLICT (variant_id) DO NOTHING;
