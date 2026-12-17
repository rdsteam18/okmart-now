"use client";

import {
  Alert,
  AlertDescription,
  Card,
  CardContent,
  Checkbox,
  Label,
  ThemeToggle,
} from "@okmart/ui";
import { LanguageToggle } from "@/components/shell/language-toggle";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface SettingsViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
}

export function SettingsView({ authConfig, isDemoMode }: SettingsViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const customerPreferences = useStorefrontStore((s) => s.customerPreferences);
  const updateCustomerPreferences = useStorefrontStore(
    (s) => s.updateCustomerPreferences,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  return (
    <AccountShell
      title={dict.account.settingsTitle}
      subtitle={dict.account.settingsSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[var(--okmart-fg)]">
                {dict.account.appearanceLabel}
              </p>
              <ThemeToggle />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-[var(--okmart-fg)]">
                {dict.account.languageLabel}
              </p>
              <LanguageToggle />
            </div>
          </div>

          <Alert variant="info">
            <AlertDescription>
              {dict.account.localPreferenceNote}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4 sm:p-5">
          <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
            {dict.account.notificationsHeading}
          </h2>

          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="pref-order-alerts"
                checked={customerPreferences.transactionalOrderAlerts}
                onCheckedChange={(checked) =>
                  updateCustomerPreferences({
                    transactionalOrderAlerts: Boolean(checked),
                  })
                }
              />
              <Label
                htmlFor="pref-order-alerts"
                className="cursor-pointer text-xs leading-5"
              >
                {dict.account.orderAlertsLabel}
              </Label>
            </div>

            <div className="flex items-start gap-2.5">
              <Checkbox
                id="pref-price-alerts"
                checked={customerPreferences.transactionalPriceDropAlerts}
                onCheckedChange={(checked) =>
                  updateCustomerPreferences({
                    transactionalPriceDropAlerts: Boolean(checked),
                  })
                }
              />
              <Label
                htmlFor="pref-price-alerts"
                className="cursor-pointer text-xs leading-5"
              >
                {dict.account.priceDropAlertsLabel}
              </Label>
            </div>

            {authConfig.marketingOptInAvailable ? (
              <>
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="pref-marketing-email"
                    checked={customerPreferences.marketingEmailOptIn}
                    onCheckedChange={(checked) =>
                      updateCustomerPreferences({
                        marketingEmailOptIn: Boolean(checked),
                      })
                    }
                  />
                  <Label
                    htmlFor="pref-marketing-email"
                    className="cursor-pointer text-xs leading-5"
                  >
                    {dict.account.marketingEmailLabel}
                  </Label>
                </div>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="pref-marketing-wa"
                    checked={customerPreferences.marketingWhatsAppOptIn}
                    onCheckedChange={(checked) =>
                      updateCustomerPreferences({
                        marketingWhatsAppOptIn: Boolean(checked),
                      })
                    }
                  />
                  <Label
                    htmlFor="pref-marketing-wa"
                    className="cursor-pointer text-xs leading-5"
                  >
                    {dict.account.marketingWhatsAppLabel}
                  </Label>
                </div>
              </>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </AccountShell>
  );
}
