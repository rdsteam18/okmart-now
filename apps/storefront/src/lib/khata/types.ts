import type { LocalizedText } from "../catalog/types";

export type KhataAccountStatus =
  | "not_enrolled"
  | "approval_pending"
  | "approved"
  | "suspended"
  | "closed"
  | "limit_reached";

export type KhataTransactionType =
  "credit_purchase" | "repayment" | "refund_adjustment" | "manual_adjustment";

export type KhataTransactionStatus =
  "posted" | "pending_verification" | "failed";

export interface KhataAccountRecord {
  enabled: boolean;
  configured: boolean;
  status: KhataAccountStatus;
  creditLimitPaise: number;
  outstandingPaise: number;
  availableCreditPaise: number;
  dueDateLabel?: string;
  termsSummary: LocalizedText;
  isSyntheticDemo: true;
}

export interface KhataLedgerTransaction {
  id: string;
  type: KhataTransactionType;
  reference: string;
  orderReference?: string;
  dateIso: string;
  dateLabel: string;
  /** Signed direction: debit increases outstanding balance, credit decreases it. */
  direction: "debit" | "credit";
  amountPaise: number;
  runningBalancePaise: number;
  status: KhataTransactionStatus;
  description: LocalizedText;
  isSyntheticDemo: true;
}

export type KhataRepaymentMethodId = "razorpay" | "upi_qr";

export interface KhataRepaymentOutcome {
  reference: string;
  amountPaise: number;
  method: KhataRepaymentMethodId;
  status: "pending_verification" | "preview_submitted" | "failed";
}
