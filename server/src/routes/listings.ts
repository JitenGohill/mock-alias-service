import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db/connection.js";
import type {
  AliasListing,
  AliasListingResponse,
  AliasSearchListingsResponse,
  AliasDeleteListingResponse,
  AliasApiError,
} from "../types.js";

const router = Router();

// =============================================================================
// Helper: Convert a DB row to the AliasListing response shape
// =============================================================================

function rowToListing(row: Record<string, unknown>): AliasListing {
  return {
    id: row.id as string,
    catalog_id: row.catalog_id as string,
    condition: row.condition as AliasListing["condition"],
    packaging_condition: row.packaging_condition as AliasListing["packaging_condition"],
    size: row.size as number,
    size_unit: row.size_unit as AliasListing["size_unit"],
    sku: row.sku as string | undefined,
    consigned: row.consigned === 1,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    status: row.status as AliasListing["status"],
    price_cents: row.price_cents as number,
    activated_at: row.activated_at as string | undefined,
    metadata: row.metadata ? JSON.parse(row.metadata as string) : undefined,
    defects: row.defects ? JSON.parse(row.defects as string) : undefined,
    additional_defects: row.additional_defects as string | undefined,
  };
}

// =============================================================================
// POST /api/v1/listings — Create a listing
// Real Alias API takes params via query string, not JSON body
// =============================================================================

router.post("/", (req, res) => {
  const q = req.query;

  const catalog_id = q.catalog_id as string;
  const price_cents = q.price_cents as string;
  const condition = (q.condition as string) || "CONDITION_NEW";
  const packaging_condition = (q.packaging_condition as string) || "PACKAGING_CONDITION_GOOD_CONDITION";
  const size = q.size as string;
  const size_unit = (q.size_unit as string) || "SIZE_UNIT_US";
  const activate = q.activate === "true";
  const metadata = q.metadata as string | undefined;
  const defects = q.defects as string | undefined;
  const additional_defects = q.additional_defects as string | undefined;

  // Validate required fields
  if (!catalog_id || !price_cents || !size) {
    const error: AliasApiError = {
      code: 400,
      message: "Missing required fields: catalog_id, price_cents, size",
    };
    res.status(400).json(error);
    return;
  }

  const id = uuidv4();
  const now = new Date().toISOString();
  const priceCentsNum = parseInt(price_cents, 10);
  const sizeNum = parseFloat(size);

  if (isNaN(priceCentsNum) || isNaN(sizeNum)) {
    const error: AliasApiError = {
      code: 400,
      message: "price_cents and size must be valid numbers",
    };
    res.status(400).json(error);
    return;
  }

  const status = activate ? "LISTING_STATUS_ACTIVE" : "LISTING_STATUS_INACTIVE";
  const activated_at = activate ? now : null;

  const stmt = db.prepare(`
    INSERT INTO listings (
      id, catalog_id, condition, packaging_condition, size, size_unit,
      created_at, updated_at, status, price_cents, activated_at,
      metadata, defects, additional_defects
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id, catalog_id, condition, packaging_condition, sizeNum, size_unit,
    now, now, status, priceCentsNum, activated_at,
    metadata ? metadata : null,
    defects ? defects : null,
    additional_defects ?? null,
  );

  // Auto-create a catalog item if one doesn't exist (convenience for testing)
  const existingCatalog = db.prepare("SELECT catalog_id FROM catalog_items WHERE catalog_id = ?").get(catalog_id);
  if (!existingCatalog) {
    const catalogStmt = db.prepare(`
      INSERT INTO catalog_items (catalog_id, name, sku, brand, main_picture_url, nickname, colorway)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    catalogStmt.run(
      catalog_id,
      `Sneaker ${catalog_id.substring(0, 8)}`,
      catalog_id,
      "Unknown Brand",
      "",
      catalog_id.substring(0, 8),
      "Unknown",
    );
  }

  const row = db.prepare("SELECT * FROM listings WHERE id = ?").get(id) as Record<string, unknown>;
  const listing = rowToListing(row);

  const response: AliasListingResponse = { listing };
  console.log(`[listings] Created listing ${id} for catalog ${catalog_id} at ${priceCentsNum} cents`);
  res.status(200).json(response);
});

// =============================================================================
// GET /api/v1/listings — Search listings
// =============================================================================

router.get("/", (req, res) => {
  const pageSize = Math.min(parseInt(req.query.page_size as string, 10) || 25, 100);
  const paginationToken = req.query.pagination_token as string | undefined;

  let offset = 0;
  if (paginationToken) {
    offset = parseInt(Buffer.from(paginationToken, "base64").toString("utf-8"), 10) || 0;
  }

  const totalRow = db.prepare("SELECT COUNT(*) as count FROM listings WHERE status != 'LISTING_STATUS_DELETED'").get() as { count: number };
  const total = totalRow.count;

  const rows = db.prepare(`
    SELECT * FROM listings
    WHERE status != 'LISTING_STATUS_DELETED'
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(pageSize, offset) as Record<string, unknown>[];

  const listings = rows.map(rowToListing);
  const hasMore = offset + pageSize < total;
  const nextToken = hasMore
    ? Buffer.from(String(offset + pageSize)).toString("base64")
    : undefined;

  const response: AliasSearchListingsResponse = {
    listings,
    pagination: {
      has_more: hasMore,
      pagination_token: nextToken,
      total_count: total,
    },
  };

  res.status(200).json(response);
});

// =============================================================================
// POST /api/v1/listings/:id — Update a listing
// =============================================================================

router.post("/:id", (req, res) => {
  const { id } = req.params;
  const q = req.query;

  const existing = db.prepare("SELECT * FROM listings WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    const error: AliasApiError = { code: 404, message: `Listing ${id} not found` };
    res.status(404).json(error);
    return;
  }

  const updates: string[] = [];
  const values: unknown[] = [];

  if (q.price_cents) {
    updates.push("price_cents = ?");
    values.push(parseInt(q.price_cents as string, 10));
  }
  if (q.catalog_id) {
    updates.push("catalog_id = ?");
    values.push(q.catalog_id);
  }
  if (q.size) {
    updates.push("size = ?");
    values.push(parseFloat(q.size as string));
  }
  if (q.size_unit) {
    updates.push("size_unit = ?");
    values.push(q.size_unit);
  }

  if (updates.length === 0) {
    const listing = rowToListing(existing);
    const response: AliasListingResponse = { listing };
    res.status(200).json(response);
    return;
  }

  updates.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);

  db.prepare(`UPDATE listings SET ${updates.join(", ")} WHERE id = ?`).run(...values);

  const row = db.prepare("SELECT * FROM listings WHERE id = ?").get(id) as Record<string, unknown>;
  const listing = rowToListing(row);

  const response: AliasListingResponse = { listing };
  console.log(`[listings] Updated listing ${id}`);
  res.status(200).json(response);
});

// =============================================================================
// DELETE /api/v1/listings/:id — Delete (soft) a listing
// =============================================================================

router.delete("/:id", (req, res) => {
  const { id } = req.params;

  const existing = db.prepare("SELECT * FROM listings WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    const error: AliasApiError = { code: 404, message: `Listing ${id} not found` };
    res.status(404).json(error);
    return;
  }

  db.prepare("UPDATE listings SET status = 'LISTING_STATUS_DELETED', updated_at = ? WHERE id = ?")
    .run(new Date().toISOString(), id);

  const response: AliasDeleteListingResponse = { id };
  console.log(`[listings] Deleted listing ${id}`);
  res.status(200).json(response);
});

export default router;
