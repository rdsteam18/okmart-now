"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  ShieldCheck,
  Store,
  ThemeToggle,
} from "@okmart/ui";
import { hasAdminPermission } from "@/lib/admin/helpers";
import type { AdminNavItemId } from "@/lib/admin/types";
import { ADMIN_NAV_ITEMS } from "@/lib/data/demo-admin";
import { getAdminDictionary } from "@/lib/i18n/dictionary";
import { useAdminState } from "@/components/shell/admin-state-provider";

interface AdminModulePlaceholderViewProps {
  itemId: AdminNavItemId;
}

export function AdminModulePlaceholderView({
  itemId,
}: AdminModulePlaceholderViewProps) {
  const { locale, isDemoMode, roles, roleId, isAuthenticated, modules } =
    useAdminState();
  const dict = getAdminDictionary(locale);

  const navItem = ADMIN_NAV_ITEMS.find((item) => item.id === itemId);
  const currentRole = roles.find((r) => r.id === roleId) ?? roles[0];

  if (!isDemoMode) {
    return (
      <Alert variant="info">
        <AlertTitle>{dict.unconfiguredTitle}</AlertTitle>
        <AlertDescription className="space-y-2">
          <span className="block">{dict.unconfiguredDesc}</span>
          <Button size="sm" asChild>
            <Link href="/login">{dict.signInFoundationLabel}</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{dict.authPage.title}</CardTitle>
          <CardDescription>{dict.authPage.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login">{dict.signInFoundationLabel}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const moduleDisabled = Boolean(
    navItem?.moduleKey && !modules[navItem.moduleKey],
  );
  const permitted =
    Boolean(navItem) &&
    Boolean(currentRole) &&
    hasAdminPermission({
      roleId,
      roles,
      customPermissions: currentRole.permissions,
      required: navItem!.requiredPermission,
    });

  if (moduleDisabled) {
    return (
      <Alert variant="warning">
        <AlertTitle>
          {locale === "hi"
            ? "मॉड्यूल अक्षम है"
            : "Module disabled in merchant configuration"}
        </AlertTitle>
        <AlertDescription className="space-y-2">
          <span className="block">
            {locale === "hi"
              ? "यह सुविधा वर्तमान मर्चेंट मॉड्यूल फ़्लैग में सक्रिय नहीं है।"
              : "This feature is currently turned off in merchant feature flags."}
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">{dict.authPage.returnToDashboard}</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!permitted) {
    return (
      <Alert variant="warning">
        <AlertTitle>
          {locale === "hi"
            ? "वर्तमान भूमिका के लिए छिपा हुआ मॉड्यूल"
            : "Restricted for selected preview role"}
        </AlertTitle>
        <AlertDescription className="space-y-2">
          <span className="block">{dict.permissionNotice}</span>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">{dict.authPage.returnToDashboard}</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const title = dict.nav[itemId];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>{title}</CardTitle>
            {navItem?.plannedPhase && (
              <Badge variant="outline">
                {locale === "hi"
                  ? `चरण ${navItem.plannedPhase}`
                  : `Planned ${navItem.plannedPhase}`}
              </Badge>
            )}
          </div>
          <CardDescription>{dict.placeholderNotice}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>{dict.posExclusionNote}</p>
          <p>{dict.permissionNotice}</p>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/">{dict.authPage.returnToDashboard}</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export function AdminLoginView() {
  const router = useRouter();
  const { locale, setLocale, isDemoMode, isAuthenticated, setAuthenticated } =
    useAdminState();
  const dict = getAdminDictionary(locale);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Never store or log password input; real credential verification runs server-side in B4.
    setPassword("");
    if (!email.trim()) {
      setFeedback(
        locale === "hi"
          ? "कृपया कार्य ईमेल पता दर्ज करें।"
          : "Please enter a valid admin email address.",
      );
      return;
    }

    setFeedback(
      locale === "hi"
        ? "B4 में सर्वर-साइड Better Auth और एडमिन MFA कनेक्ट होने तक लाइव साइन-इन अक्षम है।"
        : "Live admin authentication is not yet active until Better Auth and Admin MFA are connected on the server in B4.",
    );
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background px-4 py-6 text-foreground">
      <header className="mx-auto flex w-full max-w-md items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Store className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">OKmart Now</p>
            <p className="text-xs text-muted-foreground">
              {dict.brandSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setLocale(locale === "en" ? "hi" : "en")}
            aria-label={
              locale === "en"
                ? "Switch admin to Hindi"
                : "Switch admin to English"
            }
          >
            {locale === "en" ? "HI" : "EN"}
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto my-8 w-full max-w-md">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                {dict.brandSubtitle}
              </span>
            </div>
            <CardTitle className="text-xl">{dict.authPage.title}</CardTitle>
            <CardDescription>{dict.authPage.subtitle}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <Alert variant="info">
              <AlertDescription className="text-xs">
                {dict.authPage.mfaNote}
              </AlertDescription>
            </Alert>

            {feedback && (
              <Alert variant="warning">
                <AlertDescription className="text-xs">
                  {feedback}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="admin-email">{dict.authPage.emailLabel}</Label>
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="merchant-admin@example.com"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-password">
                  {dict.authPage.passwordLabel}
                </Label>
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>

              <Button type="submit" className="w-full">
                {dict.authPage.submitButton}
              </Button>
            </form>

            {isDemoMode ? (
              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  {dict.permissionNotice}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setAuthenticated(true);
                    router.push("/");
                  }}
                >
                  {dict.authPage.activateDemoAdminButton}
                </Button>
              </div>
            ) : (
              <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                {dict.authPage.demoBypassDisabledNote}
              </p>
            )}
          </CardContent>

          <CardFooter className="justify-between border-t border-border pt-4">
            {isAuthenticated || isDemoMode ? (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/">{dict.authPage.returnToDashboard}</Link>
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">
                admin.okmartnow.com
              </span>
            )}
          </CardFooter>
        </Card>
      </main>

      <footer className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground">
        {dict.posExclusionNote}
      </footer>
    </div>
  );
}
