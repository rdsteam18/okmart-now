import type {
  KhataAccountRecord,
  KhataLedgerTransaction,
  KhataRepaymentMethodId,
  KhataTransactionType,
} from "./types";

/**
 * Future B4 REST API Contracts for Merchant Credit (Khata) Account (`/api/v1/account/khata/*`).
 *
 * Authorization & Accounting Invariants:
 * - Server-authoritative credit limit, enrollment eligibility, and immutable ledger inserts.
 * - Customer-facing UI can never authorize credit or edit/delete historical ledger entries.
 * - Repayments validate integer paise strictly against current authoritative outstanding balance.
 */

export interface GetKhataAccountResponse {
  account: KhataAccountRecord;
}

export interface ListKhataTransactionsRequest {
  type?: KhataTransactionType | "all";
  page: number;
  pageSize: number;
}

export interface ListKhataTransactionsResponse {
  transactions: KhataLedgerTransaction[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface InitiateKhataRepaymentRequest {
  amountPaise: number;
  method: KhataRepaymentMethodId;
  utrReference?: string;
  idempotencyKey: string;
}

export interface KhataRepaymentStatusResponse {
  repaymentId: string;
  status: "pending_verification" | "settled" | "failed";
  amountPaise: number;
}
