import { Router } from "express";
import db from "../db/connection.js";
import type {
  AliasCatalogItem,
  AliasSearchCatalogResponse,
  AliasGetCatalogItemResponse,
  AliasApiError,
} from "../types.js";

const router = Router();

// =============================================================================
// Helper: Convert a DB row to the AliasCatalogItem response shape
// =============================================================================

function rowToCatalogItem(row: Record<string, unknown>): AliasCatalogItem {
  return {
    catalog_id: row.catalog_id as string,
    name: row.name as string,
    sku: row.sku as string,
    brand: row.brand as string,
    gender: row.gender as string,
    release_date: row.release_date as string,
    product_category_v2: row.product_category_v2 as string,
    product_type: row.product_type as string,
    size_unit: row.size_unit as AliasCatalogItem["size_unit"],
    allowed_sizes: JSON.parse((row.allowed_sizes as string) || "[]"),
    minimum_listing_price_cents: row.minimum_listing_price_cents as number,
    maximum_listing_price_cents: row.maximum_listing_price_cents as number,
    main_picture_url: row.main_picture_url as string,
    retail_price_cents: row.retail_price_cents as number,
    colorway: row.colorway as string,
    nickname: row.nickname as string,
    requires_listing_pictures: row.requires_listing_pictures === 1,
    resellable: row.resellable === 1,
    requested_pictures: JSON.parse((row.requested_pictures as string) || "[]"),
  };
}

// =============================================================================
// GET /api/v1/catalog — Search catalog
// Uses next_pagination_token + has_more pagination
// =============================================================================

router.get("/", (req, res) => {
  const query = req.query.query as string | undefined;
  const limit = Math.min(parseInt(req.query.limit as string, 10) || 25, 100);
  const paginationToken = req.query.pagination_token as string | undefined;

  let offset = 0;
  if (paginationToken) {
    offset = parseInt(Buffer.from(paginationToken, "base64").toString("utf-8"), 10) || 0;
  }

  let whereClause = "";
  const params: unknown[] = [];

  if (query) {
    whereClause = "WHERE name LIKE ? OR sku LIKE ? OR brand LIKE ?";
    const pattern = `%${query}%`;
    params.push(pattern, pattern, pattern);
  }

  const totalRow = db.prepare(`SELECT COUNT(*) as count FROM catalog_items ${whereClause}`).get(...params) as { count: number };
  const total = totalRow.count;

  const rows = db.prepare(`
    SELECT * FROM catalog_items
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset) as Record<string, unknown>[];

  const catalogItems = rows.map(rowToCatalogItem);
  const hasMore = offset + limit < total;
  const nextToken = hasMore
    ? Buffer.from(String(offset + limit)).toString("base64")
    : undefined;

  const response: AliasSearchCatalogResponse = {
    catalog_items: catalogItems,
    has_more: hasMore,
    next_pagination_token: nextToken,
  };

  res.status(200).json(response);
});

// =============================================================================
// GET /api/v1/catalog/:id — Get a single catalog item
// =============================================================================

router.get("/:id", (req, res) => {
  const { id } = req.params;

  const row = db.prepare("SELECT * FROM catalog_items WHERE catalog_id = ?").get(id) as Record<string, unknown> | undefined;

  if (!row) {
    const error: AliasApiError = { code: 404, message: `Catalog item ${id} not found` };
    res.status(404).json(error);
    return;
  }

  const response: AliasGetCatalogItemResponse = {
    catalog_item: rowToCatalogItem(row),
  };

  res.status(200).json(response);
});

export default router;
