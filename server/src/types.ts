// =============================================================================
// Type definitions matching the real Alias/GOAT API Zod schemas exactly
// =============================================================================

// Enums
export type AliasCondition =
  | "CONDITION_INVALID"
  | "CONDITION_NEW"
  | "CONDITION_USED"
  | "CONDITION_NEW_WITH_DEFECTS";

export type AliasPackagingCondition =
  | "PACKAGING_CONDITION_INVALID"
  | "PACKAGING_CONDITION_GOOD_CONDITION"
  | "PACKAGING_CONDITION_MISSING_LID"
  | "PACKAGING_CONDITION_BADLY_DAMAGED"
  | "PACKAGING_CONDITION_NO_ORIGINAL_BOX";

export type AliasSizeUnit =
  | "SIZE_UNIT_INVALID"
  | "SIZE_UNIT_US"
  | "SIZE_UNIT_UK"
  | "SIZE_UNIT_IT"
  | "SIZE_UNIT_FR"
  | "SIZE_UNIT_EU"
  | "SIZE_UNIT_JP";

export type AliasListingStatus =
  | "LISTING_STATUS_INVALID"
  | "LISTING_STATUS_ACTIVE"
  | "LISTING_STATUS_INACTIVE"
  | "LISTING_STATUS_SOLD"
  | "LISTING_STATUS_DELETED";

export type AliasListingDefect =
  | "LISTING_DEFECT_INVALID"
  | "LISTING_DEFECT_HAS_ODOR"
  | "LISTING_DEFECT_HAS_DISCOLORATION"
  | "LISTING_DEFECT_HAS_MISSING_INSOLES"
  | "LISTING_DEFECT_HAS_SCUFFS"
  | "LISTING_DEFECT_HAS_TEARS"
  | "LISTING_DEFECT_B_GRADE";

export type AliasOrderStatus =
  | "ORDER_STATUS_INVALID"
  | "ORDER_STATUS_CONFIRMED"
  | "ORDER_STATUS_LABEL_GENERATED"
  | "ORDER_STATUS_IN_TRANSIT"
  | "ORDER_STATUS_COMPLETED"
  | "ORDER_STATUS_CANCELED";

export type AliasFulfillmentStatus =
  | "FULFILLMENT_STATUS_INVALID"
  | "FULFILLMENT_STATUS_SELLER_SHIPPED"
  | "FULFILLMENT_STATUS_IN_TRANSIT"
  | "FULFILLMENT_STATUS_DELIVERED";

export type AliasLabelType = "LABEL_TYPE_INVALID" | "LABEL_TYPE_SHIPPING";

// Listing shape matching AliasListingSchema
export interface AliasListing {
  id: string;
  catalog_id: string;
  condition: AliasCondition;
  packaging_condition: AliasPackagingCondition;
  size: number;
  size_unit: AliasSizeUnit;
  sku?: string;
  consigned?: boolean;
  created_at: string;
  updated_at: string;
  status: AliasListingStatus;
  price_cents: number | string;
  activated_at?: string;
  metadata?: Record<string, unknown>;
  defects?: AliasListingDefect[];
  additional_defects?: string;
}

// Order shape matching AliasOrderSchema
export interface AliasOrder {
  id: string;
  status: AliasOrderStatus;
  fulfillment_status?: AliasFulfillmentStatus;
  catalog_id: string;
  catalog_name?: string;
  catalog_brand?: string;
  catalog_sku?: string;
  size: number;
  price_cents: number | string;
  price_cents_after_take?: number | string;
  sales_channel?: string;
  purchase_order_number?: string;
  listing_id?: string;
  label_type?: AliasLabelType;
  label_url?: string;
  label_tracking_number?: string;
  label_courier?: string;
  sold_at?: string;
  label_generated_at?: string;
  in_transit_at?: string;
  updated_at?: string;
  cancels_at?: string;
  customs_declaration?: {
    commercial_invoice_url?: string;
    declared_customs_value_cents?: number;
  };
  commission_rate?: number | string;
  commission_cents?: number | string;
  seller_fee_cents?: number | string;
}

// Catalog item shape matching AliasCatalogItemSchema
export interface AliasCatalogItem {
  catalog_id: string;
  name: string;
  sku: string;
  brand: string;
  gender: string;
  release_date: string;
  product_category_v2: string;
  product_type: string;
  size_unit: AliasSizeUnit;
  allowed_sizes: Array<{
    display_name: string;
    value: number;
    us_size_equivalent: number;
  }>;
  minimum_listing_price_cents: number | string;
  maximum_listing_price_cents: number | string;
  main_picture_url: string;
  retail_price_cents: number | string;
  colorway: string;
  nickname: string;
  requires_listing_pictures: boolean;
  resellable: boolean;
  requested_pictures: Array<{
    type: string;
    quantity: number | string;
  }>;
}

// Pagination shapes
export interface AliasPagination {
  pagination_token?: string;
  has_more: boolean;
  total_count?: number | string;
}

export interface AliasOrdersPagination {
  next_page_token?: string;
}

// Response shapes
export interface AliasListingResponse {
  listing: AliasListing;
}

export interface AliasSearchListingsResponse {
  listings: AliasListing[];
  pagination: AliasPagination;
}

export interface AliasDeleteListingResponse {
  id: string;
}

export interface AliasSearchOrdersResponse {
  results: AliasOrder[];
  pagination?: AliasOrdersPagination;
}

export interface AliasSearchCatalogResponse {
  catalog_items: AliasCatalogItem[];
  next_pagination_token?: string;
  has_more: boolean;
}

export interface AliasGetCatalogItemResponse {
  catalog_item: AliasCatalogItem;
}

// Error shape matching AliasApiErrorSchema
export interface AliasApiError {
  code: number;
  message: string;
  details?: Array<{ "@type"?: string }>;
}

// Scenario types
export type ScenarioMode =
  | "happy"
  | "rate_limited"
  | "server_error"
  | "slow"
  | "operation_timeout"
  | "not_found";

export interface ScenarioState {
  mode: ScenarioMode;
  delayMs: number;
}
