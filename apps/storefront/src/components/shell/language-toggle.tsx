"use client";

import { Globe, cn } from "@okmart/ui";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className }: LanguageToggleProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const setLanguage = useStorefrontStore((s) => s.setLanguage);

  const activeLang = hydrated ? language : "en";
  const dict = getStorefrontDictionary(activeLang);
  const nextLang = activeLang === "en" ? "hi" : "en";

  return (
    <button
      type="button"
      onClick={() => setLanguage(nextLang)}
      aria-label={
        activeLang === "en"
          ? dict.controls.switchToHindi
          : dict.controls.switchToEnglish
      }
      className={cn(
        "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-2.5 text-xs font-semibold text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors hover:bg-[var(--okmart-muted)] sm:px-3 sm:text-sm",
        className,
      )}
    >
      <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{activeLang === "en" ? "EN" : "हिं"}</span>
    </button>
  );
}
