"use client";

import { create } from "zustand";
import type { StorefrontLocale } from "../i18n/dictionary";

export interface SelectedLocation {
  pincode: string;
  label: string;
  source: "pincode" | "preset" | "browser";
  /** Always false in B3.1 until backend serviceability validation exists. */
  verified: false;
}

const LOCATION_STORAGE_KEY = "okmart-storefront-location";
const LANGUAGE_STORAGE_KEY = "okmart-storefront-lang";
const PINCODE_RE = /^[1-9][0-9]{5}$/;

export function isValidIndianPincode(value: string): boolean {
  return PINCODE_RE.test(value.trim());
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

function writeStoredLocation(location: SelectedLocation | null): void {
  if (typeof window === "undefined") return;
  try {
    if (location) {
      window.localStorage.setItem(
        LOCATION_STORAGE_KEY,
        JSON.stringify(location),
      );
    } else {
      window.localStorage.removeItem(LOCATION_STORAGE_KEY);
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

interface StorefrontState {
  hydrated: boolean;
  language: StorefrontLocale;
  location: SelectedLocation | null;
  isCartDrawerOpen: boolean;
  cartItemCount: number;
  dismissedAnnouncementId: string | null;
  hydrateFromStorage: () => void;
  setLanguage: (language: StorefrontLocale) => void;
  setLocation: (location: SelectedLocation | null) => void;
  setCartDrawerOpen: (open: boolean) => void;
  setCartItemCount: (count: number) => void;
  dismissAnnouncement: (id: string) => void;
}

export const useStorefrontStore = create<StorefrontState>((set) => ({
  hydrated: false,
  language: "en",
  location: null,
  isCartDrawerOpen: false,
  cartItemCount: 0,
  dismissedAnnouncementId: null,

  hydrateFromStorage: () => {
    set({
      hydrated: true,
      language: readStoredLanguage(),
      location: readStoredLocation(),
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
    writeStoredLocation(location);
    set({ location });
  },

  setCartDrawerOpen: (isCartDrawerOpen) => set({ isCartDrawerOpen }),

  setCartItemCount: (count) =>
    set({ cartItemCount: Math.max(0, Math.floor(count)) }),

  dismissAnnouncement: (dismissedAnnouncementId) =>
    set({ dismissedAnnouncementId }),
}));
