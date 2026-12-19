"use client";
import { Operations } from "@/components/control/operations";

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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from "@okmart/ui";
import { formatAdminInrFromPaise } from "@/lib/admin/helpers";
import type {
  AdminCouponRecord,
  AdminDeliverySlotRecord,
  AdminDeliveryZoneRecord,
} from "@/lib/admin-config/types";
import { AdminOpsGuard } from "@/components/ops/admin-ops-guard";
import { useAdminConfig } from "./admin-config-provider";

export function CouponsWorkspace() {
  const {
    configSnapshot,
    saveCoupon,
    toggleCouponEnabled,
    toggleDailyDealActive,
  } = useAdminConfig();
  const { toast } = useToast();

  const [editing, setEditing] = React.useState<AdminCouponRecord | null>(null);

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = saveCoupon(editing);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Invalid coupon" });
      return;
    }
    toast({ variant: "success", title: "Saved coupon configuration (Demo)" });
    setEditing(null);
  };

  return (
    <AdminOpsGuard itemId="coupons">
      <Tabs defaultValue="coupons">
        <TabsList>
          <TabsTrigger value="coupons">
            Coupons ({configSnapshot.coupons.length})
          </TabsTrigger>
          <TabsTrigger value="deals">
            Daily Deals & Featured ({configSnapshot.dailyDeals.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="coupons" className="pt-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Coupons & Discount Rules</CardTitle>
                  <CardDescription>
                    Validates discount bounds, limits, and dates; checkout
                    enforcement and anti-abuse controls execute on server in B4.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    setEditing({
                      id: `cpn-${Date.now()}`,
                      code: "",
                      discountType: "percentage",
                      discountValue: 10,
                      minOrderPaise: 19900,
                      maxDiscountPaise: 5000,
                      eligibilityScope: "all",
                      firstOrderOnly: false,
                      usageLimit: 100,
                      perCustomerLimit: 1,
                      redemptionsCount: 0,
                      stackable: false,
                      startDate: "2026-12-18",
                      endDate: "2027-02-28",
                      enabled: true,
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                  Create Coupon
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code & Scope</TableHead>
                      <TableHead>Discount / Min Order</TableHead>
                      <TableHead>Usage / Dates</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {configSnapshot.coupons.map((cpn) => (
                      <TableRow key={cpn.id}>
                        <TableCell>
                          <p className="font-mono font-bold">{cpn.code}</p>
                          <p className="text-xs text-muted-foreground">
                            {cpn.eligibilityScope}
                            {cpn.firstOrderOnly ? " · First-order" : ""}
                            {cpn.stackable ? " · Stackable" : ""}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          <p className="font-semibold">
                            {cpn.discountType === "percentage"
                              ? `${cpn.discountValue}% (Cap ${formatAdminInrFromPaise(cpn.maxDiscountPaise)})`
                              : formatAdminInrFromPaise(cpn.discountValue)}
                          </p>
                          <p className="text-muted-foreground">
                            Min {formatAdminInrFromPaise(cpn.minOrderPaise)}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          <p>
                            {cpn.redemptionsCount}/{cpn.usageLimit} (
                            {cpn.perCustomerLimit}/user)
                          </p>
                          <p className="text-muted-foreground">
                            {cpn.startDate} → {cpn.endDate}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={cpn.enabled}
                            aria-label={`Toggle ${cpn.code}`}
                            onCheckedChange={() => toggleCouponEnabled(cpn.id)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditing(cpn)}
                          >
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deals" className="pt-2">
          <Card>
            <CardHeader>
              <CardTitle>Daily Deals & Featured Merchandising</CardTitle>
              <CardDescription>
                Toggle synthetic featured spotlight items without inventing
                unconfigured flash countdowns.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {configSnapshot.dailyDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-semibold">{deal.title}</p>
                    <p className="text-muted-foreground tabular-nums">
                      Collection: {deal.featuredCollectionTag} · Price:{" "}
                      {formatAdminInrFromPaise(deal.dealPricePaise)}
                    </p>
                  </div>
                  <Switch
                    checked={deal.active}
                    aria-label={`Activate ${deal.title}`}
                    onCheckedChange={() => toggleDailyDealActive(deal.id)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog
        open={editing !== null}
        onOpenChange={(o) => {
          if (!o) setEditing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Coupon Editor</DialogTitle>
          </DialogHeader>
          {editing && (
            <form onSubmit={handleSaveCoupon} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="cpn-code">Coupon Code</Label>
                  <Input
                    id="cpn-code"
                    value={editing.code}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>Discount Type</Label>
                  <Select
                    value={editing.discountType}
                    onValueChange={(v) =>
                      setEditing({
                        ...editing,
                        discountType: v as "percentage" | "fixed",
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed (Paise)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="cpn-val">Discount Value</Label>
                  <Input
                    id="cpn-val"
                    type="number"
                    min={1}
                    value={editing.discountValue}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        discountValue: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="cpn-min">Min Order (Paise)</Label>
                  <Input
                    id="cpn-min"
                    type="number"
                    min={0}
                    value={editing.minOrderPaise}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        minOrderPaise: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="cpn-max">Max Cap (Paise)</Label>
                  <Input
                    id="cpn-max"
                    type="number"
                    min={0}
                    value={editing.maxDiscountPaise}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        maxDiscountPaise: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="cpn-start">Start Date</Label>
                  <Input
                    id="cpn-start"
                    type="date"
                    value={editing.startDate}
                    onChange={(e) =>
                      setEditing({ ...editing, startDate: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="cpn-end">Expiry Date</Label>
                  <Input
                    id="cpn-end"
                    type="date"
                    value={editing.endDate}
                    onChange={(e) =>
                      setEditing({ ...editing, endDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="submit" variant="primary">
                  Save Coupon
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}

export function DeliveryWorkspace() {
  const { configSnapshot, saveDeliveryZone, saveDeliverySlot } =
    useAdminConfig();
  const { toast } = useToast();

  const [editingZone, setEditingZone] =
    React.useState<AdminDeliveryZoneRecord | null>(null);
  const [editingSlot, setEditingSlot] =
    React.useState<AdminDeliverySlotRecord | null>(null);

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingZone) return;
    const res = saveDeliveryZone(editingZone);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Invalid zone" });
      return;
    }
    toast({ variant: "success", title: "Saved delivery zone (Demo)" });
    setEditingZone(null);
  };

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;
    const res = saveDeliverySlot(editingSlot);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Slot conflict" });
      return;
    }
    toast({ variant: "success", title: "Saved delivery slot (Demo)" });
    setEditingSlot(null);
  };

  return (
    <AdminOpsGuard itemId="delivery">
      <Operations panel="delivery" />
      <Tabs defaultValue="zones">
        <TabsList>
          <TabsTrigger value="zones">
            Delivery Zones & Fees ({configSnapshot.deliveryZones.length})
          </TabsTrigger>
          <TabsTrigger value="slots">
            Delivery Slots & Store Pickup ({configSnapshot.deliverySlots.length}
            )
          </TabsTrigger>
        </TabsList>

        <TabsContent value="zones" className="space-y-3 pt-2">
          <Alert variant="warning">
            <AlertDescription className="text-xs">
              Synthetic Development Zones Only: Pincode and radius samples are
              not live serviceability promises. No Google Maps or paid mapping
              APIs are connected.
            </AlertDescription>
          </Alert>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Zones & Fee Rules</CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    setEditingZone({
                      id: `zone-${Date.now()}`,
                      name: "",
                      zoneType: "pincode",
                      pincodes: ["110020"],
                      feeModel: "fixed",
                      fixedFeePaise: 2500,
                      freeDeliveryThresholdPaise: 29900,
                      smallCartFeePaise: 1500,
                      minOrderPaise: 9900,
                      priority: configSnapshot.deliveryZones.length + 1,
                      active: true,
                      isSyntheticDemo: true,
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                  Add Zone
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {configSnapshot.deliveryZones.map((zone) => (
                <div
                  key={zone.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{zone.name}</span>
                      <Badge variant="outline">{zone.zoneType}</Badge>
                      <Badge variant={zone.active ? "success" : "outline"}>
                        Priority {zone.priority}
                      </Badge>
                    </div>
                    <p className="mt-1 text-muted-foreground tabular-nums">
                      Pincodes: {zone.pincodes.join(", ") || "—"} · Fixed Fee:{" "}
                      {formatAdminInrFromPaise(zone.fixedFeePaise)} · Min Order:{" "}
                      {formatAdminInrFromPaise(zone.minOrderPaise)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingZone(zone)}
                  >
                    Edit
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="slots" className="pt-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Scheduled Slots, Instant & Store Pickup</CardTitle>
                  <CardDescription>
                    Validates non-overlapping active schedules per fulfillment
                    mode and positive capacity.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    setEditingSlot({
                      id: `slot-${Date.now()}`,
                      label: "",
                      fulfillmentType: "scheduled",
                      startTime: "18:30",
                      endTime: "20:00",
                      capacity: 20,
                      bookedCount: 0,
                      active: true,
                      respectOperatingHours: true,
                      respectHolidays: true,
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                  Add Slot
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {configSnapshot.deliverySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-semibold">{slot.label}</p>
                    <p className="text-muted-foreground tabular-nums">
                      {slot.fulfillmentType} · {slot.startTime}–{slot.endTime} ·
                      Booked {slot.bookedCount}/{slot.capacity}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingSlot(slot)}
                  >
                    Edit
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Zone */}
      <Dialog
        open={editingZone !== null}
        onOpenChange={(o) => {
          if (!o) setEditingZone(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Delivery Zone</DialogTitle>
          </DialogHeader>
          {editingZone && (
            <form onSubmit={handleSaveZone} className="space-y-3 text-sm">
              <div className="space-y-1">
                <Label htmlFor="zn-name">Zone Name</Label>
                <Input
                  id="zn-name"
                  value={editingZone.name}
                  onChange={(e) =>
                    setEditingZone({ ...editingZone, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="zn-pins">Pincodes (comma-separated)</Label>
                  <Input
                    id="zn-pins"
                    value={editingZone.pincodes.join(", ")}
                    onChange={(e) =>
                      setEditingZone({
                        ...editingZone,
                        pincodes: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="zn-fee">Fixed Fee (Paise)</Label>
                  <Input
                    id="zn-fee"
                    type="number"
                    min={0}
                    value={editingZone.fixedFeePaise}
                    onChange={(e) =>
                      setEditingZone({
                        ...editingZone,
                        fixedFeePaise: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" variant="primary">
                  Save Zone
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Slot */}
      <Dialog
        open={editingSlot !== null}
        onOpenChange={(o) => {
          if (!o) setEditingSlot(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Delivery / Pickup Slot</DialogTitle>
          </DialogHeader>
          {editingSlot && (
            <form onSubmit={handleSaveSlot} className="space-y-3 text-sm">
              <div className="space-y-1">
                <Label htmlFor="sl-lbl">Slot Label</Label>
                <Input
                  id="sl-lbl"
                  value={editingSlot.label}
                  onChange={(e) =>
                    setEditingSlot({ ...editingSlot, label: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="sl-start">Start</Label>
                  <Input
                    id="sl-start"
                    type="time"
                    value={editingSlot.startTime}
                    onChange={(e) =>
                      setEditingSlot({
                        ...editingSlot,
                        startTime: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sl-end">End</Label>
                  <Input
                    id="sl-end"
                    type="time"
                    value={editingSlot.endTime}
                    onChange={(e) =>
                      setEditingSlot({
                        ...editingSlot,
                        endTime: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sl-cap">Capacity</Label>
                  <Input
                    id="sl-cap"
                    type="number"
                    min={1}
                    value={editingSlot.capacity}
                    onChange={(e) =>
                      setEditingSlot({
                        ...editingSlot,
                        capacity: Number(e.target.value) || 1,
                      })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" variant="primary">
                  Save Slot
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}
