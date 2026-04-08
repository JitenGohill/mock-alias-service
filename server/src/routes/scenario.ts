import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db/connection.js";
import { getScenario, setScenario, resetScenario } from "../middleware/scenario.js";

const router = Router();

// =============================================================================
// GET /__scenario — Get current scenario state
// =============================================================================

router.get("/", (_req, res) => {
  res.json(getScenario());
});

// =============================================================================
// POST /__scenario — Set scenario mode
// Body: { mode: "happy" | "rate_limited" | "server_error" | "slow" | "not_found", delayMs?: number }
// =============================================================================

router.post("/", (req, res) => {
  const { mode, delayMs } = req.body;
  const updated = setScenario({ mode, delayMs });
  console.log(`[scenario] Mode set to: ${updated.mode} (delay: ${updated.delayMs}ms)`);
  res.json(updated);
});

// =============================================================================
// POST /__reset — Reset scenario and clear all data
// =============================================================================

router.post("/reset", (_req, res) => {
  const scenario = resetScenario();

  db.exec("DELETE FROM listings");
  db.exec("DELETE FROM orders");
  db.exec("DELETE FROM catalog_items");

  console.log("[scenario] Reset: all data cleared, scenario set to happy");
  res.json({ scenario, message: "All data cleared and scenario reset" });
});

// =============================================================================
// POST /__seed/order — Seed an order for a listing (for testing detect-sales)
// Body: { listing_id, catalog_id, size, price_cents, status? }
// =============================================================================

router.post("/seed/order", (req, res) => {
  const {
    listing_id,
    catalog_id,
    size,
    price_cents,
    status = "ORDER_STATUS_CONFIRMED",
  } = req.body;

  if (!listing_id || !catalog_id || !size || !price_cents) {
    res.status(400).json({ error: "Missing required fields: listing_id, catalog_id, size, price_cents" });
    return;
  }

  const id = uuidv4();
  const now = new Date().toISOString();

  // Look up catalog details
  const catalog = db.prepare("SELECT name, brand, sku FROM catalog_items WHERE catalog_id = ?")
    .get(catalog_id) as Record<string, unknown> | undefined;

  db.prepare(`
    INSERT INTO orders (
      id, status, catalog_id, catalog_name, catalog_brand, catalog_sku,
      size, price_cents, listing_id, sold_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, status, catalog_id,
    catalog?.name ?? null, catalog?.brand ?? null, catalog?.sku ?? null,
    size, price_cents, listing_id, now, now,
  );

  // Also mark the listing as sold
  db.prepare("UPDATE listings SET status = 'LISTING_STATUS_SOLD', updated_at = ? WHERE id = ?")
    .run(now, listing_id);

  console.log(`[seed] Created order ${id} for listing ${listing_id}`);
  res.status(201).json({ id, listing_id, status });
});

export default router;
