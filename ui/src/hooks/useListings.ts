import { useState, useEffect, useCallback } from "react";

interface AliasListing {
  id: string;
  catalog_id: string;
  condition: string;
  packaging_condition: string;
  size: number;
  size_unit: string;
  status: string;
  price_cents: number | string;
  created_at: string;
  updated_at: string;
  activated_at?: string;
  metadata?: Record<string, unknown>;
  defects?: string[];
}

interface CatalogInfo {
  name: string;
  brand: string;
  main_picture_url: string;
  colorway: string;
  nickname: string;
}

export interface ListingWithCatalog extends AliasListing {
  catalog?: CatalogInfo;
}

interface UseListingsResult {
  listings: ListingWithCatalog[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useListings(pollIntervalMs = 5000): UseListingsResult {
  const [listings, setListings] = useState<ListingWithCatalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/listings?page_size=100");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rawListings: AliasListing[] = data.listings ?? [];

      // Fetch catalog info for each unique catalog_id
      const catalogIds = [...new Set(rawListings.map((l) => l.catalog_id))];
      const catalogMap = new Map<string, CatalogInfo>();

      await Promise.all(
        catalogIds.map(async (id) => {
          try {
            const catRes = await fetch(`/api/v1/catalog/${encodeURIComponent(id)}`);
            if (catRes.ok) {
              const catData = await catRes.json();
              if (catData.catalog_item) {
                catalogMap.set(id, {
                  name: catData.catalog_item.name,
                  brand: catData.catalog_item.brand,
                  main_picture_url: catData.catalog_item.main_picture_url,
                  colorway: catData.catalog_item.colorway,
                  nickname: catData.catalog_item.nickname,
                });
              }
            }
          } catch {
            // Catalog lookup is best-effort
          }
        }),
      );

      const enriched: ListingWithCatalog[] = rawListings.map((listing) => ({
        ...listing,
        catalog: catalogMap.get(listing.catalog_id),
      }));

      setListings(enriched);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
    const interval = setInterval(fetchListings, pollIntervalMs);
    return () => clearInterval(interval);
  }, [fetchListings, pollIntervalMs]);

  return { listings, loading, error, refresh: fetchListings };
}
