"use client";

import { create } from "zustand";
import type {
  AuthProviderId,
  CustomerPreferences,
  CustomerProfile,
  CustomerSessionRecord,
  CustomerSessionStatus,
  LinkedAuthMethod,
  PrivacyRequestStatus,
} from "../auth/types";
import { canUnlinkAuthMethod } from "../auth/validation";
import type { LocalizedText, Product } from "../catalog/types";
import type {
  CheckoutAddress,
  DemoCheckoutOutcome,
  FulfillmentMethod,
  PaymentMethodId,
  RazorpaySimulationState,
  SubstitutionPreference,
  UpiVerificationState,
} from "../checkout/types";
import {
  DEMO_SYNTHETIC_CUSTOMER_PROFILE,
  DEMO_SYNTHETIC_LINKED_METHODS,
  DEMO_SYNTHETIC_SAVED_ADDRESSES,
  DEMO_SYNTHETIC_SESSIONS,
} from "../data/demo-auth";
import type { KhataRepaymentOutcome } from "../khata/types";
import type {
  CancellationRequestRecord,
  ReturnRequestRecord,
} from "../orders/types";
import type { StorefrontLocale } from "../i18n/dictionary";

export interface SelectedLocation {
  pincode: string;
  label: string;
  source: "pincode" | "preset" | "browser";
  /** Always false until backend serviceability validation exists. */
  verified: false;
}

export interface DemoCartItem {
  key: string;
  productId: string;
  variantId: string;
  slug: string;
  name: LocalizedText;
  unitText: string;
  sellingPricePaise: number;
  imageSrc: string;
  quantity: number;
  requestedGrams?: number;
  estimatedTotalPaise?: number;
}

export interface AddDemoCartInput {
  productId: string;
  variantId: string;
  slug: string;
  name: LocalizedText;
  unitText: string;
  sellingPricePaise: number;
  imageSrc: string;
  requestedGrams?: number;
  estimatedTotalPaise?: number;
}

const LOCATION_STORAGE_KEY = "okmart-storefront-location";
const LANGUAGE_STORAGE_KEY = "okmart-storefront-lang";
const DEMO_CART_STORAGE_KEY = "okmart-storefront-demo-cart";
const DEMO_WISHLIST_STORAGE_KEY = "okmart-storefront-demo-wishlist";
const RECENT_SEARCHES_STORAGE_KEY = "okmart-storefront-recent-searches";
const RECENTLY_VIEWED_STORAGE_KEY = "okmart-storefront-recently-viewed";
const MAX_RECENT_SEARCHES = 8;
const MAX_RECENTLY_VIEWED = 12;
const PINCODE_RE = /^[1-9][0-9]{5}$/;

export function isValidIndianPincode(value: string): boolean {
  return PINCODE_RE.test(value.trim());
}

export function buildCartItemKey(productId: string, variantId: string): string {
  return `${productId}:${variantId}`;
}

export function computeCartCount(items: Record<string, DemoCartItem>): number {
  return Object.values(items).reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Pure cart transition helpers (exported for unit tests and shared by Zustand).
 */
export function applyAddDemoCartItem(
  items: Record<string, DemoCartItem>,
  input: AddDemoCartInput,
): Record<string, DemoCartItem> {
  const key = buildCartItemKey(input.productId, input.variantId);
  const existing = items[key];
  const nextQty = existing ? Math.min(20, existing.quantity + 1) : 1;
  return {
    ...items,
    [key]: {
      key,
      productId: input.productId,
      variantId: input.variantId,
      slug: input.slug,
      name: input.name,
      unitText: input.unitText,
      sellingPricePaise: input.sellingPricePaise,
      imageSrc: input.imageSrc,
      quantity: nextQty,
      requestedGrams: input.requestedGrams,
      estimatedTotalPaise: input.estimatedTotalPaise,
    },
  };
}

export function applyDecrementDemoCartItem(
  items: Record<string, DemoCartItem>,
  key: string,
): Record<string, DemoCartItem> {
  const existing = items[key];
  if (!existing) return items;
  if (existing.quantity <= 1) {
    const rest = { ...items };
    delete rest[key];
    return rest;
  }
  return {
    ...items,
    [key]: { ...existing, quantity: existing.quantity - 1 },
  };
}

function readStoredLocation(): SelectedLocation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SelectedLocation>;
    if (
      typeof parsed.pincode === "string" &&
      (isValidIndianPincode(parsed.pincode) || parsed.source === "browser") &&
      typeof parsed.label === "string" &&
      parsed.label.trim().length > 0 &&
      parsed.label.length <= 80
    ) {
      return {
        pincode: parsed.pincode.trim(),
        label: parsed.label.trim(),
        source:
          parsed.source === "preset" || parsed.source === "browser"
            ? parsed.source
            : "pincode",
        verified: false,
      };
    }
  } catch {
    // Ignore malformed local state.
  }
  return null;
}

function writeStorageJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage write errors.
  }
}

function readStoredLanguage(): StorefrontLocale {
  if (typeof window === "undefined") return "en";
  try {
    const val = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return val === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

function readStoredDemoCart(): Record<string, DemoCartItem> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(DEMO_CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, DemoCartItem>;
    if (!parsed || typeof parsed !== "object") return {};
    const valid: Record<string, DemoCartItem> = {};
    for (const [k, item] of Object.entries(parsed)) {
      if (
        item &&
        typeof item.productId === "string" &&
        typeof item.variantId === "string" &&
        typeof item.quantity === "number" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 20
      ) {
        valid[k] = item;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function readStoredWishlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DEMO_WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function applyAddRecentSearch(
  existing: string[],
  rawQuery: string,
): string[] {
  const cleaned = rawQuery.replace(/\s+/g, " ").trim().slice(0, 80);
  if (cleaned.length < 2) return existing;
  const lower = cleaned.toLowerCase();
  const deduped = existing.filter((item) => item.toLowerCase() !== lower);
  return [cleaned, ...deduped].slice(0, MAX_RECENT_SEARCHES);
}

function readStoredRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is string =>
          typeof item === "string" &&
          item.trim().length >= 2 &&
          item.trim().length <= 80,
      )
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function applyRecordRecentlyViewed(
  existing: string[],
  productId: string,
): string[] {
  const cleanId = productId.trim();
  if (!cleanId || cleanId.length > 64) return existing;
  const deduped = existing.filter((id) => id !== cleanId);
  return [cleanId, ...deduped].slice(0, MAX_RECENTLY_VIEWED);
}

export const INITIAL_CUSTOMER_PREFERENCES: CustomerPreferences = {
  marketingEmailOptIn: false,
  marketingWhatsAppOptIn: false,
  transactionalOrderAlerts: true,
  transactionalPriceDropAlerts: false,
};

export interface LogoutSessionSnapshot {
  sessionStatus: CustomerSessionStatus;
  isDemoAuthenticated: boolean;
  customerProfile: CustomerProfile | null;
  savedDemoAddresses: CheckoutAddress[];
  defaultAddressId: string | null;
  checkoutAddress: CheckoutAddress | null;
  linkedMethods: LinkedAuthMethod[];
  activeSessions: CustomerSessionRecord[];
  selectedSlotId?: string;
  deliveryInstructions: string;
  contactlessDelivery: boolean;
  selectedPaymentMethod?: PaymentMethodId;
  codHighValueConfirmed: boolean;
  utrReference: string;
  upiVerificationState: UpiVerificationState;
  razorpaySimState: RazorpaySimulationState;
  demoCheckoutOutcome: DemoCheckoutOutcome | null;
  exportRequest: PrivacyRequestStatus;
  deletionRequest: PrivacyRequestStatus;
  demoOrderCancellations: Record<string, CancellationRequestRecord>;
  demoOrderReturns: Record<string, ReturnRequestRecord[]>;
  demoSubstitutionResponses: Record<
    string,
    Record<string, "approved" | "rejected">
  >;
  demoInvoiceEmailSentIds: string[];
  demoKhataRepaymentOutcome: KhataRepaymentOutcome | null;
}

export function buildLogoutSessionSnapshot(): LogoutSessionSnapshot {
  return {
    sessionStatus: "guest",
    isDemoAuthenticated: false,
    customerProfile: null,
    savedDemoAddresses: [],
    defaultAddressId: null,
    checkoutAddress: null,
    linkedMethods: [],
    activeSessions: [],
    selectedSlotId: undefined,
    deliveryInstructions: "",
    contactlessDelivery: false,
    selectedPaymentMethod: undefined,
    codHighValueConfirmed: false,
    utrReference: "",
    upiVerificationState: "idle",
    razorpaySimState: "idle",
    demoCheckoutOutcome: null,
    exportRequest: { kind: "data_export", status: "not_requested" },
    deletionRequest: { kind: "account_deletion", status: "not_requested" },
    demoOrderCancellations: {},
    demoOrderReturns: {},
    demoSubstitutionResponses: {},
    demoInvoiceEmailSentIds: [],
    demoKhataRepaymentOutcome: null,
  };
}

function readStoredRecentlyViewed(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (id): id is string =>
          typeof id === "string" && id.trim().length > 0 && id.length <= 64,
      )
      .slice(0, MAX_RECENTLY_VIEWED);
  } catch {
    return [];
  }
}

interface StorefrontState {
  hydrated: boolean;
  language: StorefrontLocale;
  location: SelectedLocation | null;
  isCartDrawerOpen: boolean;
  cartItems: Record<string, DemoCartItem>;
  cartItemCount: number;
  wishlistIds: string[];
  recentSearches: string[];
  recentlyViewedIds: string[];
  quickViewProduct: Product | null;
  dismissedAnnouncementId: string | null;
  // B3.5/B3.6 cart & strictly in-memory checkout/session state (never PII/tokens persisted to localStorage)
  appliedCoupons: string[];
  itemSubstitutions: Record<string, SubstitutionPreference>;
  outOfStockAcknowledged: boolean;
  isDemoAuthenticated: boolean;
  sessionStatus: CustomerSessionStatus;
  customerProfile: CustomerProfile | null;
  defaultAddressId: string | null;
  linkedMethods: LinkedAuthMethod[];
  activeSessions: CustomerSessionRecord[];
  customerPreferences: CustomerPreferences;
  exportRequest: PrivacyRequestStatus;
  deletionRequest: PrivacyRequestStatus;
  savedDemoAddresses: CheckoutAddress[];
  checkoutAddress: CheckoutAddress | null;
  fulfillmentMethod: FulfillmentMethod;
  selectedSlotId?: string;
  deliveryInstructions: string;
  contactlessDelivery: boolean;
  selectedPaymentMethod?: PaymentMethodId;
  codHighValueConfirmed: boolean;
  utrReference: string;
  upiVerificationState: UpiVerificationState;
  razorpaySimState: RazorpaySimulationState;
  demoCheckoutOutcome: DemoCheckoutOutcome | null;
  // B3.7 strictly in-memory order/return/substitution/invoice/Khata overlays (wiped on logout)
  demoOrderCancellations: Record<string, CancellationRequestRecord>;
  demoOrderReturns: Record<string, ReturnRequestRecord[]>;
  demoSubstitutionResponses: Record<
    string,
    Record<string, "approved" | "rejected">
  >;
  demoInvoiceEmailSentIds: string[];
  demoKhataRepaymentOutcome: KhataRepaymentOutcome | null;
  hydrateFromStorage: () => void;
  setLanguage: (language: StorefrontLocale) => void;
  setLocation: (location: SelectedLocation | null) => void;
  setCartDrawerOpen: (open: boolean) => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addDemoCartItem: (input: AddDemoCartInput) => void;
  addDemoCartItemsBatch: (
    additions: Array<{ input: AddDemoCartInput; quantity: number }>,
  ) => void;
  incrementCartItem: (key: string) => void;
  decrementCartItem: (key: string) => void;
  updateCartItemWeight: (
    key: string,
    requestedGrams: number,
    unitText: string,
    estimatedUnitPricePaise: number,
  ) => void;
  removeCartItem: (key: string) => void;
  clearDemoCart: () => void;
  applyCoupon: (code: string) => void;
  removeCoupon: (code: string) => void;
  setItemSubstitution: (key: string, pref: SubstitutionPreference) => void;
  setOutOfStockAcknowledged: (ack: boolean) => void;
  setDemoAuthenticated: (active: boolean) => void;
  activateSyntheticDemoSession: (
    provider?: AuthProviderId,
    overrides?: { fullName?: string; preferredLanguage?: StorefrontLocale },
  ) => void;
  setSessionStatus: (status: CustomerSessionStatus) => void;
  updateCustomerProfileDraft: (draft: {
    fullName: string;
    preferredLanguage: StorefrontLocale;
    avatarUrl?: string;
  }) => void;
  saveDemoAddress: (addr: CheckoutAddress, makeDefault?: boolean) => void;
  deleteDemoAddress: (id: string) => void;
  setDefaultDemoAddress: (id: string) => void;
  selectCheckoutAddress: (addr: CheckoutAddress | null) => void;
  revokeDemoSession: (sessionId: string) => void;
  revokeOtherDemoSessions: () => void;
  unlinkDemoMethod: (provider: AuthProviderId) => boolean;
  updateCustomerPreferences: (partial: Partial<CustomerPreferences>) => void;
  submitDemoPrivacyRequest: (kind: "data_export" | "account_deletion") => void;
  submitDemoOrderCancellation: (
    orderId: string,
    record: CancellationRequestRecord,
  ) => void;
  submitDemoOrderReturn: (orderId: string, record: ReturnRequestRecord) => void;
  respondDemoSubstitution: (
    orderId: string,
    substitutionId: string,
    decision: "approved" | "rejected",
  ) => void;
  markDemoInvoiceEmailed: (orderId: string) => void;
  setDemoKhataRepaymentOutcome: (outcome: KhataRepaymentOutcome | null) => void;
  logoutCustomerSession: () => void;
  setFulfillmentMethod: (method: FulfillmentMethod) => void;
  setSelectedSlotId: (slotId?: string) => void;
  setDeliveryInstructions: (note: string) => void;
  setContactlessDelivery: (contactless: boolean) => void;
  setSelectedPaymentMethod: (method?: PaymentMethodId) => void;
  setCodHighValueConfirmed: (confirmed: boolean) => void;
  setUtrReference: (utr: string) => void;
  setUpiVerificationState: (state: UpiVerificationState) => void;
  setRazorpaySimState: (state: RazorpaySimulationState) => void;
  setDemoCheckoutOutcome: (outcome: DemoCheckoutOutcome | null) => void;
  resetCheckoutSession: () => void;
  toggleWishlistItem: (productId: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  recordRecentlyViewed: (productId: string) => void;
  clearRecentlyViewed: () => void;
  dismissAnnouncement: (id: string) => void;
}

export const useStorefrontStore = create<StorefrontState>((set) => ({
  hydrated: false,
  language: "en",
  location: null,
  isCartDrawerOpen: false,
  cartItems: {},
  cartItemCount: 0,
  wishlistIds: [],
  recentSearches: [],
  recentlyViewedIds: [],
  quickViewProduct: null,
  dismissedAnnouncementId: null,
  appliedCoupons: [],
  itemSubstitutions: {},
  outOfStockAcknowledged: false,
  isDemoAuthenticated: false,
  sessionStatus: "guest",
  customerProfile: null,
  defaultAddressId: null,
  linkedMethods: [],
  activeSessions: [],
  customerPreferences: INITIAL_CUSTOMER_PREFERENCES,
  exportRequest: { kind: "data_export", status: "not_requested" },
  deletionRequest: { kind: "account_deletion", status: "not_requested" },
  savedDemoAddresses: [],
  checkoutAddress: null,
  fulfillmentMethod: "instant",
  selectedSlotId: undefined,
  deliveryInstructions: "",
  contactlessDelivery: false,
  selectedPaymentMethod: undefined,
  codHighValueConfirmed: false,
  utrReference: "",
  upiVerificationState: "idle",
  razorpaySimState: "idle",
  demoCheckoutOutcome: null,
  demoOrderCancellations: {},
  demoOrderReturns: {},
  demoSubstitutionResponses: {},
  demoInvoiceEmailSentIds: [],
  demoKhataRepaymentOutcome: null,

  hydrateFromStorage: () => {
    const cartItems = readStoredDemoCart();
    set({
      hydrated: true,
      language: readStoredLanguage(),
      location: readStoredLocation(),
      cartItems,
      cartItemCount: computeCartCount(cartItems),
      wishlistIds: readStoredWishlist(),
      recentSearches: readStoredRecentSearches(),
      recentlyViewedIds: readStoredRecentlyViewed(),
    });
  },

  setLanguage: (language) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      } catch {
        // Ignore storage write errors.
      }
    }
    set({ language });
  },

  setLocation: (location) => {
    writeStorageJson(LOCATION_STORAGE_KEY, location);
    set({ location });
  },

  setCartDrawerOpen: (isCartDrawerOpen) =>
    set((state) => ({
      isCartDrawerOpen,
      quickViewProduct: isCartDrawerOpen ? null : state.quickViewProduct,
    })),

  openQuickView: (quickViewProduct) =>
    set({ quickViewProduct, isCartDrawerOpen: false }),

  closeQuickView: () => set({ quickViewProduct: null }),

  addDemoCartItem: (input) =>
    set((state) => {
      const nextItems = applyAddDemoCartItem(state.cartItems, input);
      writeStorageJson(DEMO_CART_STORAGE_KEY, nextItems);
      return {
        cartItems: nextItems,
        cartItemCount: computeCartCount(nextItems),
      };
    }),

  incrementCartItem: (key) =>
    set((state) => {
      const existing = state.cartItems[key];
      if (!existing) return state;
      const nextItems = {
        ...state.cartItems,
        [key]: { ...existing, quantity: Math.min(20, existing.quantity + 1) },
      };
      writeStorageJson(DEMO_CART_STORAGE_KEY, nextItems);
      return {
        cartItems: nextItems,
        cartItemCount: computeCartCount(nextItems),
      };
    }),

  decrementCartItem: (key) =>
    set((state) => {
      const nextItems = applyDecrementDemoCartItem(state.cartItems, key);
      writeStorageJson(DEMO_CART_STORAGE_KEY, nextItems);
      return {
        cartItems: nextItems,
        cartItemCount: computeCartCount(nextItems),
      };
    }),

  updateCartItemWeight: (
    key,
    requestedGrams,
    unitText,
    estimatedUnitPricePaise,
  ) =>
    set((state) => {
      const existing = state.cartItems[key];
      if (!existing) return state;
      const nextItems = {
        ...state.cartItems,
        [key]: {
          ...existing,
          requestedGrams,
          unitText,
          sellingPricePaise: estimatedUnitPricePaise,
          estimatedTotalPaise: estimatedUnitPricePaise,
        },
      };
      writeStorageJson(DEMO_CART_STORAGE_KEY, nextItems);
      return { cartItems: nextItems };
    }),

  removeCartItem: (key) =>
    set((state) => {
      if (!state.cartItems[key]) return state;
      const rest = { ...state.cartItems };
      delete rest[key];
      writeStorageJson(DEMO_CART_STORAGE_KEY, rest);
      return {
        cartItems: rest,
        cartItemCount: computeCartCount(rest),
        outOfStockAcknowledged: false,
      };
    }),

  clearDemoCart: () => {
    writeStorageJson(DEMO_CART_STORAGE_KEY, null);
    set({
      cartItems: {},
      cartItemCount: 0,
      appliedCoupons: [],
      itemSubstitutions: {},
      outOfStockAcknowledged: false,
    });
  },

  applyCoupon: (code) =>
    set((state) => {
      const clean = code.trim().toUpperCase();
      if (!clean || state.appliedCoupons.includes(clean)) return state;
      return { appliedCoupons: [...state.appliedCoupons, clean] };
    }),

  removeCoupon: (code) =>
    set((state) => ({
      appliedCoupons: state.appliedCoupons.filter((c) => c !== code),
    })),

  setItemSubstitution: (key, pref) =>
    set((state) => ({
      itemSubstitutions: { ...state.itemSubstitutions, [key]: pref },
    })),

  setOutOfStockAcknowledged: (outOfStockAcknowledged) =>
    set({ outOfStockAcknowledged }),

  setDemoAuthenticated: (isDemoAuthenticated) =>
    set((state) => {
      if (!isDemoAuthenticated) {
        return buildLogoutSessionSnapshot();
      }
      const nextAddresses =
        state.savedDemoAddresses.length > 0
          ? state.savedDemoAddresses
          : DEMO_SYNTHETIC_SAVED_ADDRESSES;
      const nextDefaultId =
        state.defaultAddressId ?? nextAddresses[0]?.id ?? null;
      return {
        isDemoAuthenticated: true,
        sessionStatus: "authenticated",
        customerProfile: state.customerProfile ?? {
          ...DEMO_SYNTHETIC_CUSTOMER_PROFILE,
          preferredLanguage: state.language,
        },
        linkedMethods:
          state.linkedMethods.length > 0
            ? state.linkedMethods
            : DEMO_SYNTHETIC_LINKED_METHODS,
        activeSessions:
          state.activeSessions.length > 0
            ? state.activeSessions
            : DEMO_SYNTHETIC_SESSIONS,
        savedDemoAddresses: nextAddresses,
        defaultAddressId: nextDefaultId,
      };
    }),

  activateSyntheticDemoSession: (provider = "mobile_otp", overrides) =>
    set((state) => {
      const nextLanguage = overrides?.preferredLanguage ?? state.language;
      const cleanName = overrides?.fullName?.trim();
      const nextProfile: CustomerProfile = {
        ...DEMO_SYNTHETIC_CUSTOMER_PROFILE,
        fullName:
          cleanName && cleanName.length >= 2
            ? cleanName
            : DEMO_SYNTHETIC_CUSTOMER_PROFILE.fullName,
        preferredLanguage: nextLanguage,
      };
      const nextAddresses =
        state.savedDemoAddresses.length > 0
          ? state.savedDemoAddresses
          : DEMO_SYNTHETIC_SAVED_ADDRESSES;
      const nextDefaultId =
        state.defaultAddressId ?? nextAddresses[0]?.id ?? null;
      const nextLinked = DEMO_SYNTHETIC_LINKED_METHODS.map((m) =>
        m.provider === provider ? { ...m, linked: true, verified: true } : m,
      );
      return {
        isDemoAuthenticated: true,
        sessionStatus: "authenticated",
        customerProfile: nextProfile,
        linkedMethods: nextLinked,
        activeSessions: DEMO_SYNTHETIC_SESSIONS,
        savedDemoAddresses: nextAddresses,
        defaultAddressId: nextDefaultId,
        checkoutAddress:
          state.checkoutAddress ??
          nextAddresses.find((a) => a.id === nextDefaultId) ??
          null,
      };
    }),

  setSessionStatus: (sessionStatus) =>
    set(() => {
      if (sessionStatus === "guest") {
        return buildLogoutSessionSnapshot();
      }
      if (sessionStatus !== "authenticated") {
        return {
          sessionStatus,
          isDemoAuthenticated: false,
        };
      }
      return {
        sessionStatus: "authenticated",
        isDemoAuthenticated: true,
      };
    }),

  updateCustomerProfileDraft: (draft) =>
    set((state) => {
      if (!state.customerProfile) return state;
      return {
        language: draft.preferredLanguage,
        customerProfile: {
          ...state.customerProfile,
          fullName: draft.fullName.trim(),
          preferredLanguage: draft.preferredLanguage,
          avatarUrl: draft.avatarUrl?.trim() || undefined,
        },
      };
    }),

  saveDemoAddress: (addr, makeDefault) =>
    set((state) => {
      const exists = state.savedDemoAddresses.some((a) => a.id === addr.id);
      const nextList = exists
        ? state.savedDemoAddresses.map((a) => (a.id === addr.id ? addr : a))
        : [addr, ...state.savedDemoAddresses];
      const nextDefaultId =
        makeDefault || !state.defaultAddressId
          ? addr.id
          : state.defaultAddressId;
      return {
        savedDemoAddresses: nextList,
        defaultAddressId: nextDefaultId,
        checkoutAddress: addr,
      };
    }),

  deleteDemoAddress: (id) =>
    set((state) => {
      const nextList = state.savedDemoAddresses.filter((a) => a.id !== id);
      const deletedDefault = state.defaultAddressId === id;
      const nextDefaultId = deletedDefault
        ? (nextList[0]?.id ?? null)
        : state.defaultAddressId;
      const nextCheckoutAddr =
        state.checkoutAddress?.id === id ? null : state.checkoutAddress;
      return {
        savedDemoAddresses: nextList,
        defaultAddressId: nextDefaultId,
        checkoutAddress: nextCheckoutAddr,
      };
    }),

  setDefaultDemoAddress: (id) =>
    set((state) => {
      const target = state.savedDemoAddresses.find((a) => a.id === id);
      if (!target) return state;
      return {
        defaultAddressId: id,
        checkoutAddress: target,
      };
    }),

  selectCheckoutAddress: (checkoutAddress) => set({ checkoutAddress }),

  revokeDemoSession: (sessionId) =>
    set((state) => {
      const target = state.activeSessions.find((s) => s.id === sessionId);
      if (!target) return state;
      if (target.current) {
        return buildLogoutSessionSnapshot();
      }
      return {
        activeSessions: state.activeSessions.filter((s) => s.id !== sessionId),
      };
    }),

  revokeOtherDemoSessions: () =>
    set((state) => ({
      activeSessions: state.activeSessions.filter((s) => s.current),
    })),

  unlinkDemoMethod: (provider) => {
    let changed = false;
    set((state) => {
      if (!canUnlinkAuthMethod(state.linkedMethods, provider)) {
        return state;
      }
      changed = true;
      return {
        linkedMethods: state.linkedMethods.map((m) =>
          m.provider === provider ? { ...m, linked: false } : m,
        ),
      };
    });
    return changed;
  },

  updateCustomerPreferences: (partial) =>
    set((state) => ({
      customerPreferences: { ...state.customerPreferences, ...partial },
    })),

  submitDemoPrivacyRequest: (kind) =>
    set(() => {
      const nextReq: PrivacyRequestStatus = {
        kind,
        status: "pending_backend_b4",
        requestedAtLabel: "Recorded in session (awaits B4 processing)",
      };
      return kind === "data_export"
        ? { exportRequest: nextReq }
        : { deletionRequest: nextReq };
    }),

  addDemoCartItemsBatch: (additions) =>
    set((state) => {
      let nextItems = { ...state.cartItems };
      for (const entry of additions) {
        for (let i = 0; i < Math.min(20, Math.max(1, entry.quantity)); i++) {
          nextItems = applyAddDemoCartItem(nextItems, entry.input);
        }
      }
      writeStorageJson(DEMO_CART_STORAGE_KEY, nextItems);
      return {
        cartItems: nextItems,
        cartItemCount: computeCartCount(nextItems),
      };
    }),

  submitDemoOrderCancellation: (orderId, record) =>
    set((state) => ({
      demoOrderCancellations: {
        ...state.demoOrderCancellations,
        [orderId]: record,
      },
    })),

  submitDemoOrderReturn: (orderId, record) =>
    set((state) => ({
      demoOrderReturns: {
        ...state.demoOrderReturns,
        [orderId]: [record, ...(state.demoOrderReturns[orderId] ?? [])],
      },
    })),

  respondDemoSubstitution: (orderId, substitutionId, decision) =>
    set((state) => ({
      demoSubstitutionResponses: {
        ...state.demoSubstitutionResponses,
        [orderId]: {
          ...(state.demoSubstitutionResponses[orderId] ?? {}),
          [substitutionId]: decision,
        },
      },
    })),

  markDemoInvoiceEmailed: (orderId) =>
    set((state) => ({
      demoInvoiceEmailSentIds: state.demoInvoiceEmailSentIds.includes(orderId)
        ? state.demoInvoiceEmailSentIds
        : [...state.demoInvoiceEmailSentIds, orderId],
    })),

  setDemoKhataRepaymentOutcome: (demoKhataRepaymentOutcome) =>
    set({ demoKhataRepaymentOutcome }),

  logoutCustomerSession: () => set(() => buildLogoutSessionSnapshot()),

  setFulfillmentMethod: (fulfillmentMethod) => set({ fulfillmentMethod }),

  setSelectedSlotId: (selectedSlotId) => set({ selectedSlotId }),

  setDeliveryInstructions: (deliveryInstructions) =>
    set({ deliveryInstructions: deliveryInstructions.slice(0, 240) }),

  setContactlessDelivery: (contactlessDelivery) => set({ contactlessDelivery }),

  setSelectedPaymentMethod: (selectedPaymentMethod) =>
    set({ selectedPaymentMethod, codHighValueConfirmed: false }),

  setCodHighValueConfirmed: (codHighValueConfirmed) =>
    set({ codHighValueConfirmed }),

  setUtrReference: (utrReference) =>
    set({ utrReference: utrReference.slice(0, 24) }),

  setUpiVerificationState: (upiVerificationState) =>
    set({ upiVerificationState }),

  setRazorpaySimState: (razorpaySimState) => set({ razorpaySimState }),

  setDemoCheckoutOutcome: (demoCheckoutOutcome) => set({ demoCheckoutOutcome }),

  resetCheckoutSession: () =>
    set({
      selectedSlotId: undefined,
      deliveryInstructions: "",
      contactlessDelivery: false,
      selectedPaymentMethod: undefined,
      codHighValueConfirmed: false,
      utrReference: "",
      upiVerificationState: "idle",
      razorpaySimState: "idle",
      demoCheckoutOutcome: null,
    }),

  toggleWishlistItem: (productId) =>
    set((state) => {
      const exists = state.wishlistIds.includes(productId);
      const next = exists
        ? state.wishlistIds.filter((id) => id !== productId)
        : [...state.wishlistIds, productId];
      writeStorageJson(DEMO_WISHLIST_STORAGE_KEY, next);
      return { wishlistIds: next };
    }),

  addRecentSearch: (query) =>
    set((state) => {
      const next = applyAddRecentSearch(state.recentSearches, query);
      writeStorageJson(RECENT_SEARCHES_STORAGE_KEY, next);
      return { recentSearches: next };
    }),

  clearRecentSearches: () => {
    writeStorageJson(RECENT_SEARCHES_STORAGE_KEY, null);
    set({ recentSearches: [] });
  },

  recordRecentlyViewed: (productId) =>
    set((state) => {
      const base = state.hydrated
        ? state.recentlyViewedIds
        : readStoredRecentlyViewed();
      const next = applyRecordRecentlyViewed(base, productId);
      writeStorageJson(RECENTLY_VIEWED_STORAGE_KEY, next);
      return { recentlyViewedIds: next };
    }),

  clearRecentlyViewed: () => {
    writeStorageJson(RECENTLY_VIEWED_STORAGE_KEY, null);
    set({ recentlyViewedIds: [] });
  },

  dismissAnnouncement: (dismissedAnnouncementId) =>
    set({ dismissedAnnouncementId }),
}));
