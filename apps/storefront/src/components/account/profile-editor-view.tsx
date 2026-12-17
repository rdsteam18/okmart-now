"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Mail,
  Phone,
  cn,
} from "@okmart/ui";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { validateProfileDraft } from "@/lib/auth/validation";
import {
  getStorefrontDictionary,
  type StorefrontLocale,
} from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface ProfileEditorViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
}

export function ProfileEditorView({
  authConfig,
  isDemoMode,
}: ProfileEditorViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const customerProfile = useStorefrontStore((s) => s.customerProfile);
  const updateCustomerProfileDraft = useStorefrontStore(
    (s) => s.updateCustomerProfileDraft,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [fullName, setFullName] = React.useState(
    () => customerProfile?.fullName ?? "",
  );
  const [avatarUrl, setAvatarUrl] = React.useState(
    () => customerProfile?.avatarUrl ?? "",
  );
  const [preferredLanguage, setPreferredLanguage] =
    React.useState<StorefrontLocale>(
      () => customerProfile?.preferredLanguage ?? locale,
    );
  const [error, setError] = React.useState(false);
  const [savedNotice, setSavedNotice] = React.useState(false);
  const [changeNotice, setChangeNotice] = React.useState<
    "email" | "mobile" | null
  >(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    const check = validateProfileDraft({
      fullName,
      preferredLanguage,
      avatarUrl,
    });
    if (!check.valid) {
      setError(true);
      return;
    }
    setError(false);
    updateCustomerProfileDraft({
      fullName,
      preferredLanguage,
      avatarUrl,
    });
    setSavedNotice(true);
  };

  return (
    <AccountShell
      title={dict.account.profileTitle}
      subtitle={dict.account.profileSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="profile-fullname">
                {dict.auth.fullNameLabel}
              </Label>
              <Input
                id="profile-fullname"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setError(false);
                  setSavedNotice(false);
                }}
                aria-invalid={error || undefined}
                className="min-h-11"
              />
              {error ? (
                <p role="alert" className="text-xs text-[var(--okmart-error)]">
                  {dict.auth.fullNameInvalidError}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-avatar">
                {dict.account.avatarUrlLabel}
              </Label>
              <Input
                id="profile-avatar"
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setError(false);
                  setSavedNotice(false);
                }}
                placeholder={dict.account.avatarUrlPlaceholder}
                className="min-h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label>{dict.account.preferredLanguageLabel}</Label>
              <div className="flex gap-2">
                {(["en", "hi"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    aria-pressed={preferredLanguage === lang}
                    onClick={() => {
                      setPreferredLanguage(lang);
                      setSavedNotice(false);
                    }}
                    className={cn(
                      "min-h-11 cursor-pointer rounded-[var(--okmart-radius)] border px-4 text-xs font-semibold",
                      preferredLanguage === lang
                        ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                        : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)]",
                    )}
                  >
                    {lang === "en" ? "English" : "हिन्दी"}
                  </button>
                ))}
              </div>
            </div>

            {savedNotice ? (
              <Alert variant="success">
                <AlertDescription>
                  {dict.account.profileSavedNotice}
                </AlertDescription>
              </Alert>
            ) : null}

            <Button type="submit" variant="primary" className="min-h-11">
              {dict.account.saveProfileButton}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <Alert variant="info">
            <AlertDescription>
              {dict.account.identityVerificationNote}
            </AlertDescription>
          </Alert>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--okmart-fg)]">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {dict.auth.emailLabel}
                </span>
                <Badge
                  variant={
                    customerProfile?.emailVerified ? "default" : "outline"
                  }
                >
                  {customerProfile?.emailVerified
                    ? dict.account.verifiedBadge
                    : dict.account.unverifiedBadge}
                </Badge>
              </div>
              <p className="text-xs text-[var(--okmart-muted-fg)] break-all">
                {customerProfile?.email ?? "—"}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setChangeNotice("email")}
                className="min-h-10 w-full"
              >
                {dict.account.changeEmailButton}
              </Button>
            </div>

            <div className="space-y-2 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--okmart-fg)]">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {dict.auth.mobileLabel}
                </span>
                <Badge
                  variant={
                    customerProfile?.mobileVerified ? "default" : "outline"
                  }
                >
                  {customerProfile?.mobileVerified
                    ? dict.account.verifiedBadge
                    : dict.account.unverifiedBadge}
                </Badge>
              </div>
              <p className="text-xs text-[var(--okmart-muted-fg)] tabular-nums">
                {customerProfile?.mobile
                  ? `+91 ${customerProfile.mobile}`
                  : "—"}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setChangeNotice("mobile")}
                className="min-h-10 w-full"
              >
                {dict.account.changeMobileButton}
              </Button>
            </div>
          </div>

          {changeNotice ? (
            <Alert variant="warning">
              <AlertDescription>
                {dict.account.identityChangeNotice}
              </AlertDescription>
            </Alert>
          ) : null}
        </CardContent>
      </Card>
    </AccountShell>
  );
}
