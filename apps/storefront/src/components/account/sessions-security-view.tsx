"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Link2,
  LogOut,
  ShieldCheck,
  Smartphone,
  Unlink,
} from "@okmart/ui";
import type { AuthMethodConfig, AuthProviderId } from "@/lib/auth/types";
import { canUnlinkAuthMethod } from "@/lib/auth/validation";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface SessionsSecurityViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
}

export function SessionsSecurityView({
  authConfig,
  isDemoMode,
}: SessionsSecurityViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const activeSessions = useStorefrontStore((s) => s.activeSessions);
  const linkedMethods = useStorefrontStore((s) => s.linkedMethods);
  const revokeDemoSession = useStorefrontStore((s) => s.revokeDemoSession);
  const revokeOtherDemoSessions = useStorefrontStore(
    (s) => s.revokeOtherDemoSessions,
  );
  const unlinkDemoMethod = useStorefrontStore((s) => s.unlinkDemoMethod);
  const logoutCustomerSession = useStorefrontStore(
    (s) => s.logoutCustomerSession,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [reauthConfirmed, setReauthConfirmed] = React.useState(false);
  const [reauthOpen, setReauthOpen] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState<
    | { type: "revoke_other" }
    | { type: "unlink"; provider: AuthProviderId }
    | null
  >(null);
  const [unlinkError, setUnlinkError] = React.useState(false);

  const runSensitiveAction = (
    action:
      { type: "revoke_other" } | { type: "unlink"; provider: AuthProviderId },
  ) => {
    if (!reauthConfirmed) {
      setPendingAction(action);
      setReauthOpen(true);
      return;
    }
    if (action.type === "revoke_other") {
      revokeOtherDemoSessions();
    } else {
      const ok = unlinkDemoMethod(action.provider);
      setUnlinkError(!ok);
    }
  };

  const confirmReauthAndProceed = () => {
    setReauthConfirmed(true);
    setReauthOpen(false);
    if (!pendingAction) return;
    if (pendingAction.type === "revoke_other") {
      revokeOtherDemoSessions();
    } else {
      const ok = unlinkDemoMethod(pendingAction.provider);
      setUnlinkError(!ok);
    }
    setPendingAction(null);
  };

  const providerTitle = (provider: AuthProviderId) => {
    switch (provider) {
      case "mobile_otp":
        return dict.auth.methodMobileOtp;
      case "email_password":
        return dict.auth.emailModePassword;
      case "email_otp":
        return dict.auth.emailModeOtp;
      case "google":
        return dict.auth.googleContinueButton;
    }
  };

  return (
    <AccountShell
      title={dict.account.sessionsTitle}
      subtitle={dict.account.sessionsSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--okmart-fg)]">
              <ShieldCheck
                className="h-4 w-4 text-[var(--okmart-primary)]"
                aria-hidden="true"
              />
              {dict.account.navItems.sessions}
            </h2>
            {activeSessions.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => runSensitiveAction({ type: "revoke_other" })}
                className="min-h-10 text-xs"
              >
                {dict.account.revokeOthersButton}
              </Button>
            ) : null}
          </div>

          <div className="space-y-2.5">
            {activeSessions.map((sess) => (
              <div
                key={sess.id}
                className="flex flex-col gap-2 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span className="font-bold text-[var(--okmart-fg)]">
                      {sess.deviceLabel}
                    </span>
                    {sess.current ? (
                      <Badge variant="default">
                        {dict.account.currentSessionBadge}
                      </Badge>
                    ) : null}
                    <Badge variant="outline">
                      {dict.account.syntheticSessionBadge}
                    </Badge>
                  </div>
                  <p className="text-[var(--okmart-muted-fg)]">
                    {sess.browserLabel} · {sess.lastActivityLabel}
                  </p>
                </div>

                <Button
                  type="button"
                  variant={sess.current ? "outline" : "ghost"}
                  size="sm"
                  onClick={() => {
                    if (sess.current) {
                      logoutCustomerSession();
                    } else {
                      revokeDemoSession(sess.id);
                    }
                  }}
                  className="min-h-10 shrink-0 text-xs text-[var(--okmart-error)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  {sess.current
                    ? dict.account.logoutButton
                    : dict.account.revokeSessionButton}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
              {dict.account.accountLinkingTitle}
            </h2>
            <p className="text-xs text-[var(--okmart-muted-fg)]">
              {dict.account.accountLinkingSubtitle}
            </p>
          </div>

          {unlinkError ? (
            <Alert variant="error">
              <AlertDescription>
                {dict.account.lastMethodBlockedError}
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="space-y-2">
            {linkedMethods.map((method) => {
              const canUnlink = canUnlinkAuthMethod(
                linkedMethods,
                method.provider,
              );
              return (
                <div
                  key={method.provider}
                  className="flex flex-col gap-2 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[var(--okmart-fg)]">
                        {providerTitle(method.provider)}
                      </span>
                      <Badge variant={method.linked ? "default" : "outline"}>
                        {method.linked
                          ? dict.account.linkedLabel
                          : dict.account.notLinkedLabel}
                      </Badge>
                    </div>
                    {method.identifierPreview ? (
                      <p className="text-[var(--okmart-muted-fg)]">
                        {method.identifierPreview}
                      </p>
                    ) : null}
                  </div>

                  {method.linked ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (!canUnlink) {
                          setUnlinkError(true);
                          return;
                        }
                        setUnlinkError(false);
                        runSensitiveAction({
                          type: "unlink",
                          provider: method.provider,
                        });
                      }}
                      className="min-h-10 shrink-0 text-xs"
                    >
                      <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.account.unlinkButton}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled
                      className="min-h-10 shrink-0 text-xs"
                    >
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.account.linkMethodButton}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          <Alert variant="info">
            <AlertDescription>
              {dict.account.linkOwnershipNote}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Dialog open={reauthOpen} onOpenChange={setReauthOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.account.reauthPromptTitle}</DialogTitle>
            <DialogDescription>
              {dict.account.reauthPromptDesc}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReauthOpen(false)}
              className="min-h-11"
            >
              {dict.account.cancelButton}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={confirmReauthAndProceed}
              className="min-h-11"
            >
              {dict.account.reauthConfirmButton}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AccountShell>
  );
}
