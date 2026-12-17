"use client";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Download,
  Input,
  Label,
  UserX,
} from "@okmart/ui";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface PrivacyDataViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
}

export function PrivacyDataView({
  authConfig,
  isDemoMode,
}: PrivacyDataViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const exportRequest = useStorefrontStore((s) => s.exportRequest);
  const deletionRequest = useStorefrontStore((s) => s.deletionRequest);
  const submitDemoPrivacyRequest = useStorefrontStore(
    (s) => s.submitDemoPrivacyRequest,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [confirmWord, setConfirmWord] = React.useState("");

  const canConfirmDeletion = confirmWord.trim().toUpperCase() === "DELETE";

  return (
    <AccountShell
      title={dict.account.privacyTitle}
      subtitle={dict.account.privacySubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <Alert variant="info">
        <AlertDescription>{dict.account.dpdpDisclaimer}</AlertDescription>
      </Alert>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
              {dict.account.exportHeading}
            </h2>
            <p className="text-xs text-[var(--okmart-muted-fg)]">
              {dict.account.exportDesc}
            </p>
            {exportRequest.status === "pending_backend_b4" ? (
              <p className="text-xs font-semibold text-[var(--okmart-primary)]">
                {dict.account.exportPendingLabel}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Button asChild variant="outline" size="sm" className="min-h-11">
              <Link href="/privacy-policy">
                {dict.account.privacyPolicyLink}
              </Link>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={exportRequest.status === "pending_backend_b4"}
              onClick={() => submitDemoPrivacyRequest("data_export")}
              className="min-h-11"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {dict.account.exportButton}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
              {dict.account.deleteAccountHeading}
            </h2>
            <p className="text-xs text-[var(--okmart-muted-fg)]">
              {dict.account.deleteAccountDesc}
            </p>
            {deletionRequest.status === "pending_backend_b4" ? (
              <p className="text-xs font-semibold text-[var(--okmart-error)]">
                {dict.account.deletePendingLabel}
              </p>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={deletionRequest.status === "pending_backend_b4"}
            onClick={() => setDeleteDialogOpen(true)}
            className="min-h-11 shrink-0 text-[var(--okmart-error)]"
          >
            <UserX className="h-4 w-4" aria-hidden="true" />
            {dict.account.deleteAccountButton}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.account.deleteAccountConfirmTitle}</DialogTitle>
            <DialogDescription>
              {dict.account.deleteAccountConfirmDesc}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="privacy-delete-confirm">
              {dict.account.deleteConfirmPlaceholder}
            </Label>
            <Input
              id="privacy-delete-confirm"
              value={confirmWord}
              onChange={(e) => setConfirmWord(e.target.value)}
              placeholder="DELETE"
              className="min-h-11"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setConfirmWord("");
              }}
              className="min-h-11"
            >
              {dict.account.cancelButton}
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={!canConfirmDeletion}
              onClick={() => {
                submitDemoPrivacyRequest("account_deletion");
                setDeleteDialogOpen(false);
                setConfirmWord("");
              }}
              className="min-h-11"
            >
              {dict.account.deleteAccountButton}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AccountShell>
  );
}
