import type { ListingWithCatalog } from "../hooks/useListings";
import { ListingCard } from "./ListingCard";

interface ListingGridProps {
  listings: ListingWithCatalog[];
  onRefresh: () => void;
}

export function ListingGrid({ listings, onRefresh }: ListingGridProps) {
  const liveListings = listings.filter((listing) => listing.status === "LISTING_STATUS_ACTIVE");

  if (liveListings.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "60px 20px",
          color: "#9ca3af",
        }}
      >
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>{ }</div>
        <div style={{ fontSize: "18px", fontWeight: 500 }}>No listings yet</div>
        <div style={{ fontSize: "14px", marginTop: "8px" }}>
          Listings will appear here when created via the cross-listing app
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: "16px",
      }}
    >
      {liveListings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} onRefresh={onRefresh} />
      ))}
    </div>
  );
}
