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
  useToast,
} from "@okmart/ui";
import type {
  AdminBannerRecord,
  AdminHomepageSectionConfig,
} from "@/lib/admin-config/types";
import { AdminOpsGuard } from "@/components/ops/admin-ops-guard";
import { useAdminConfig } from "./admin-config-provider";

export function HomepageBannersWorkspace() {
  const {
    configSnapshot,
    moveHomepageSection,
    dropHomepageSection,
    saveHomepageSection,
    publishHomepageDraft,
    rollbackHomepageVersion,
    saveBanner,
    archiveBanner,
  } = useAdminConfig();
  const { toast } = useToast();

  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [previewViewport, setPreviewViewport] = React.useState<
    "desktop" | "mobile"
  >("desktop");
  const [editingSec, setEditingSec] =
    React.useState<AdminHomepageSectionConfig | null>(null);
  const [publishOpen, setPublishOpen] = React.useState(false);

  const [editingBanner, setEditingBanner] =
    React.useState<AdminBannerRecord | null>(null);

  const sortedSections = React.useMemo(
    () => [...configSnapshot.homepageDraft].sort((a, b) => a.order - b.order),
    [configSnapshot.homepageDraft],
  );

  const handleSaveSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSec) return;
    const res = saveHomepageSection(editingSec);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Invalid section" });
      return;
    }
    toast({ variant: "success", title: "Saved homepage section draft" });
    setEditingSec(null);
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;
    const res = saveBanner(editingBanner);
    if (!res.ok) {
      toast({
        variant: "error",
        title: res.error ?? "Banner validation failed",
      });
      return;
    }
    toast({ variant: "success", title: "Saved banner (Demo)" });
    setEditingBanner(null);
  };

  return (
    <AdminOpsGuard itemId="homepage">
      <Tabs defaultValue="sections">
        <TabsList>
          <TabsTrigger value="sections">Homepage Section Builder</TabsTrigger>
          <TabsTrigger value="banners">
            Banners & Promotional Assets ({configSnapshot.banners.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sections" className="space-y-4 pt-2">
          <Alert variant="info">
            <AlertDescription className="text-xs">
              Navigation header, accessibility landmarks, and mandatory legal
              footer links are locked and cannot be removed from storefront
              layouts.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Drag-and-Drop & Accessible Ordering</CardTitle>
                    <CardDescription>
                      Aligned with the 10 B3.2 Storefront section types.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => setPublishOpen(true)}
                  >
                    Publish Layout
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {sortedSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDraggedId(sec.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedId) {
                        dropHomepageSection(draggedId, sec.id);
                        setDraggedId(null);
                      }
                    }}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{sec.type}</Badge>
                        <span className="truncate font-semibold">
                          {sec.title.en}
                        </span>
                      </div>
                      <p className="mt-0.5 text-muted-foreground">
                        Limit {sec.itemLimit} · Layout: {sec.layoutVariant}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Switch
                        checked={sec.enabled}
                        aria-label={`Enable ${sec.title.en}`}
                        onCheckedChange={(checked) =>
                          saveHomepageSection({ ...sec, enabled: checked })
                        }
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={idx === 0}
                        onClick={() => moveHomepageSection(sec.id, "up")}
                      >
                        Up
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={idx === sortedSections.length - 1}
                        onClick={() => moveHomepageSection(sec.id, "down")}
                      >
                        Down
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingSec(sec)}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      Storefront Layout Preview
                    </CardTitle>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          previewViewport === "desktop" ? "primary" : "outline"
                        }
                        onClick={() => setPreviewViewport("desktop")}
                      >
                        Desktop
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          previewViewport === "mobile" ? "primary" : "outline"
                        }
                        onClick={() => setPreviewViewport("mobile")}
                      >
                        Mobile
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div
                    className={`mx-auto space-y-2 rounded-xl border border-border bg-muted/20 p-3 text-xs ${previewViewport === "mobile" ? "max-w-[300px]" : "w-full"}`}
                  >
                    <div className="rounded bg-primary/15 px-2 py-1 font-semibold">
                      Locked Storefront Header & Navigation
                    </div>
                    {sortedSections
                      .filter((s) => s.enabled)
                      .map((s) => (
                        <div
                          key={s.id}
                          className="rounded border border-border bg-surface px-2.5 py-2"
                        >
                          <p className="font-semibold">{s.title.en}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {s.type} ({s.layoutVariant}, limit {s.itemLimit})
                          </p>
                        </div>
                      ))}
                    <div className="rounded bg-muted px-2 py-1 text-muted-foreground">
                      Locked Legal & Accessibility Footer
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Homepage Version History
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {configSnapshot.homepageHistory.map((ver) => (
                    <div
                      key={ver.id}
                      className="flex items-center justify-between rounded border border-border p-2"
                    >
                      <span>
                        <strong>{ver.versionLabel}</strong> ({ver.publishedAt})
                      </span>
                      {ver.sections.length > 0 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => rollbackHomepageVersion(ver.id)}
                        >
                          Rollback
                        </Button>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="banners" className="space-y-4 pt-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Promotional Banners</CardTitle>
                  <CardDescription>
                    Validates destination hrefs, asset paths, and optional
                    dates. Cloudinary upload integration connects in B4.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    setEditingBanner({
                      id: `ban-${Date.now()}`,
                      title: { en: "", hi: "" },
                      subtitle: { en: "", hi: "" },
                      ctaLabel: { en: "Shop Now", hi: "खरीदें" },
                      desktopImageUrl: "/images/demo/cat-produce.png",
                      mobileImageUrl: "/images/demo/cat-produce.png",
                      animatedAsset: false,
                      destinationHref: "/offers",
                      displayOrder: configSnapshot.banners.length + 1,
                      visible: true,
                      archived: false,
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                  Add Banner
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {configSnapshot.banners.map((ban) => (
                <div
                  key={ban.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-semibold">{ban.title.en}</p>
                    <p className="text-muted-foreground">
                      Link: {ban.destinationHref} · Order: {ban.displayOrder} ·{" "}
                      {ban.archived
                        ? "Archived"
                        : ban.visible
                          ? "Visible"
                          : "Hidden"}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingBanner(ban)}
                    >
                      Edit
                    </Button>
                    {!ban.archived && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => archiveBanner(ban.id)}
                      >
                        Archive
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Section Dialog */}
      <Dialog
        open={editingSec !== null}
        onOpenChange={(o) => {
          if (!o) setEditingSec(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Section ({editingSec?.type})</DialogTitle>
          </DialogHeader>
          {editingSec && (
            <form onSubmit={handleSaveSection} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="sec-en">Title (English)</Label>
                <Input
                  id="sec-en"
                  value={editingSec.title.en}
                  onChange={(e) =>
                    setEditingSec({
                      ...editingSec,
                      title: { ...editingSec.title, en: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="sec-lim">Item Limit (1–24)</Label>
                  <Input
                    id="sec-lim"
                    type="number"
                    min={1}
                    max={24}
                    value={editingSec.itemLimit}
                    onChange={(e) =>
                      setEditingSec({
                        ...editingSec,
                        itemLimit: Number(e.target.value) || 4,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Layout</Label>
                  <Select
                    value={editingSec.layoutVariant}
                    onValueChange={(v) =>
                      setEditingSec({
                        ...editingSec,
                        layoutVariant: v as "grid" | "carousel" | "banner",
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grid">Grid</SelectItem>
                      <SelectItem value="carousel">Carousel</SelectItem>
                      <SelectItem value="banner">Banner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="sec-href">View All Link</Label>
                <Input
                  id="sec-href"
                  value={editingSec.viewAllHref ?? ""}
                  onChange={(e) =>
                    setEditingSec({
                      ...editingSec,
                      viewAllHref: e.target.value,
                    })
                  }
                />
              </div>
              <DialogFooter>
                <Button type="submit" variant="primary">
                  Save Section
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Banner Dialog */}
      <Dialog
        open={editingBanner !== null}
        onOpenChange={(o) => {
          if (!o) setEditingBanner(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Promotional Banner</DialogTitle>
          </DialogHeader>
          {editingBanner && (
            <form onSubmit={handleSaveBanner} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="ban-title">Heading (English)</Label>
                <Input
                  id="ban-title"
                  value={editingBanner.title.en}
                  onChange={(e) =>
                    setEditingBanner({
                      ...editingBanner,
                      title: { ...editingBanner.title, en: e.target.value },
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ban-img">Desktop Image Reference</Label>
                <Input
                  id="ban-img"
                  value={editingBanner.desktopImageUrl}
                  onChange={(e) =>
                    setEditingBanner({
                      ...editingBanner,
                      desktopImageUrl: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ban-href">Destination URL</Label>
                <Input
                  id="ban-href"
                  value={editingBanner.destinationHref}
                  onChange={(e) =>
                    setEditingBanner({
                      ...editingBanner,
                      destinationHref: e.target.value,
                    })
                  }
                />
              </div>
              <DialogFooter>
                <Button type="submit" variant="primary">
                  Save Banner
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Publish Confirmation Dialog */}
      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Homepage Publish (Demo)</DialogTitle>
            <DialogDescription>
              Stores a versioned homepage snapshot. Storefront cross-app sync
              applies via DB in B4.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPublishOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                publishHomepageDraft();
                setPublishOpen(false);
                toast({
                  variant: "success",
                  title: "Published homepage draft snapshot",
                });
              }}
            >
              Confirm Publish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}
