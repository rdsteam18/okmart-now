import type {
  CancellationRequestRecord,
  OrderDateFilter,
  OrderEventRecord,
  OrderFilterCategory,
  OrderInvoiceRecord,
  OrderRecord,
  ReturnRequestItemInput,
  ReturnRequestRecord,
  SubstitutionProposal,
} from "./types";

/**
 * Future B4 REST API Contracts for Orders, Tracking, Invoices, Returns & Wishlist (`/api/v1/account/*`).
 *
 * Security & Enforcement Rules (B4):
 * - Every endpoint requires a verified server Better Auth customer session.
 * - Order ownership (`order.customerId === session.customerId`) must be checked server-side.
 * - Mutations (cancellation, return, substitution response) require Zod validation and an idempotency key.
 * - Historical invoices, refunds, and order state transitions execute server-side in PostgreSQL transactions.
 */

export interface ListOrdersRequest {
  query?: string;
  category?: OrderFilterCategory;
  dateFilter?: OrderDateFilter;
  page: number;
  pageSize: number;
}

export interface ListOrdersResponse {
  orders: OrderRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface GetOrderDetailsResponse {
  order: OrderRecord;
}

export interface GetOrderTrackingResponse {
  orderId: string;
  orderReference: string;
  events: OrderEventRecord[];
  lastUpdatedLabel: string;
}

export interface GetOrderInvoiceResponse {
  invoice: OrderInvoiceRecord;
}

export interface RequestInvoiceEmailRequest {
  orderId: string;
}

export interface RequestCancellationRequest {
  orderId: string;
  reasonCode: string;
  note?: string;
  idempotencyKey: string;
}

export interface RequestCancellationResponse {
  cancellationRequest: CancellationRequestRecord;
}

export interface RequestReturnRequest {
  orderId: string;
  items: ReturnRequestItemInput[];
  customerNote?: string;
  idempotencyKey: string;
}

export interface RequestReturnResponse {
  returnRequest: ReturnRequestRecord;
}

export interface RespondSubstitutionRequest {
  orderId: string;
  substitutionId: string;
  decision: "approved" | "rejected";
  idempotencyKey: string;
}

export interface RespondSubstitutionResponse {
  substitution: SubstitutionProposal;
}

export interface WishlistSyncRequest {
  productIds: string[];
}

export interface WishlistSyncResponse {
  productIds: string[];
}
