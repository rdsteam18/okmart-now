"use client";

import * as React from "react";
import {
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  useToast,
} from "@okmart/ui";
import { getAdminLocalizedText } from "@/lib/admin/helpers";
import {
  isValidAdminImageUrl,
  normalizeAdminSlug,
} from "@/lib/admin-ops/helpers";
import type {
  AdminBrandRecord,
  AdminCategoryNode,
} from "@/lib/admin-ops/types";
import { useAdminState } from "@/components/shell/admin-state-provider";
import { AdminOpsGuard } from "./admin-ops-guard";
import { useAdminOps } from "./admin-ops-provider";

export function CategoriesWorkspace() {
  const { locale } = useAdminState();
  const { snapshot, saveCategory, archiveCategory } = useAdminOps();
  const { toast } = useToast();

  const [editing, setEditing] = React.useState<AdminCategoryNode | null>(null);

  const catMap = React.useMemo(
    () => new Map(snapshot.categories.map((c) => [c.id, c])),
    [snapshot.categories],
  );

  const productCountByCat = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const p of snapshot.products) {
      map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    }
    return map;
  }, [snapshot.products]);

  const sortedCategories = React.useMemo(
    () =>
      [...snapshot.categories].sort(
        (a, b) =>
          a.displayOrder - b.displayOrder || a.name.en.localeCompare(b.name.en),
      ),
    [snapshot.categories],
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.en.trim()) {
      toast({ variant: "error", title: "Category English name is required." });
      return;
    }
    if (editing.imageUrl && !isValidAdminImageUrl(editing.imageUrl)) {
      toast({
        variant: "error",
        title: "Enter a valid HTTPS image URL or /images/ path.",
      });
      return;
    }

    const res = saveCategory({
      ...editing,
      slug: normalizeAdminSlug(editing.slug || editing.name.en),
    });
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Category save failed" });
      return;
    }
    toast({ variant: "success", title: "Category saved (Demo)" });
    setEditing(null);
  };

  return (
    <AdminOpsGuard itemId="categories">
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>
                  {locale === "hi" ? "श्रेणी पदानुक्रम" : "Category Hierarchy"}
                </CardTitle>
                <CardDescription>
                  Nested parent-child categories with cycle prevention, display
                  ordering, and archive dependency checks.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() =>
                  setEditing({
                    id: `cat-${Date.now()}`,
                    name: { en: "", hi: "" },
                    slug: "",
                    parentId: null,
                    displayOrder: snapshot.categories.length + 1,
                    visible: true,
                  })
                }
              >
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Add Category
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Name / Slug</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead>Linked Products</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedCategories.map((cat) => {
                    const parent = cat.parentId
                      ? catMap.get(cat.parentId)
                      : undefined;
                    return (
                      <TableRow key={cat.id}>
                        <TableCell className="tabular-nums">
                          {cat.displayOrder}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-0.5">
                            <p className="font-semibold">
                              {parent ? "↳ " : ""}
                              {getAdminLocalizedText(cat.name, locale)}
                            </p>
                            <p className="text-xs font-mono text-muted-foreground">
                              /{cat.slug}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          {parent
                            ? getAdminLocalizedText(parent.name, locale)
                            : "Top-level"}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {productCountByCat.get(cat.id) ?? 0}
                        </TableCell>
                        <TableCell>
                          <Badge variant={cat.visible ? "success" : "outline"}>
                            {cat.visible ? "Visible" : "Hidden"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setEditing(cat)}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const res = archiveCategory(cat.id);
                                if (!res.ok) {
                                  toast({
                                    variant: "warning",
                                    title: res.error ?? "Cannot hide category",
                                  });
                                } else {
                                  toast({
                                    variant: "success",
                                    title: "Category hidden in demo",
                                  });
                                }
                              }}
                            >
                              Hide
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing?.slug ? "Edit Category" : "Create Category"}
              </DialogTitle>
              <DialogDescription>
                Prevents duplicate slugs and circular parent selections.
              </DialogDescription>
            </DialogHeader>
            {editing && (
              <form onSubmit={handleSave} className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="cat-en">Name (English)</Label>
                    <Input
                      id="cat-en"
                      value={editing.name.en}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          name: { ...editing.name, en: e.target.value },
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="cat-hi">Name (Hindi)</Label>
                    <Input
                      id="cat-hi"
                      value={editing.name.hi}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          name: { ...editing.name, hi: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="cat-slug">Slug</Label>
                    <Input
                      id="cat-slug"
                      value={editing.slug}
                      onChange={(e) =>
                        setEditing({ ...editing, slug: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="cat-order">Display Order</Label>
                    <Input
                      id="cat-order"
                      type="number"
                      min={1}
                      value={editing.displayOrder}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          displayOrder: Number(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label>Parent Category</Label>
                  <Select
                    value={editing.parentId ?? "none"}
                    onValueChange={(v) =>
                      setEditing({
                        ...editing,
                        parentId: v === "none" ? null : v,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (Top-level)</SelectItem>
                      {snapshot.categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="cat-img">Image Reference (Optional)</Label>
                  <Input
                    id="cat-img"
                    placeholder="/images/demo/cat-produce.png or https://..."
                    value={editing.imageUrl ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, imageUrl: e.target.value })
                    }
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Switch
                    checked={editing.visible}
                    onCheckedChange={(checked) =>
                      setEditing({ ...editing, visible: checked })
                    }
                  />
                  <span>Visible on Storefront</span>
                </label>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    Save Category
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminOpsGuard>
  );
}

export function BrandsWorkspace() {
  const { locale } = useAdminState();
  const { snapshot, saveBrand, archiveBrand } = useAdminOps();
  const { toast } = useToast();

  const [editing, setEditing] = React.useState<AdminBrandRecord | null>(null);

  const productCountByBrand = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const p of snapshot.products) {
      if (p.brandId) {
        map.set(p.brandId, (map.get(p.brandId) ?? 0) + 1);
      }
    }
    return map;
  }, [snapshot.products]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim()) {
      toast({ variant: "error", title: "Brand name is required." });
      return;
    }
    if (editing.logoUrl && !isValidAdminImageUrl(editing.logoUrl)) {
      toast({ variant: "error", title: "Invalid brand logo URL." });
      return;
    }
    const res = saveBrand({
      ...editing,
      slug: normalizeAdminSlug(editing.slug || editing.name),
    });
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Brand save failed" });
      return;
    }
    toast({ variant: "success", title: "Brand saved (Demo)" });
    setEditing(null);
  };

  return (
    <AdminOpsGuard itemId="brands">
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>
                  {locale === "hi" ? "ब्रांड प्रबंधन" : "Brand Directory"}
                </CardTitle>
                <CardDescription>
                  Manage demonstration brands, slugs, logo references, and
                  archival dependencies.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() =>
                  setEditing({
                    id: `brand-${Date.now()}`,
                    name: "",
                    slug: "",
                    description: "",
                    visible: true,
                  })
                }
              >
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Add Brand
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Brand / Slug</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Linked Products</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {snapshot.brands.map((brand) => (
                    <TableRow key={brand.id}>
                      <TableCell>
                        <p className="font-semibold">{brand.name}</p>
                        <p className="text-xs font-mono text-muted-foreground">
                          /{brand.slug}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {brand.description || "—"}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {productCountByBrand.get(brand.id) ?? 0}
                      </TableCell>
                      <TableCell>
                        <Badge variant={brand.visible ? "success" : "outline"}>
                          {brand.visible ? "Visible" : "Hidden"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditing(brand)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const res = archiveBrand(brand.id);
                              if (!res.ok) {
                                toast({
                                  variant: "warning",
                                  title: res.error ?? "Cannot hide brand",
                                });
                              } else {
                                toast({
                                  variant: "success",
                                  title: "Brand hidden in demo",
                                });
                              }
                            }}
                          >
                            Hide
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing?.slug ? "Edit Brand" : "Create Brand"}
              </DialogTitle>
              <DialogDescription>
                Unique slug validation without implying commercial endorsement.
              </DialogDescription>
            </DialogHeader>
            {editing && (
              <form onSubmit={handleSave} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="brand-name">Brand Name</Label>
                  <Input
                    id="brand-name"
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="brand-slug">Slug</Label>
                  <Input
                    id="brand-slug"
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing({ ...editing, slug: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="brand-logo">Logo URL (Optional)</Label>
                  <Input
                    id="brand-logo"
                    value={editing.logoUrl ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, logoUrl: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="brand-desc">Description</Label>
                  <Textarea
                    id="brand-desc"
                    rows={2}
                    value={editing.description ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Switch
                    checked={editing.visible}
                    onCheckedChange={(checked) =>
                      setEditing({ ...editing, visible: checked })
                    }
                  />
                  <span>Visible on Storefront</span>
                </label>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    Save Brand
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminOpsGuard>
  );
}
