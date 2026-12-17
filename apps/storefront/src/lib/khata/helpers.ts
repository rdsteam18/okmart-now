import type { CheckoutMerchantConfig } from "../checkout/types";
import type {
  KhataAccountRecord,
  KhataLedgerTransaction,
  KhataTransactionType,
} from "./types";

export function computeAvailableKhataPaise(
  creditLimitPaise: number,
  outstandingPaise: number,
): number {
  return Math.max(0, creditLimitPaise - outstandingPaise);
}

export function computeKhataUtilizationPercent(
  creditLimitPaise: number,
  outstandingPaise: number,
): number {
  if (creditLimitPaise <= 0) return 0;
  return Math.min(
    100,
    Math.max(0, Math.round((outstandingPaise / creditLimitPaise) * 100)),
  );
}

export interface RepaymentValidationResult {
  valid: boolean;
  amountPaise: number;
  reason?: "invalid_format" | "non_positive" | "exceeds_outstanding";
}

export function validateKhataRepaymentAmount(params: {
  rawRupeesInput: string;
  outstandingPaise: number;
}): RepaymentValidationResult {
  const cleaned = params.rawRupeesInput.trim();
  if (!cleaned || !/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return { valid: false, amountPaise: 0, reason: "invalid_format" };
  }
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) {
    return { valid: false, amountPaise: 0, reason: "invalid_format" };
  }
  const amountPaise = Math.round(parsed * 100);
  if (amountPaise <= 0) {
    return { valid: false, amountPaise: 0, reason: "non_positive" };
  }
  if (amountPaise > params.outstandingPaise) {
    return { valid: false, amountPaise, reason: "exceeds_outstanding" };
  }
  return { valid: true, amountPaise };
}

export function filterAndPaginateLedger(params: {
  transactions: KhataLedgerTransaction[];
  typeFilter?: KhataTransactionType | "all";
  dateFilter?: "all" | "last_30_days" | "older";
  page?: number;
  pageSize?: number;
}): {
  transactions: KhataLedgerTransaction[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
} {
  const typeFilter = params.typeFilter ?? "all";
  const pageSize = Math.min(20, Math.max(1, params.pageSize ?? 5));

  const filtered = params.transactions.filter((tx) => {
    if (typeFilter !== "all" && tx.type !== typeFilter) return false;
    return true;
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(totalPages, Math.max(1, params.page ?? 1));
  const start = (safePage - 1) * pageSize;

  return {
    transactions: filtered.slice(start, start + pageSize),
    totalCount,
    totalPages,
    page: safePage,
    pageSize,
  };
}

/**
 * Derives a consistent KhataAccountRecord directly from the shared merchant checkout config
 * so checkout eligibility (B3.5) and /account/khata (B3.7) never diverge.
 */
export function buildKhataAccountFromConfig(
  checkoutConfig: CheckoutMerchantConfig,
  khataFlagEnabled: boolean,
): KhataAccountRecord {
  const cfg = checkoutConfig.paymentConfig.khata;
  const availableCreditPaise = computeAvailableKhataPaise(
    cfg.creditLimitPaise,
    cfg.outstandingPaise,
  );
  const enabled = khataFlagEnabled && cfg.enabled;

  let status: KhataAccountRecord["status"] = "not_enrolled";
  if (!enabled || !cfg.configured) {
    status = "closed";
  } else if (cfg.approvalPending) {
    status = "approval_pending";
  } else if (!cfg.accountEligible) {
    status = "not_enrolled";
  } else if (availableCreditPaise <= 0 && cfg.creditLimitPaise > 0) {
    status = "limit_reached";
  } else {
    status = "approved";
  }

  return {
    enabled,
    configured: cfg.configured,
    status,
    creditLimitPaise: cfg.creditLimitPaise,
    outstandingPaise: cfg.outstandingPaise,
    availableCreditPaise,
    dueDateLabel:
      cfg.outstandingPaise > 0 ? "Sample cycle: Monthly settlement" : undefined,
    termsSummary: {
      en: "Demonstration Khata terms — merchant authorizes enrollment, limits, and ledger reconciliation in Phase B4.",
      hi: "प्रदर्शन खाता नियम — चरण B4 में मर्चेंट द्वारा नामांकन, क्रेडिट सीमा और बहीखाता सत्यापन लागू होगा।",
    },
    isSyntheticDemo: true,
  };
}
