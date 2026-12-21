-- P3 Marketplace catalogue foundation. Checkout and fund movement are intentionally absent.
CREATE TABLE marketplace_shops (
  id uuid PRIMARY KEY,
  owner_user_id uuid NOT NULL UNIQUE REFERENCES identity_users(id) ON DELETE CASCADE,
  shop_name varchar(80) NOT NULL,
  slug varchar(90) NOT NULL UNIQUE,
  category_slug varchar(40) NOT NULL,
  description varchar(800) NOT NULL DEFAULT '',
  location varchar(80) NOT NULL DEFAULT '',
  verification_state varchar(16) NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketplace_shops_name_valid CHECK (length(btrim(shop_name)) BETWEEN 2 AND 80),
  CONSTRAINT marketplace_shops_category_valid CHECK (category_slug IN ('fashion','beauty','tech','home-art','food-dining')),
  CONSTRAINT marketplace_shops_verification_valid CHECK (verification_state IN ('pending','verified','rejected'))
);

CREATE TABLE marketplace_products (
  id uuid PRIMARY KEY,
  shop_id uuid NOT NULL REFERENCES marketplace_shops(id) ON DELETE RESTRICT,
  title varchar(120) NOT NULL,
  description varchar(3000) NOT NULL DEFAULT '',
  category_slug varchar(40) NOT NULL,
  price_minor bigint NOT NULL,
  currency char(3) NOT NULL DEFAULT 'NGN',
  condition varchar(16) NOT NULL DEFAULT 'new',
  stock_quantity integer NOT NULL DEFAULT 0,
  media_asset_ids uuid[] NOT NULL DEFAULT '{}',
  status varchar(16) NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT marketplace_products_title_valid CHECK (length(btrim(title)) BETWEEN 2 AND 120),
  CONSTRAINT marketplace_products_description_valid CHECK (length(description) <= 3000),
  CONSTRAINT marketplace_products_category_valid CHECK (category_slug IN ('fashion','beauty','tech','home-art','food-dining')),
  CONSTRAINT marketplace_products_price_valid CHECK (price_minor > 0),
  CONSTRAINT marketplace_products_currency_valid CHECK (currency = 'NGN'),
  CONSTRAINT marketplace_products_condition_valid CHECK (condition IN ('new','used','refurbished')),
  CONSTRAINT marketplace_products_stock_valid CHECK (stock_quantity >= 0),
  CONSTRAINT marketplace_products_media_array CHECK (cardinality(media_asset_ids) <= 8),
  CONSTRAINT marketplace_products_status_valid CHECK (status IN ('draft','published','unlisted','removed')),
  CONSTRAINT marketplace_products_published_media_required CHECK (status <> 'published' OR cardinality(media_asset_ids) > 0)
);

CREATE INDEX marketplace_products_public_category_created_idx
  ON marketplace_products (category_slug, created_at DESC, id DESC)
  WHERE status = 'published';
CREATE INDEX marketplace_products_public_created_idx
  ON marketplace_products (created_at DESC, id DESC)
  WHERE status = 'published';
CREATE INDEX marketplace_products_shop_status_idx
  ON marketplace_products (shop_id, status, updated_at DESC);
