import db from "./connection.js";

export function initializeSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS catalog_items (
      catalog_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT NOT NULL,
      brand TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT 'men',
      release_date TEXT NOT NULL DEFAULT '2024-01-01',
      product_category_v2 TEXT NOT NULL DEFAULT 'sneakers',
      product_type TEXT NOT NULL DEFAULT 'sneakers',
      size_unit TEXT NOT NULL DEFAULT 'SIZE_UNIT_US',
      allowed_sizes TEXT NOT NULL DEFAULT '[]',
      minimum_listing_price_cents INTEGER NOT NULL DEFAULT 5000,
      maximum_listing_price_cents INTEGER NOT NULL DEFAULT 1000000,
      main_picture_url TEXT NOT NULL DEFAULT '',
      retail_price_cents INTEGER NOT NULL DEFAULT 0,
      colorway TEXT NOT NULL DEFAULT '',
      nickname TEXT NOT NULL DEFAULT '',
      requires_listing_pictures INTEGER NOT NULL DEFAULT 0,
      resellable INTEGER NOT NULL DEFAULT 1,
      requested_pictures TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      catalog_id TEXT NOT NULL,
      condition TEXT NOT NULL DEFAULT 'CONDITION_NEW',
      packaging_condition TEXT NOT NULL DEFAULT 'PACKAGING_CONDITION_GOOD_CONDITION',
      size REAL NOT NULL,
      size_unit TEXT NOT NULL DEFAULT 'SIZE_UNIT_US',
      sku TEXT,
      consigned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      status TEXT NOT NULL DEFAULT 'LISTING_STATUS_ACTIVE',
      price_cents INTEGER NOT NULL,
      activated_at TEXT,
      metadata TEXT,
      defects TEXT,
      additional_defects TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_listings_catalog_id ON listings(catalog_id);
    CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'ORDER_STATUS_CONFIRMED',
      fulfillment_status TEXT,
      catalog_id TEXT NOT NULL,
      catalog_name TEXT,
      catalog_brand TEXT,
      catalog_sku TEXT,
      size REAL NOT NULL,
      price_cents INTEGER NOT NULL,
      price_cents_after_take INTEGER,
      sales_channel TEXT DEFAULT 'alias',
      purchase_order_number TEXT,
      listing_id TEXT,
      label_type TEXT,
      label_url TEXT,
      label_tracking_number TEXT,
      label_courier TEXT,
      sold_at TEXT DEFAULT (datetime('now')),
      label_generated_at TEXT,
      in_transit_at TEXT,
      updated_at TEXT DEFAULT (datetime('now')),
      cancels_at TEXT,
      commission_rate REAL,
      commission_cents INTEGER,
      seller_fee_cents INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_orders_listing_id ON orders(listing_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  `);
}
