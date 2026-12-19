"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Plus,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  useToast,
} from "@okmart/ui";
import { formatAdminInrFromPaise } from "@/lib/admin/helpers";
import type { StoreOperatingStatus } from "@/lib/admin/types";
import type { AdminStoreSettings } from "@/lib/admin-config/types";
import { AdminOpsGuard } from "@/components/ops/admin-ops-guard";
import { useAdminOps } from "@/components/ops/admin-ops-provider";
import { useAdminConfig } from "./admin-config-provider";

const WIZARD_STEPS = [
  "1. Business Information",
  "2. Store Branding",
  "3. Theme Configuration",
  "4. Delivery & Pickup",
  "5. Inventory Mode",
  "6. Payment Configuration",
  "7. Feature Modules",
  "8. Owner & Staff",
  "9. Review & Completion",
];

export function StoreSettingsWorkspace() {
  const { configSnapshot, saveStoreSettings } = useAdminConfig();
  const { snapshot: opsSnapshot, setInventoryMode } = useAdminOps();
  const { toast } = useToast();

  const [form, setForm] = React.useState<AdminStoreSettings>(
    configSnapshot.storeSettings,
  );
  const [holidayDate, setHolidayDate] = React.useState("2027-08-15");
  const [holidayLabel, setHolidayLabel] = React.useState("");
  const [wizardStep, setWizardStep] = React.useState(0);
  const [wizardCompleted, setWizardCompleted] = React.useState(false);

  const handleSaveSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const res = saveStoreSettings(form);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Save failed" });
      return;
    }
    toast({ variant: "success", title: "Saved store settings (Demo)" });
  };

  return (
    <AdminOpsGuard itemId="settings">
      <Tabs defaultValue="general">
        <TabsList className="flex flex-wrap gap-1 h-auto">
          <TabsTrigger value="general">Business & Tax</TabsTrigger>
          <TabsTrigger value="operations">Hours, Modes & Surge</TabsTrigger>
          <TabsTrigger value="policies">Policies & Legal</TabsTrigger>
          <TabsTrigger value="wizard">Merchant Onboarding Wizard</TabsTrigger>
        </TabsList>

        <form onSubmit={handleSaveSettings}>
          <TabsContent value="general" className="space-y-4 pt-2">
            <Card>
              <CardHeader>
                <CardTitle>Business Profile & Compliance Fields</CardTitle>
                <CardDescription>
                  Keep FSSAI, GSTIN, and merchant contact settings blank or
                  merchant-supplied (never invent registrations).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="set-merchant">Merchant Store Name</Label>
                    <Input
                      id="set-merchant"
                      value={form.merchantName}
                      onChange={(e) =>
                        setForm({ ...form, merchantName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-tagline">Store Tagline</Label>
                    <Input
                      id="set-tagline"
                      value={form.tagline}
                      onChange={(e) =>
                        setForm({ ...form, tagline: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="set-email">Support Email</Label>
                    <Input
                      id="set-email"
                      type="email"
                      value={form.supportEmail}
                      onChange={(e) =>
                        setForm({ ...form, supportEmail: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-phone">Support Phone</Label>
                    <Input
                      id="set-phone"
                      value={form.supportPhone}
                      onChange={(e) =>
                        setForm({ ...form, supportPhone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="set-address">Business Address</Label>
                  <Input
                    id="set-address"
                    value={form.businessAddress}
                    onChange={(e) =>
                      setForm({ ...form, businessAddress: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <div className="space-y-1">
                    <Label htmlFor="set-fssai">FSSAI (Optional)</Label>
                    <Input
                      id="set-fssai"
                      placeholder="14-digit FSSAI"
                      value={form.fssaiNumber}
                      onChange={(e) =>
                        setForm({ ...form, fssaiNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-gstin">GSTIN (Optional)</Label>
                    <Input
                      id="set-gstin"
                      placeholder="15-char GSTIN"
                      value={form.gstin}
                      onChange={(e) =>
                        setForm({ ...form, gstin: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-currency">Currency</Label>
                    <Input id="set-currency" value={form.currency} disabled />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-timezone">Timezone</Label>
                    <Input id="set-timezone" value={form.timezone} disabled />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Switch
                    checked={form.gstEnabled}
                    onCheckedChange={(checked) =>
                      setForm({ ...form, gstEnabled: checked })
                    }
                  />
                  <span>Enable GST Invoice Breakdown (B4 Generation)</span>
                </label>

                <Button type="submit" variant="primary">
                  Save Store Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="operations" className="space-y-4 pt-2">
            <Card>
              <CardHeader>
                <CardTitle>Operating Modes, Hours, Surge & Holidays</CardTitle>
                <CardDescription>
                  Updates operating availability in the Admin top bar
                  immediately.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label>Store Status</Label>
                    <Select
                      value={form.operatingStatus}
                      onValueChange={(v) =>
                        setForm({
                          ...form,
                          operatingStatus: v as StoreOperatingStatus,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="busy">Busy</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="set-min-ord">
                      Min Order (Paise) —{" "}
                      {formatAdminInrFromPaise(form.minOrderPaise)}
                    </Label>
                    <Input
                      id="set-min-ord"
                      type="number"
                      min={0}
                      value={form.minOrderPaise}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          minOrderPaise: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="set-surge">
                      Rain/Surge Fee (Paise) —{" "}
                      {formatAdminInrFromPaise(form.rainSurgeFeePaise)}
                    </Label>
                    <Input
                      id="set-surge"
                      type="number"
                      min={0}
                      value={form.rainSurgeFeePaise}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          rainSurgeFeePaise: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Switch
                    checked={form.rainSurgeEnabled}
                    onCheckedChange={(checked) =>
                      setForm({ ...form, rainSurgeEnabled: checked })
                    }
                  />
                  <span>Activate Rain / Surge Fee Condition</span>
                </label>

                <div className="space-y-2 rounded-lg border border-border p-3 text-xs">
                  <p className="font-semibold">Operating Hours</p>
                  {form.operatingHours.map((h, idx) => (
                    <div
                      key={h.day}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <span className="w-24 font-medium">{h.day}</span>
                      <Input
                        type="time"
                        className="h-8 w-28"
                        value={h.openTime}
                        onChange={(e) => {
                          const copy = [...form.operatingHours];
                          copy[idx] = { ...h, openTime: e.target.value };
                          setForm({ ...form, operatingHours: copy });
                        }}
                      />
                      <span>to</span>
                      <Input
                        type="time"
                        className="h-8 w-28"
                        value={h.closeTime}
                        onChange={(e) => {
                          const copy = [...form.operatingHours];
                          copy[idx] = { ...h, closeTime: e.target.value };
                          setForm({ ...form, operatingHours: copy });
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-2 rounded-lg border border-border p-3 text-xs">
                  <p className="font-semibold">Scheduled Holidays</p>
                  <ul className="space-y-1">
                    {form.holidays.map((hol) => (
                      <li key={hol.id}>
                        {hol.date} — {hol.label}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2">
                    <Input
                      type="date"
                      className="h-8 w-36"
                      value={holidayDate}
                      onChange={(e) => setHolidayDate(e.target.value)}
                    />
                    <Input
                      placeholder="Holiday name..."
                      className="h-8 flex-1"
                      value={holidayLabel}
                      onChange={(e) => setHolidayLabel(e.target.value)}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (!holidayLabel.trim()) return;
                        setForm({
                          ...form,
                          holidays: [
                            ...form.holidays,
                            {
                              id: `hol-${Date.now()}`,
                              date: holidayDate,
                              label: holidayLabel.trim(),
                              closedAllDay: true,
                            },
                          ],
                        });
                        setHolidayLabel("");
                      }}
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Add Holiday
                    </Button>
                  </div>
                </div>

                <Button type="submit" variant="primary">
                  Save Operating Config
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="policies" className="space-y-4 pt-2">
            <Card>
              <CardHeader>
                <CardTitle>Store Policies & Legal Disclosures</CardTitle>
                <CardDescription>
                  Merchant-configured delivery, return, cancellation, terms, and
                  privacy policies.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="pol-ret">Return Policy</Label>
                  <Textarea
                    id="pol-ret"
                    rows={2}
                    value={form.returnPolicyText}
                    onChange={(e) =>
                      setForm({ ...form, returnPolicyText: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pol-can">Cancellation Policy</Label>
                  <Textarea
                    id="pol-can"
                    rows={2}
                    value={form.cancellationPolicyText}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        cancellationPolicyText: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pol-terms">Terms Summary</Label>
                  <Textarea
                    id="pol-terms"
                    rows={2}
                    value={form.termsText}
                    onChange={(e) =>
                      setForm({ ...form, termsText: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pol-priv">Privacy Policy Summary</Label>
                  <Textarea
                    id="pol-priv"
                    rows={2}
                    value={form.privacyText}
                    onChange={(e) =>
                      setForm({ ...form, privacyText: e.target.value })
                    }
                  />
                </div>
                <Button type="submit" variant="primary">
                  Save Policy Draft
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </form>

        {/* 9-Step Merchant Onboarding Wizard */}
        <TabsContent value="wizard" className="pt-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>
                    Merchant Onboarding Setup Wizard (9 Steps)
                  </CardTitle>
                  <CardDescription>
                    Frontend setup workflow preview. Completing this wizard does
                    not provision databases, domains, or production readiness.
                  </CardDescription>
                </div>
                <Badge variant="outline">
                  Step {wizardStep + 1} / {WIZARD_STEPS.length}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {WIZARD_STEPS.map((label, idx) => (
                  <Button
                    key={label}
                    type="button"
                    size="sm"
                    variant={wizardStep === idx ? "primary" : "outline"}
                    onClick={() => setWizardStep(idx)}
                  >
                    {label}
                  </Button>
                ))}
              </div>

              <div className="space-y-3 rounded-xl border border-border p-4 text-sm">
                <p className="font-semibold">{WIZARD_STEPS[wizardStep]}</p>

                {wizardStep === 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="wiz-name">Merchant Name</Label>
                    <Input
                      id="wiz-name"
                      value={form.merchantName}
                      onChange={(e) =>
                        setForm({ ...form, merchantName: e.target.value })
                      }
                    />
                  </div>
                )}

                {wizardStep === 1 && (
                  <p className="text-xs text-muted-foreground">
                    Storefront name:{" "}
                    <strong>
                      {configSnapshot.storefrontThemeDraft.storeName ??
                        form.merchantName}
                    </strong>{" "}
                    (Manage assets in Theme & Branding).
                  </p>
                )}

                {wizardStep === 2 && (
                  <p className="text-xs text-muted-foreground">
                    Primary Brand Color:{" "}
                    <strong>
                      {configSnapshot.storefrontThemeDraft.lightPalette
                        ?.primary ?? "#047857"}
                    </strong>
                    , Radius:{" "}
                    {configSnapshot.storefrontThemeDraft.borderRadius ?? 12}
                    px.
                  </p>
                )}

                {wizardStep === 3 && (
                  <p className="text-xs text-muted-foreground">
                    Configured Delivery Zones:{" "}
                    <strong>{configSnapshot.deliveryZones.length}</strong> ·
                    Delivery/Pickup Slots:{" "}
                    <strong>{configSnapshot.deliverySlots.length}</strong>.
                  </p>
                )}

                {wizardStep === 4 && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Choose independent inventory or connect your POS from{" "}
                      <a className="underline font-semibold" href="/operations">
                        Store operations
                      </a>
                      . After connecting, the POS controls stock and prices.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          opsSnapshot.inventoryMode === "independent"
                            ? "primary"
                            : "outline"
                        }
                        onClick={() => setInventoryMode("independent")}
                      >
                        Independent Online Inventory (V1)
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          opsSnapshot.inventoryMode === "external_pos"
                            ? "primary"
                            : "outline"
                        }
                        onClick={() => setInventoryMode("external_pos")}
                      >
                        Preview external inventory lock
                      </Button>
                    </div>
                  </div>
                )}

                {wizardStep === 5 && (
                  <p className="text-xs text-muted-foreground">
                    Payment methods configured in integrations: COD, Manual UPI
                    QR, Razorpay (B4 secrets), Khata Credit.
                  </p>
                )}

                {wizardStep === 6 && (
                  <p className="text-xs text-muted-foreground">
                    Active Feature Modules:{" "}
                    {
                      configSnapshot.featureModulesMeta.filter((m) => m.enabled)
                        .length
                    }{" "}
                    enabled (Mandatory security controls always locked).
                  </p>
                )}

                {wizardStep === 7 && (
                  <p className="text-xs text-muted-foreground">
                    Configured Staff Members:{" "}
                    <strong>{configSnapshot.staffMembers.length}</strong>{" "}
                    (Active Owners ≥ 1).
                  </p>
                )}

                {wizardStep === 8 && (
                  <Alert variant="warning">
                    <AlertTitle>
                      Onboarding Summary Ready (Frontend Preview Only)
                    </AlertTitle>
                    <AlertDescription className="text-xs">
                      Merchant: {form.merchantName} · Inventory:{" "}
                      {opsSnapshot.inventoryMode} · Completing this wizard saves
                      your demo session configuration only. Provisioning Neon
                      DB, Better Auth, and domains happens during B4–B5
                      deployment.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {wizardCompleted && (
                <Alert variant="success">
                  <AlertDescription className="text-xs">
                    Onboarding review saved in session preview (not marked
                    production-ready).
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  disabled={wizardStep === 0}
                  onClick={() => setWizardStep((s) => Math.max(0, s - 1))}
                >
                  Previous Step
                </Button>
                {wizardStep < WIZARD_STEPS.length - 1 ? (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => {
                      if (wizardStep === 0 && !form.merchantName.trim()) {
                        toast({
                          variant: "error",
                          title: "Merchant name is required first.",
                        });
                        return;
                      }
                      setWizardStep((s) =>
                        Math.min(WIZARD_STEPS.length - 1, s + 1),
                      );
                    }}
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => {
                      saveStoreSettings(form);
                      setWizardCompleted(true);
                      toast({
                        variant: "success",
                        title: "Saved demo onboarding configuration",
                      });
                    }}
                  >
                    Complete Onboarding Preview
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminOpsGuard>
  );
}
