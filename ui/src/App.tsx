import { useListings } from "./hooks/useListings";
import { ListingGrid } from "./components/ListingGrid";

function App() {
  const { listings, loading, error, refresh } = useListings(5000);

  const activeCt = listings.filter((l) => l.status === "LISTING_STATUS_ACTIVE").length;
  const soldCt = listings.filter((l) => l.status === "LISTING_STATUS_SOLD").length;
  const totalCt = listings.length;

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f9fafb",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      {/* Header */}
      <header
        style={{
          backgroundColor: "#111827",
          color: "#fff",
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700 }}>
            Alias / GOAT
            <span
              style={{
                marginLeft: "10px",
                fontSize: "12px",
                fontWeight: 400,
                backgroundColor: "#374151",
                padding: "3px 8px",
                borderRadius: "4px",
              }}
            >
              Mock Storefront
            </span>
          </h1>
        </div>
        <button
          onClick={refresh}
          style={{
            backgroundColor: "#374151",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 500,
          }}
        >
          Refresh
        </button>
      </header>

      {/* Stats bar */}
      <div
        style={{
          padding: "12px 24px",
          backgroundColor: "#fff",
          borderBottom: "1px solid #e5e7eb",
          display: "flex",
          gap: "24px",
          fontSize: "14px",
        }}
      >
        <div>
          <span style={{ color: "#6b7280" }}>Total: </span>
          <span style={{ fontWeight: 600 }}>{totalCt}</span>
        </div>
        <div>
          <span style={{ color: "#6b7280" }}>Active: </span>
          <span style={{ fontWeight: 600, color: "#166534" }}>{activeCt}</span>
        </div>
        <div>
          <span style={{ color: "#6b7280" }}>Sold: </span>
          <span style={{ fontWeight: 600, color: "#1e40af" }}>{soldCt}</span>
        </div>
        <div style={{ marginLeft: "auto", color: "#9ca3af", fontSize: "12px" }}>
          Auto-refreshes every 5s
        </div>
      </div>

      {/* Main content */}
      <main style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
        {loading && listings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#9ca3af" }}>
            Loading...
          </div>
        ) : error ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "#dc2626",
              backgroundColor: "#fef2f2",
              borderRadius: "8px",
            }}
          >
            Error: {error}
          </div>
        ) : (
          <ListingGrid listings={listings} onRefresh={refresh} />
        )}
      </main>
    </div>
  );
}

export default App;
