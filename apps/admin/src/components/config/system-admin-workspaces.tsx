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
  Checkbox,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from "@okmart/ui";
import type { AdminPermission, AdminRoleId } from "@/lib/admin/types";
import type {
  AdminFeatureModuleMeta,
  AdminStaffMemberRecord,
} from "@/lib/admin-config/types";
import { AdminOpsGuard } from "@/components/ops/admin-ops-guard";
import { useAdminConfig } from "./admin-config-provider";

const ALL_GRANULAR_PERMS: AdminPermission[] = [
  "dashboard:view",
  "orders:manage",
  "catalog:manage",
  "inventory:manage",
  "customers:manage",
  "payments:verify",
  "khata:manage",
  "delivery:manage",
  "marketing:manage",
  "procurement:manage",
  "expenses:manage",
  "reports:view",
  "settings:manage",
  "staff:manage",
  "security:view",
  "integrations:manage",
];

export function ModulesWorkspace() {
  const { configSnapshot, toggleFeatureModule } = useAdminConfig();
  const { toast } = useToast();

  const [pendingToggle, setPendingToggle] = React.useState<{
    meta: AdminFeatureModuleMeta;
    nextEnabled: boolean;
  } | null>(null);

  const handleConfirm = () => {
    if (!pendingToggle) return;
    const res = toggleFeatureModule(
      pendingToggle.meta.key,
      pendingToggle.nextEnabled,
    );
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Module change blocked" });
      setPendingToggle(null);
      return;
    }
    toast({
      variant: "success",
      title: `${pendingToggle.meta.label} ${pendingToggle.nextEnabled ? "enabled" : "disabled"} (Demo)`,
    });
    setPendingToggle(null);
  };

  return (
    <AdminOpsGuard itemId="modules">
      <div className="space-y-4">
        <Alert variant="info">
          <AlertDescription className="text-xs">
            Security controls (Authentication, RBAC, Validation, Audit Logs) are
            mandatory and cannot be disabled. V2/V3 capabilities remain locked
            until their scheduled releases.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Feature Module Management</CardTitle>
            <CardDescription>
              Dependency-aware configuration for V1 commerce features.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {configSnapshot.featureModulesMeta.map((mod) => (
              <div
                key={mod.key}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold">{mod.label}</span>
                    <Badge
                      variant={
                        mod.releaseVersion === "V1" ? "default" : "outline"
                      }
                    >
                      {mod.releaseVersion}
                    </Badge>
                    {mod.lockedMandatory && (
                      <Badge variant="success">Mandatory</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">
                    {mod.healthLabel} · Permission: {mod.requiredPermission}
                    {mod.dependsOn.length > 0
                      ? ` · Requires: ${mod.dependsOn.join(", ")}`
                      : ""}
                  </p>
                </div>

                <Switch
                  checked={mod.enabled}
                  disabled={mod.lockedMandatory || mod.releaseVersion !== "V1"}
                  aria-label={`Toggle ${mod.label}`}
                  onCheckedChange={(checked) =>
                    setPendingToggle({ meta: mod, nextEnabled: checked })
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={pendingToggle !== null}
        onOpenChange={(o) => {
          if (!o) setPendingToggle(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Feature Module Change</DialogTitle>
            <DialogDescription>
              {pendingToggle?.nextEnabled ? "Enable" : "Disable"} module &ldquo;
              {pendingToggle?.meta.label}&rdquo;? Historical records remain
              preserved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingToggle(null)}
            >
              Cancel
            </Button>
            <Button type="button" variant="primary" onClick={handleConfirm}>
              Confirm Change
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}

export function StaffWorkspace() {
  const { configSnapshot, saveStaffMember, removeStaffMember } =
    useAdminConfig();
  const { toast } = useToast();

  const [editing, setEditing] = React.useState<AdminStaffMemberRecord | null>(
    null,
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = saveStaffMember(editing);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Staff update blocked" });
      return;
    }
    toast({
      variant: "success",
      title: "Saved staff permissions preview (Requires B4 Better Auth MFA)",
    });
    setEditing(null);
  };

  return (
    <AdminOpsGuard itemId="staff">
      <div className="space-y-4">
        <Alert variant="warning">
          <AlertDescription className="text-xs">
            Client-side roles & invitations are UI previews only. Last active
            Owner cannot be demoted or removed. Real Better Auth staff sessions
            & reauthentication enforce in B4.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Staff & Permissions Directory</CardTitle>
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={() =>
                  setEditing({
                    id: `stf-${Date.now()}`,
                    name: "",
                    maskedEmail: "n***w@example.com",
                    roleId: "custom",
                    customPermissions: ["dashboard:view", "orders:manage"],
                    status: "invited",
                    mfaEnabled: false,
                  })
                }
              >
                <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                Prepare Staff Invite
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>MFA & Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {configSnapshot.staffMembers.map((stf) => (
                    <TableRow key={stf.id}>
                      <TableCell className="text-xs">
                        <p className="text-sm font-semibold">{stf.name}</p>
                        <p className="text-muted-foreground">
                          {stf.maskedEmail}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{stf.roleId}</Badge>
                      </TableCell>
                      <TableCell className="space-x-1">
                        <Badge variant={stf.mfaEnabled ? "success" : "warning"}>
                          {stf.mfaEnabled ? "MFA On" : "MFA Pending"}
                        </Badge>
                        <Badge variant="secondary">{stf.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditing(stf)}
                          >
                            Edit Role
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              const res = removeStaffMember(stf.id);
                              if (!res.ok) {
                                toast({
                                  variant: "error",
                                  title: res.error ?? "Cannot remove",
                                });
                              } else {
                                toast({
                                  variant: "info",
                                  title: "Removed staff entry (Demo)",
                                });
                              }
                            }}
                          >
                            Remove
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
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(o) => {
          if (!o) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Staff Role & Permissions</DialogTitle>
          </DialogHeader>
          {editing && (
            <form onSubmit={handleSave} className="space-y-3 text-sm">
              <div className="space-y-1">
                <Label htmlFor="stf-name">Staff Display Name</Label>
                <Input
                  id="stf-name"
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label>Role</Label>
                  <Select
                    value={editing.roleId}
                    onValueChange={(v) =>
                      setEditing({ ...editing, roleId: v as AdminRoleId })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="packer">Packer</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Account Status</Label>
                  <Select
                    value={editing.status}
                    onValueChange={(v) =>
                      setEditing({
                        ...editing,
                        status: v as AdminStaffMemberRecord["status"],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="invited">Invited</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {editing.roleId === "custom" && (
                <div className="space-y-1.5 rounded-lg border border-border p-3 text-xs">
                  <p className="font-semibold">Granular Custom Permissions</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ALL_GRANULAR_PERMS.map((perm) => {
                      const list = editing.customPermissions ?? [];
                      const checked = list.includes(perm);
                      return (
                        <label
                          key={perm}
                          className="flex cursor-pointer items-center gap-1.5"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() =>
                              setEditing({
                                ...editing,
                                customPermissions: checked
                                  ? list.filter((p) => p !== perm)
                                  : [...list, perm],
                              })
                            }
                          />
                          <span>{perm}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button type="submit" variant="primary">
                  Confirm Role Change
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}

export function SecurityWorkspace() {
  const { configSnapshot, revokeAdminSession, requestBackupRestorePreview } =
    useAdminConfig();
  const { toast } = useToast();

  return (
    <AdminOpsGuard itemId="security">
      <div className="space-y-4">
        <Alert variant="warning">
          <AlertDescription className="text-xs">
            Synthetic Security & Operations Telemetry Only. Real backups, MFA
            enforcement, session tokens, and audit persistence execute on server
            in B4–B5.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="audit">
          <TabsList className="flex flex-wrap gap-1 h-auto">
            <TabsTrigger value="audit">
              Audit Logs ({configSnapshot.auditLogs.length})
            </TabsTrigger>
            <TabsTrigger value="sessions">
              Active Sessions & MFA ({configSnapshot.adminSessions.length})
            </TabsTrigger>
            <TabsTrigger value="backups">Backups & Health</TabsTrigger>
          </TabsList>

          <TabsContent value="audit" className="pt-2">
            <Card>
              <CardHeader>
                <CardTitle>Admin Audit Trail (Demo)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {configSnapshot.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-2.5"
                  >
                    <div>
                      <p className="font-semibold">
                        {log.action} ({log.target})
                      </p>
                      <p className="text-muted-foreground">
                        {log.actor} · {log.timestamp}
                      </p>
                    </div>
                    <Badge
                      variant={
                        log.severity === "high_risk"
                          ? "error"
                          : log.severity === "warning"
                            ? "warning"
                            : "outline"
                      }
                    >
                      {log.severity}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-3 pt-2">
            <Card>
              <CardHeader>
                <CardTitle>Admin Sessions & MFA Policy</CardTitle>
                <CardDescription>
                  MFA is mandatory for privileged Admin roles in production
                  (B4).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {configSnapshot.adminSessions.map((ses) => (
                  <div
                    key={ses.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{ses.deviceLabel}</p>
                      <p className="text-muted-foreground">
                        {ses.locationLabel} · {ses.lastActive}
                      </p>
                    </div>
                    {ses.current ? (
                      <Badge variant="success">Current Preview</Badge>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => revokeAdminSession(ses.id)}
                      >
                        Revoke (Demo)
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="backups" className="pt-2">
            <Card>
              <CardHeader>
                <CardTitle>
                  Database Backups & Non-Destructive Restore
                </CardTitle>
                <CardDescription>
                  Snapshot scheduling and recovery testing finalize in B5.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {configSnapshot.backups.map((bak) => (
                  <div
                    key={bak.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{bak.scope}</p>
                      <p className="text-muted-foreground">
                        {bak.timestamp} · {bak.note}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        requestBackupRestorePreview(bak.id);
                        toast({
                          variant: "info",
                          title:
                            "Logged non-destructive restore preview request",
                        });
                      }}
                    >
                      Request Restore Review
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminOpsGuard>
  );
}

export function IntegrationsWorkspace() {
  const { configSnapshot } = useAdminConfig();

  return (
    <AdminOpsGuard itemId="integrations">
      <div className="space-y-4">
        <Alert variant="info">
          <AlertTitle>Integration Boundary & Secret Protection</AlertTitle>
          <AlertDescription className="text-xs">
            Real API keys and webhook secrets live exclusively in encrypted B4
            server storage (`APP_ENCRYPTION_KEY`) and `@okmart/config/server`.
            Demonstration forms never accept raw production secrets or trigger
            live external calls.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {configSnapshot.integrations.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">{item.name}</CardTitle>
                  <div className="flex gap-1.5">
                    <Badge
                      variant={
                        item.releaseScope === "V1" ? "default" : "outline"
                      }
                    >
                      {item.releaseScope}
                    </Badge>
                    <Badge
                      variant={
                        item.status === "configured_masked"
                          ? "success"
                          : item.status === "planned_v2"
                            ? "outline"
                            : "warning"
                      }
                    >
                      {item.status === "configured_masked"
                        ? "Ready (Merchant DB)"
                        : item.status === "planned_v2"
                          ? "Planned V2"
                          : "Env Pending (B4)"}
                    </Badge>
                  </div>
                </div>
                <CardDescription>{item.category}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p>{item.requirementsSummary}</p>
                {item.maskedKeyHint && (
                  <p className="rounded bg-muted px-2 py-1 font-mono text-[11px]">
                    {item.maskedKeyHint}
                  </p>
                )}
                <div className="flex flex-wrap gap-1">
                  {item.capabilities.map((cap) => (
                    <Badge key={cap} variant="secondary">
                      {cap}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminOpsGuard>
  );
}
