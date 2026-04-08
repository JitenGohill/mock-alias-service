import type { ListingWithCatalog } from "../hooks/useListings";
import { StatusBadge } from "./StatusBadge";

interface ListingCardProps {
  listing: ListingWithCatalog;
}

function formatPrice(priceCents: number | string): string {
  const cents = typeof priceCents === "string" ? parseInt(priceCents, 10) : priceCents;
  return `$${(cents / 100).toFixed(2)}`;
}

function formatCondition(condition: string): string {
  return condition
    .replace("CONDITION_", "")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function ListingCard({ listing }: ListingCardProps) {
  const catalog = listing.catalog;

  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "20px",
        backgroundColor: "#fff",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        transition: "box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)";
      }}
    >
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: "16px",
              fontWeight: 600,
              color: "#111827",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {catalog?.name ?? `Listing ${listing.id.substring(0, 8)}`}
          </div>
          {catalog?.brand && (
            <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
              {catalog.brand}
              {catalog.colorway && catalog.colorway !== "Unknown" ? ` — ${catalog.colorway}` : ""}
            </div>
          )}
        </div>
        <StatusBadge status={listing.status} />
      </div>

      {/* Details grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "8px",
          fontSize: "13px",
        }}
      >
        <div>
          <span style={{ color: "#6b7280" }}>Price: </span>
          <span style={{ fontWeight: 600, color: "#111827" }}>{formatPrice(listing.price_cents)}</span>
        </div>
        <div>
          <span style={{ color: "#6b7280" }}>Size: </span>
          <span style={{ fontWeight: 600, color: "#111827" }}>US {listing.size}</span>
        </div>
        <div>
          <span style={{ color: "#6b7280" }}>Condition: </span>
          <span style={{ color: "#111827" }}>{formatCondition(listing.condition)}</span>
        </div>
        <div>
          <span style={{ color: "#6b7280" }}>Catalog: </span>
          <span
            style={{ color: "#111827", fontSize: "11px", fontFamily: "monospace" }}
            title={listing.catalog_id}
          >
            {listing.catalog_id.substring(0, 12)}...
          </span>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          fontSize: "11px",
          color: "#9ca3af",
          borderTop: "1px solid #f3f4f6",
          paddingTop: "8px",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>ID: {listing.id.substring(0, 8)}</span>
        <span>{formatDate(listing.created_at)}</span>
      </div>
    </div>
  );
}
