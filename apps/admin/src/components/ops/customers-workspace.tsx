"use client";

import * as React from "react";
import Link from "next/link";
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
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Search,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useToast,
} from "@okmart/ui";
import { formatAdminInrFromPaise } from "@/lib/admin/helpers";
import type { AdminCustomerRecord } from "@/lib/admin-ops/types";
import { AdminOpsGuard } from "./admin-ops-guard";
import { useAdminOps } from "./admin-ops-provider";

export function CustomersWorkspace() {
  const { snapshot, addCustomerNote, toggleCustomerStatus } = useAdminOps();
  const { toast } = useToast();

  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [noteInput, setNoteInput] = React.useState("");

  const filtered = React.useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return snapshot.customers;
    return snapshot.customers.filter(
      (c) =>
        c.name.toLowerCase().includes(clean) ||
        c.maskedEmail.toLowerCase().includes(clean) ||
        c.maskedPhone.toLowerCase().includes(clean),
    );
  }, [snapshot.customers, query]);

  const selected: AdminCustomerRecord | null = React.useMemo(
    () => snapshot.customers.find((c) => c.id === selectedId) ?? null,
    [snapshot.customers, selectedId],
  );

  const selectedOrders = React.useMemo(() => {
    if (!selected) return [];
    return snapshot.orders.filter((o) => o.customerId === selected.id);
  }, [snapshot.orders, selected]);

  const selectedKhata = React.useMemo(() => {
    if (!selected?.khataAccountId) return null;
    return (
      snapshot.khataAccounts.find((k) => k.id === selected.khataAccountId) ??
      null
    );
  }, [snapshot.khataAccounts, selected]);

  return (
    <AdminOpsGuard itemId="customers">
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Customer Directory (Masked Demo Fixtures)</CardTitle>
            <CardDescription>
              Contact details stay masked; passwords, OTPs, and auth tokens are
              never exposed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Search customers"
                placeholder="Search customer name or masked contact..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Verification & Status</TableHead>
                    <TableHead>Orders / Spend</TableHead>
                    <TableHead>Khata</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((cust) => (
                    <TableRow key={cust.id}>
                      <TableCell className="text-xs">
                        <p className="font-semibold text-sm">{cust.name}</p>
                        <p className="text-muted-foreground">
                          {cust.maskedPhone} · {cust.maskedEmail}
                        </p>
                      </TableCell>
                      <TableCell className="space-x-1">
                        <Badge
                          variant={
                            cust.verificationStatus === "verified"
                              ? "success"
                              : "warning"
                          }
                        >
                          {cust.verificationStatus}
                        </Badge>
                        <Badge
                          variant={
                            cust.status === "active" ? "outline" : "error"
                          }
                        >
                          {cust.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums">
                        {cust.ordersCount} orders ·{" "}
                        {formatAdminInrFromPaise(cust.totalSpentPaise)}
                      </TableCell>
                      <TableCell className="text-xs">
                        {cust.khataAccountId ? (
                          <Link href="/khata" className="underline">
                            Linked Khata
                          </Link>
                        ) : (
                          "None"
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedId(cust.id)}
                        >
                          View Profile
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog
          open={selected !== null}
          onOpenChange={(open) => {
            if (!open) setSelectedId(null);
          }}
        >
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selected?.name}</DialogTitle>
              <DialogDescription>
                {selected?.maskedPhone} · {selected?.maskedEmail} (Synthetic
                customer profile)
              </DialogDescription>
            </DialogHeader>
            {selected && (
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                  <div className="space-y-1">
                    <p className="font-semibold">
                      Saved Delivery Areas ({selected.addressesCount})
                    </p>
                    <p className="text-muted-foreground">
                      {selected.savedAreas.join(" · ")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={
                      selected.status === "active" ? "destructive" : "primary"
                    }
                    onClick={() => {
                      toggleCustomerStatus(selected.id);
                      toast({
                        variant: "info",
                        title:
                          "Toggled preview status (real account suspension connects in B4)",
                      });
                    }}
                  >
                    {selected.status === "active"
                      ? "Suspend Account (Demo)"
                      : "Reactivate Account (Demo)"}
                  </Button>
                </div>

                {selectedKhata && (
                  <div className="rounded-lg border border-border p-3">
                    <p className="font-semibold">
                      Khata Status: {selectedKhata.status}
                    </p>
                    <p className="tabular-nums text-muted-foreground">
                      Limit:{" "}
                      {formatAdminInrFromPaise(selectedKhata.creditLimitPaise)}{" "}
                      · Outstanding:{" "}
                      {formatAdminInrFromPaise(selectedKhata.outstandingPaise)}
                    </p>
                  </div>
                )}

                <div className="space-y-1.5 rounded-lg border border-border p-3">
                  <p className="font-semibold">
                    Order History ({selectedOrders.length})
                  </p>
                  <ul className="space-y-1">
                    {selectedOrders.map((ord) => (
                      <li key={ord.id} className="flex justify-between">
                        <span className="tabular-nums">
                          {ord.reference} ({ord.status})
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatAdminInrFromPaise(ord.totalPaise)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 rounded-lg border border-border p-3">
                  <Label htmlFor="cust-note">Customer Notes</Label>
                  <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                    {selected.notes.map((n, idx) => (
                      <li key={idx}>{n}</li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <Input
                      id="cust-note"
                      placeholder="Add internal support note..."
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const res = addCustomerNote(selected.id, noteInput);
                        if (!res.ok) {
                          toast({
                            variant: "error",
                            title: res.error ?? "Note failed",
                          });
                        } else {
                          setNoteInput("");
                          toast({ variant: "success", title: "Note added" });
                        }
                      }}
                    >
                      Save Note
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminOpsGuard>
  );
}
