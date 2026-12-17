"use client";

import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";
import { Alert, AlertDescription, AlertTitle } from "./alert";
import { Badge } from "./badge";
import { Button, IconButton } from "./button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";
import { Checkbox } from "./checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Menu, Search, Settings, SlidersHorizontal } from "./icons";
import { Input } from "./input";
import { Label } from "./label";
import { Pagination } from "./pagination";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Separator } from "./separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet";
import { Skeleton } from "./skeleton";
import { Spinner } from "./spinner";
import { EmptyState, ErrorState, LoadingState } from "./states";
import { Switch } from "./switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Textarea } from "./textarea";
import { useToast } from "./toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { ThemeToggle } from "../theme/theme-toggle";
import { useTheme } from "../theme/theme-provider";

export interface DesignSystemPreviewProps {
  appLabel: string;
}

const COLOR_SWATCHES = [
  {
    name: "Primary",
    bg: "var(--okmart-primary)",
    fg: "var(--okmart-primary-fg)",
  },
  {
    name: "Secondary",
    bg: "var(--okmart-secondary)",
    fg: "var(--okmart-secondary-fg)",
  },
  { name: "Background", bg: "var(--okmart-bg)", fg: "var(--okmart-fg)" },
  {
    name: "Surface",
    bg: "var(--okmart-surface)",
    fg: "var(--okmart-surface-fg)",
  },
  { name: "Muted", bg: "var(--okmart-muted)", fg: "var(--okmart-muted-fg)" },
  {
    name: "Success",
    bg: "var(--okmart-success)",
    fg: "var(--okmart-success-fg)",
  },
  {
    name: "Warning",
    bg: "var(--okmart-warning)",
    fg: "var(--okmart-warning-fg)",
  },
  { name: "Error", bg: "var(--okmart-error)", fg: "var(--okmart-error-fg)" },
] as const;

const TOKEN_SPEC_ROWS = [
  { token: "--okmart-radius", role: "Default corner radius", sample: "12px" },
  {
    token: "--okmart-primary",
    role: "Primary brand action",
    sample: "#047857 / #6EE7B7",
  },
  { token: "--okmart-secondary", role: "Secondary accent", sample: "#FBBF24" },
] as const;

