import { Router } from "express";
import db from "../db/connection.js";
import type {
  AliasOrder,
  AliasSearchOrdersResponse,
} from "../types.js";

const router = Router();

// =============================================================================
// Helper: Convert a DB row to the AliasOrder response shape
// =============================================================================

function rowToOrder(row: Record<string, unknown>): AliasOrder {
  return {
    id: row.id as string,
    status: row.status as AliasOrder["status"],
    fulfillment_status: row.fulfillment_status as AliasOrder["fulfillment_status"],
    catalog_id: row.catalog_id as string,
    catalog_name: row.catalog_name as string | undefined,
    catalog_brand: row.catalog_brand as string | undefined,
    catalog_sku: row.catalog_sku as string | undefined,
    size: row.size as number,
    price_cents: row.price_cents as number,
    price_cents_after_take: row.price_cents_after_take as number | undefined,
    sales_channel: row.sales_channel as string | undefined,
    purchase_order_number: row.purchase_order_number as string | undefined,
    listing_id: row.listing_id as string | undefined,
    label_type: row.label_type as AliasOrder["label_type"],
    label_url: row.label_url as string | undefined,
    label_tracking_number: row.label_tracking_number as string | undefined,
    label_courier: row.label_courier as string | undefined,
    sold_at: row.sold_at as string | undefined,
    label_generated_at: row.label_generated_at as string | undefined,
    in_transit_at: row.in_transit_at as string | undefined,
    updated_at: row.updated_at as string | undefined,
    cancels_at: row.cancels_at as string | undefined,
    commission_rate: row.commission_rate as number | undefined,
    commission_cents: row.commission_cents as number | undefined,
    seller_fee_cents: row.seller_fee_cents as number | undefined,
  };
}

// =============================================================================
// GET /api/v1/orders — Search orders (uses next_page_token pagination)
// =============================================================================

router.get("/", (req, res) => {
  const pageSize = Math.min(parseInt(req.query.page_size as string, 10) || 25, 100);
  const paginationToken = req.query.pagination_token as string | undefined;

  let offset = 0;
  if (paginationToken) {
    offset = parseInt(Buffer.from(paginationToken, "base64").toString("utf-8"), 10) || 0;
  }

  const totalRow = db.prepare("SELECT COUNT(*) as count FROM orders").get() as { count: number };
  const total = totalRow.count;

  const rows = db.prepare(`
    SELECT * FROM orders
    ORDER BY sold_at DESC
    LIMIT ? OFFSET ?
  `).all(pageSize, offset) as Record<string, unknown>[];

  const orders = rows.map(rowToOrder);
  const hasMore = offset + pageSize < total;
  const nextToken = hasMore
    ? Buffer.from(String(offset + pageSize)).toString("base64")
    : undefined;

  // Alias orders use different pagination shape: next_page_token instead of has_more + pagination_token
  const response: AliasSearchOrdersResponse = {
    results: orders,
    pagination: nextToken ? { next_page_token: nextToken } : undefined,
  };

  res.status(200).json(response);
});

export default router;
