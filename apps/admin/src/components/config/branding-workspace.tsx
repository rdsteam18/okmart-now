"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type ThemeConfigInput,
  type ThemeFontOption,
  type ThemeMode,
  sanitizeAssetRef,
  sanitizeBorderRadius,
  sanitizeHexColor,
  sanitizeStoreName,
  useToast,
} from "@okmart/ui";
import { validateBrandingPublish } from "@/lib/admin-config/helpers";
import { AdminOpsGuard } from "@/components/ops/admin-ops-guard";
import { useAdminConfig } from "./admin-config-provider";

export function BrandingWorkspace() {
  const {
    configSnapshot,
    updateThemeDraft,
    publishThemeDraft,
    resetThemeDraft,
    rollbackThemeVersion,
  } = useAdminConfig();
  const { toast } = useToast();

  const [target, setTarget] = React.useState<"storefront" | "admin">(
    "storefront",
  );
  const [previewScheme, setPreviewScheme] = React.useState<"light" | "dark">(
    "light",
  );
  const [publishDialogOpen, setPublishDialogOpen] = React.useState(false);
  const [versionLabelInput, setVersionLabelInput] = React.useState("");
  const [logoInput, setLogoInput] = React.useState("");
  const [faviconInput, setFaviconInput] = React.useState("");

  const activeDraft: ThemeConfigInput =
    target === "storefront"
      ? configSnapshot.storefrontThemeDraft
      : configSnapshot.adminThemeDraft;

  const contrastCheck = React.useMemo(
    () => validateBrandingPublish(activeDraft),
    [activeDraft],
  );

  const patchDraft = (patch: Partial<ThemeConfigInput>) => {
    updateThemeDraft(target, { ...activeDraft, ...patch });
  };

  const handlePublish = () => {
    const res = publishThemeDraft(target, versionLabelInput);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Contrast check failed" });
      return;
    }
    setPublishDialogOpen(false);
    setVersionLabelInput("");
    toast({
      variant: "success",
      title: `Published ${target} theme draft (Demo version saved)`,
    });
  };

  const previewBg =
    previewScheme === "light"
      ? (activeDraft.lightPalette?.background ?? "#F0FDF9")
      : (activeDraft.darkPalette?.background ?? "#101816");
  const previewFg =
    previewScheme === "light"
      ? (activeDraft.lightPalette?.foreground ?? "#18251F")
      : (activeDraft.darkPalette?.foreground ?? "#F1F5F3");
  const previewPrimary =
    previewScheme === "light"
      ? (activeDraft.lightPalette?.primary ?? "#047857")
      : (activeDraft.darkPalette?.primary ?? "#6EE7B7");

  return (
    <AdminOpsGuard itemId="branding">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={target === "storefront" ? "primary" : "outline"}
              onClick={() => setTarget("storefront")}
            >
              Storefront Theme (okmartnow.com)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={target === "admin" ? "primary" : "outline"}
              onClick={() => setTarget("admin")}
            >
              Independent Admin Theme
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                resetThemeDraft(target);
                toast({ variant: "info", title: "Reset draft to defaults" });
              }}
            >
              Reset Default
            </Button>
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={() => setPublishDialogOpen(true)}
            >
              Publish Draft
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Controls */}
          <Card>
            <CardHeader>
              <CardTitle>White-Label Tokens (Sanitized)</CardTitle>
              <CardDescription>
                Uses allowlisted `@okmart/ui` tokens without arbitrary CSS/JS
                injection. Persistent B4 publishing & uploads apply server-side.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="space-y-1">
                <Label htmlFor="thm-store-name">Brand Display Name</Label>
                <Input
                  id="thm-store-name"
                  value={activeDraft.storeName ?? ""}
                  onChange={(e) =>
                    patchDraft({
                      storeName: sanitizeStoreName(
                        e.target.value,
                        "OKmart Now",
                      ),
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="thm-primary">Light Primary Color</Label>
                  <Input
                    id="thm-primary"
                    value={activeDraft.lightPalette?.primary ?? "#047857"}
                    onChange={(e) =>
                      patchDraft({
                        lightPalette: {
                          ...(activeDraft.lightPalette ?? {}),
                          primary: sanitizeHexColor(e.target.value, "#047857"),
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="thm-secondary">Secondary Color</Label>
                  <Input
                    id="thm-secondary"
                    value={activeDraft.lightPalette?.secondary ?? "#FBBF24"}
                    onChange={(e) =>
                      patchDraft({
                        lightPalette: {
                          ...(activeDraft.lightPalette ?? {}),
                          secondary: sanitizeHexColor(
                            e.target.value,
                            "#FBBF24",
                          ),
                        },
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="thm-light-bg">Light Background</Label>
                  <Input
                    id="thm-light-bg"
                    value={activeDraft.lightPalette?.background ?? "#F0FDF9"}
                    onChange={(e) =>
                      patchDraft({
                        lightPalette: {
                          ...(activeDraft.lightPalette ?? {}),
                          background: sanitizeHexColor(
                            e.target.value,
                            "#F0FDF9",
                          ),
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="thm-light-fg">Light Foreground</Label>
                  <Input
                    id="thm-light-fg"
                    value={activeDraft.lightPalette?.foreground ?? "#18251F"}
                    onChange={(e) =>
                      patchDraft({
                        lightPalette: {
                          ...(activeDraft.lightPalette ?? {}),
                          foreground: sanitizeHexColor(
                            e.target.value,
                            "#18251F",
                          ),
                        },
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="thm-radius">Radius (0–24px)</Label>
                  <Input
                    id="thm-radius"
                    type="number"
                    min={0}
                    max={24}
                    value={activeDraft.borderRadius ?? 12}
                    onChange={(e) =>
                      patchDraft({
                        borderRadius: sanitizeBorderRadius(
                          Number(e.target.value),
                        ),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Typography</Label>
                  <Select
                    value={activeDraft.font ?? "inter-noto"}
                    onValueChange={(v) =>
                      patchDraft({ font: v as ThemeFontOption })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="inter-noto">
                        Inter + Noto Devanagari
                      </SelectItem>
                      <SelectItem value="system">System UI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Default Mode</Label>
                  <Select
                    value={activeDraft.defaultMode ?? "system"}
                    onValueChange={(v) =>
                      patchDraft({ defaultMode: v as ThemeMode })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">System</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="thm-logo">Logo URL (Safe Path/HTTPS)</Label>
                  <Input
                    id="thm-logo"
                    placeholder="/images/logo.png"
                    value={logoInput}
                    onChange={(e) => {
                      setLogoInput(e.target.value);
                      const clean = sanitizeAssetRef(e.target.value);
                      if (clean || !e.target.value.trim()) {
                        patchDraft({ logoRef: clean });
                      }
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="thm-fav">Favicon URL (Safe Path/HTTPS)</Label>
                  <Input
                    id="thm-fav"
                    placeholder="/favicon.ico"
                    value={faviconInput}
                    onChange={(e) => {
                      setFaviconInput(e.target.value);
                      const clean = sanitizeAssetRef(e.target.value);
                      if (clean || !e.target.value.trim()) {
                        patchDraft({ faviconRef: clean });
                      }
                    }}
                  />
                </div>
              </div>

              <Alert variant={contrastCheck.valid ? "success" : "error"}>
                <AlertDescription className="text-xs tabular-nums">
                  Contrast Check — Light: {contrastCheck.ratioLight}:1 · Dark:{" "}
                  {contrastCheck.ratioDark}:1 (Min 4.5:1 required before
                  publishing)
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Live Preview & History */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">
                    Live Responsive Theme Preview
                  </CardTitle>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPreviewScheme(
                        previewScheme === "light" ? "dark" : "light",
                      )
                    }
                  >
                    Preview: {previewScheme}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  style={{
                    backgroundColor: previewBg,
                    color: previewFg,
                    borderRadius: `${activeDraft.borderRadius ?? 12}px`,
                  }}
                  className="space-y-3 border border-border p-4 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">
                      {activeDraft.storeName || "OKmart Now"}
                    </span>
                    <span
                      style={{
                        backgroundColor: previewPrimary,
                        color:
                          previewScheme === "light" ? "#FFFFFF" : "#101816",
                      }}
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                    >
                      Add to Cart
                    </span>
                  </div>
                  <p className="text-xs opacity-85">
                    Fresh essentials delivered cleanly — font:{" "}
                    {activeDraft.font ?? "inter-noto"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Theme Version History & Rollback
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {configSnapshot.themeHistory.map((ver) => (
                  <div
                    key={ver.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-2.5"
                  >
                    <div>
                      <p className="font-semibold">{ver.versionLabel}</p>
                      <p className="text-muted-foreground">
                        {ver.target} · {ver.publishedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline">{ver.target}</Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const res = rollbackThemeVersion(ver.id);
                          if (res.ok) {
                            toast({
                              variant: "info",
                              title: `Rolled back to ${ver.versionLabel}`,
                            });
                          }
                        }}
                      >
                        Rollback
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={publishDialogOpen} onOpenChange={setPublishDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Theme Publish ({target})</DialogTitle>
            <DialogDescription>
              Contrast Ratio: Light {contrastCheck.ratioLight}:1 · Dark{" "}
              {contrastCheck.ratioDark}:1. Saving creates a versioned rollback
              snapshot in demo state.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="thm-ver-label">Version Label (Optional)</Label>
            <Input
              id="thm-ver-label"
              placeholder="e.g. Festive Emerald Refresh"
              value={versionLabelInput}
              onChange={(e) => setVersionLabelInput(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPublishDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" variant="primary" onClick={handlePublish}>
              Confirm Publish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}