export function DesignSystemPreview({ appLabel }: DesignSystemPreviewProps) {
  const { toast } = useToast();
  const { mode, resolvedTheme, config } = useTheme();
  const [checked, setChecked] = React.useState(true);
  const [switchOn, setSwitchOn] = React.useState(true);
  const [radioValue, setRadioValue] = React.useState("standard");
  const [selectValue, setSelectValue] = React.useState("en");
  const [page, setPage] = React.useState(1);

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-4 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-5 shadow-[var(--okmart-shadow-sm)] sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Dev Preview</Badge>
            <Badge variant="secondary">{appLabel}</Badge>
            <Badge variant="outline">
              Mode: {mode} ({resolvedTheme})
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {config.storeName} — Shared Design System
          </h1>
          <p className="text-sm text-[var(--okmart-muted-fg)]">
            Development-only preview of @okmart/ui tokens, typography, and
            components.
          </p>
        </div>
        <ThemeToggle />
      </header>

      {/* Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Color Tokens</CardTitle>
          <CardDescription>
            Modern Emerald light and dark palette pairs with accessible
            foreground contrast.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLOR_SWATCHES.map((swatch) => (
            <div
              key={swatch.name}
              className="flex min-h-16 flex-col justify-between rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] p-3 text-xs font-semibold"
              style={{ backgroundColor: swatch.bg, color: swatch.fg }}
            >
              <span>{swatch.name}</span>
              <span className="font-normal">Token Pair</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Typography */}
      <Card>
        <CardHeader>
          <CardTitle>Typography</CardTitle>
          <CardDescription>
            Bundled Inter (English), Noto Sans Devanagari (Hindi), and tabular
            numerals.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-2xl font-bold tracking-tight">
            English Heading — Fresh essentials delivered fast
          </p>
          <p className="text-lg font-semibold" lang="hi">
            हिन्दी शीर्षक — ताज़ा किराना और दैनिक आवश्यकताएँ
          </p>
          <p className="text-sm text-[var(--okmart-muted-fg)]">
            Tabular numerals sample:{" "}
            <span className="font-semibold text-[var(--okmart-fg)] tabular-nums">
              ₹1,249.00 · 18:45 · #0042
            </span>
          </p>
        </CardContent>
      </Card>

      {/* Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Buttons &amp; Actions</CardTitle>
          <CardDescription>
            44px mobile touch targets, consistent variants, and visible focus
            rings.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button disabled>Disabled</Button>
          <IconButton aria-label="Search preview">
            <Search className="h-4 w-4" aria-hidden="true" />
          </IconButton>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton variant="ghost" aria-label="Settings preview">
                <Settings className="h-4 w-4" aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Tooltip sample</TooltipContent>
          </Tooltip>
        </CardContent>
      </Card>

      {/* Form Inputs */}
      <Card>
        <CardHeader>
          <CardTitle>Form Controls</CardTitle>
          <CardDescription>
            Accessible labels, Radix primitives, and semantic error/disabled
            states.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="preview-input">Store Label Input</Label>
            <Input id="preview-input" placeholder="Enter sample value..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="preview-select">Language Option</Label>
            <Select value={selectValue} onValueChange={setSelectValue}>
              <SelectTrigger id="preview-select">
                <SelectValue placeholder="Choose language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English (Inter)</SelectItem>
                <SelectItem value="hi">Hindi (Noto Sans Devanagari)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="preview-textarea">Notes</Label>
            <Textarea
              id="preview-textarea"
              placeholder="Static demonstration textarea..."
            />
          </div>
          <div className="flex items-center gap-3">
            <Checkbox
              id="preview-checkbox"
              checked={checked}
              onCheckedChange={(v) => setChecked(v === true)}
            />
            <Label htmlFor="preview-checkbox">Accessible checkbox</Label>
          </div>
          <div className="flex items-center gap-3">
            <Switch
              id="preview-switch"
              checked={switchOn}
              onCheckedChange={setSwitchOn}
            />
            <Label htmlFor="preview-switch">Accessible switch</Label>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Delivery Window Option</Label>
            <RadioGroup
              value={radioValue}
              onValueChange={setRadioValue}
              className="flex flex-wrap gap-6"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="standard" id="r-standard" />
                <Label htmlFor="r-standard">Standard</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="express" id="r-express" />
                <Label htmlFor="r-express">Express</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      {/* Dialog, Sheet, Dropdown */}
      <Card>
        <CardHeader>
          <CardTitle>Overlays &amp; Menus</CardTitle>
          <CardDescription>
            Keyboard-accessible Dialog, Sheet, and DropdownMenu primitives.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open Dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dialog Sample</DialogTitle>
                <DialogDescription>
                  Escape closes this dialog and restores focus cleanly.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="primary">Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">
                <Menu className="h-4 w-4" aria-hidden="true" />
                <span>Open Sheet</span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Navigation Sheet</SheetTitle>
                <SheetDescription>
                  Drawer overlay built on shared surface and border tokens.
                </SheetDescription>
              </SheetHeader>
              <SheetFooter>
                <SheetClose asChild>
                  <Button variant="primary">Done</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Dropdown Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() =>
                  toast({
                    title: "Action selected",
                    description: "Dropdown item triggered accessible toast.",
                    variant: "success",
                  })
                }
              >
                Trigger Toast Notification
              </DropdownMenuItem>
              <DropdownMenuItem>Secondary Option</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardContent>
      </Card>

      {/* Tabs, Table, Pagination, Accordion */}
      <Card>
        <CardHeader>
          <CardTitle>Tabs, Table &amp; Accordion</CardTitle>
          <CardDescription>
            Structured containers and data primitives.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="tokens">
            <TabsList>
              <TabsTrigger value="tokens">Token Table</TabsTrigger>
              <TabsTrigger value="faq">Accordion</TabsTrigger>
            </TabsList>
            <TabsContent value="tokens" className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Token</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Sample</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TOKEN_SPEC_ROWS.map((row) => (
                    <TableRow key={row.token}>
                      <TableCell className="font-mono text-xs">
                        {row.token}
                      </TableCell>
                      <TableCell>{row.role}</TableCell>
                      <TableCell className="tabular-nums">
                        {row.sample}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination
                currentPage={page}
                totalPages={3}
                onPageChange={setPage}
              />
            </TabsContent>
            <TabsContent value="faq">
              <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                  <AccordionTrigger>Theme persistence scope</AccordionTrigger>
                  <AccordionContent>
                    Storefront and Admin store preferences under separate
                    localStorage keys.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>White-label token safety</AccordionTrigger>
                  <AccordionContent>
                    Only allowlisted hex colors, safe asset paths, and bounded
                    radius values apply.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Alerts, Badges & Toasts */}
      <Card>
        <CardHeader>
          <CardTitle>Alerts, Badges &amp; Toast</CardTitle>
          <CardDescription>
            Semantic feedback states with accessible status/alert roles.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="info">Info</Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast({
                  title: "Preview notification",
                  description: "Accessible toast rendered via ToastProvider.",
                  variant: "info",
                })
              }
            >
              Show Toast
            </Button>
          </div>
          <Separator />
          <div className="grid gap-3 sm:grid-cols-2">
            <Alert variant="info">
              <AlertTitle>Info</AlertTitle>
              <AlertDescription>Informational status sample.</AlertDescription>
            </Alert>
            <Alert variant="success">
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>Action completed sample.</AlertDescription>
            </Alert>
            <Alert variant="warning">
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>Attention required sample.</AlertDescription>
            </Alert>
            <Alert variant="error">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>Recoverable error sample.</AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>

      {/* Loading, Empty & Error States */}
      <div className="grid gap-4 sm:grid-cols-3">
        <LoadingState
          label="Loading sample"
          description="Spinner + live region"
        />
        <EmptyState
          title="No items yet"
          description="Static empty state placeholder."
          action={<Button size="sm">Sample Action</Button>}
        />
        <ErrorState
          description="Static error state preview."
          action={
            <Button size="sm" variant="outline">
              Retry
            </Button>
          }
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Skeleton &amp; Spinner</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-6">
          <Spinner size="md" label="Loading indicator" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
