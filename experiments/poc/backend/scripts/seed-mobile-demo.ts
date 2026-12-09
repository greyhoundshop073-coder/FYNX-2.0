import { Pool } from 'pg';
import { applyMigrations, defaultSchemas } from '../src/migrations';

function quotedSchema(name: string): string {
  if (!/^[a-z0-9_]{1,48}$/.test(name)) {
    throw new Error('Invalid POC schema name');
  }
  return `"${name}"`;
}

async function main(): Promise<void> {
  if (
    process.env.POC_MODE !== 'true' ||
    process.env.POC_ALLOW_DEMO_SEED !== 'true' ||
    !process.env.DATABASE_URL
  ) {
    throw new Error(
      'Refusing demo seed: set POC_MODE=true, POC_ALLOW_DEMO_SEED=true and DATABASE_URL for an isolated POC database',
    );
  }

  const schemas = defaultSchemas();
  const messaging = quotedSchema(schemas.messaging);
  const marketplace = quotedSchema(schemas.marketplace);
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });

  try {
    await applyMigrations(pool);

    await pool.query(
      `INSERT INTO ${messaging}.conversations (id)
       VALUES ('CONVO-A')
       ON CONFLICT (id) DO NOTHING`,
    );
    await pool.query(
      `INSERT INTO ${messaging}.conversation_members (conversation_id, user_id, active)
       VALUES ('CONVO-A', 'user-a', true), ('CONVO-A', 'user-b', true)
       ON CONFLICT (conversation_id, user_id)
       DO UPDATE SET active = true`,
    );

    // USER-A is the synthetic seller/shop owner; USER-B is the synthetic buyer.
    await pool.query(
      `INSERT INTO public.fynx_poc_shop_memberships
         (shop_id, user_id, role, active)
       VALUES ('SHOP-A', 'user-a', 'OWNER', true)
       ON CONFLICT (shop_id, user_id)
       DO UPDATE SET role = EXCLUDED.role, active = true`,
    );

    await pool.query(
      `INSERT INTO ${marketplace}.listings
         (product_id, seller_shop_id, title, description, category, status)
       VALUES (
         'PRODUCT-A', 'SHOP-A', 'Synthetic blue jacket',
         'Synthetic Phase 0 product fixture', 'fashion', 'ACTIVE'
       )
       ON CONFLICT (product_id) DO UPDATE
       SET seller_shop_id = EXCLUDED.seller_shop_id,
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           category = EXCLUDED.category,
           status = 'ACTIVE'`,
    );
    await pool.query(
      `INSERT INTO ${marketplace}.listing_variants
         (variant_id, product_id, label, sku, price_minor, currency, available_stock)
       VALUES
         ('VARIANT-A-BLUE', 'PRODUCT-A', 'Blue', 'SKU-A-BLUE', 150000, 'NGN', 2),
         ('VARIANT-A-LAST', 'PRODUCT-A', 'Limited edition', 'SKU-A-LAST', 180000, 'NGN', 1)
       ON CONFLICT (variant_id) DO UPDATE
       SET product_id = EXCLUDED.product_id,
           label = EXCLUDED.label,
           sku = EXCLUDED.sku,
           price_minor = EXCLUDED.price_minor,
           currency = EXCLUDED.currency,
           available_stock = EXCLUDED.available_stock`,
    );

    process.stdout.write(
      'Seeded isolated synthetic POC fixtures: CONVO-A, USER-A/USER-B, SHOP-A and PRODUCT-A. No customer data was used.\n',
    );
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'unknown error';
  process.stderr.write(`POC demo seed failed: ${message}\n`);
  process.exitCode = 1;
});
