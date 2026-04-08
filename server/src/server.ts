import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

import db from "./db/connection.js";
import { initializeSchema } from "./db/schema.js";
import { authMiddleware } from "./middleware/auth.js";
import { scenarioMiddleware, resetScenario } from "./middleware/scenario.js";
import listingsRouter from "./routes/listings.js";
import ordersRouter from "./routes/orders.js";
import catalogRouter from "./routes/catalog.js";
import scenarioRouter from "./routes/scenario.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize database
initializeSchema();

const app = express();
const PORT = parseInt(process.env.PORT ?? "4001", 10);

// Middleware
app.use(cors());
app.use(express.json());

// Scenario middleware — applies to API routes only
app.use(scenarioMiddleware);

// Auth middleware — applies to API routes only
app.use("/api", authMiddleware);

// API routes (matching real Alias API path structure)
app.use("/api/v1/listings", listingsRouter);
app.use("/api/v1/orders", ordersRouter);
app.use("/api/v1/catalog", catalogRouter);

// Also support /api/v1/test endpoint (health check, like real Alias API)
app.get("/api/v1/test", (_req, res) => {
  res.json({ status: "ok", service: "mock-alias", timestamp: new Date().toISOString() });
});

// Scenario controller routes
app.use("/__scenario", scenarioRouter);
// Convenience alias: POST /__reset -> same as POST /__scenario/reset
app.post("/__reset", (_req, res) => {
  const scenario = resetScenario();
  db.exec("DELETE FROM listings");
  db.exec("DELETE FROM orders");
  db.exec("DELETE FROM catalog_items");
  console.log("[scenario] Reset: all data cleared, scenario set to happy");
  res.json({ scenario, message: "All data cleared and scenario reset" });
});

// Serve React UI in production (built files)
const uiDistPath = path.resolve(__dirname, "../../ui/dist");
app.use(express.static(uiDistPath));
app.get("{*path}", (req, res, next) => {
  // Don't serve HTML for API or scenario routes
  if (req.path.startsWith("/api") || req.path.startsWith("/__")) {
    next();
    return;
  }
  res.sendFile(path.join(uiDistPath, "index.html"), (err) => {
    if (err) {
      // UI not built yet — return a simple message
      res.status(200).send(`
        <html>
          <body style="font-family: monospace; padding: 40px;">
            <h1>Mock Alias Storefront</h1>
            <p>UI not built yet. Run <code>cd ui && npm run build</code> to build the storefront.</p>
            <p>API is running at <a href="/api/v1/test">/api/v1/test</a></p>
          </body>
        </html>
      `);
    }
  });
});

app.listen(PORT, () => {
  console.log(`\n  Mock Alias Service running on http://localhost:${PORT}`);
  console.log(`  API:        http://localhost:${PORT}/api/v1`);
  console.log(`  Storefront: http://localhost:${PORT}`);
  console.log(`  Scenario:   http://localhost:${PORT}/__scenario\n`);
});
