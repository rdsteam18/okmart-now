"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Switch } from "@okmart/ui";
import {
  featureLabels,
  features,
  effectiveFlags,
  dependencies,
  type InventoryItem,
  type Feature,
  type MerchantView,
} from "@okmart/domain";
import { Dispatch } from "./dispatch";
import { Pos } from "./pos";
import { useAdminState } from "@/components/shell/admin-state-provider";

type Snapshot = MerchantView & {
  total: number;
  links?: { rider: string; customer: string; ref: string };
};
type Tab = "modules" | "delivery" | "pos";
export type Props = {
  data: Snapshot;
  save: (
    change: Record<string, unknown>,
  ) => Promise<undefined | { items?: InventoryItem[] }>;
};
const endpoint = "/api/v1/admin/operations";

function OwnerLogin() {
  const [step, stepTo] = useState<"login" | "setup" | "totp">("login");
  const [err, report] = useState(""),
    [uri, display] = useState("");
  return (
    <form
      className="mx-auto p-5 max-w-md space-y-3 rounded-xl border bg-card"
      onSubmit={async (e) => {
        e.preventDefault();
        report("");
        const form = new FormData(e.currentTarget);
        const req = (path: string, body: object, key?: string) =>
          fetch("/api/auth/" + path, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(key ? { "x-enrollment": key } : {}),
            },
            body: JSON.stringify(body),
          });
        try {
          const response = await (step === "login"
            ? req("sign-in/email", {
                email: form.get("email"),
                password: form.get("password"),
                rememberMe: false,
              })
            : step === "totp"
              ? req("two-factor/verify-totp", {
                  code: form.get("code"),
                  trustDevice: false,
                })
              : req(
                  "two-factor/enable",
                  { password: form.get("password") },
                  String(form.get("key")),
                ));
          if (!response.ok) throw Error();
          const body = await response.json();
          if (step === "login")
            stepTo(body.twoFactorRedirect ? "totp" : "setup");
          else if (step === "setup") {
            display(body.totpURI);
            stepTo("totp");
          } else window.location.reload();
        } catch {
          report(
            "Check owner credentials, verification code and server configuration.",
          );
        }
      }}
    >
      <h2 className="text-xl font-bold">Owner sign in</h2>
      {step === "login" && (
        <label>
          Email
          <Input type="email" name="email" autoComplete="username" required />
        </label>
      )}
      {step !== "totp" && (
        <label>
          Password
          <Input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
      )}
      {step === "setup" && (
        <label>
          One-time enrollment key
          <Input type="password" name="key" autoComplete="off" required />
        </label>
      )}
      {step === "totp" && (
        <>
          {uri && (
            <p className="break-all">
              Add this private setup key in your authenticator. Keep it secret.{" "}
              <strong>{new URL(uri).searchParams.get("secret")}</strong>
            </p>
          )}
          <label>
            Authenticator code
            <Input
              required
              name="code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              autoComplete="one-time-code"
            />
          </label>
        </>
      )}
      <Button type="submit">
        {step === "login"
          ? "Continue"
          : step === "setup"
            ? "Set up MFA"
            : "Verify code"}
      </Button>
      {err && <p role="alert">{err}</p>}
    </form>
  );
}
function Modules({ data, save }: Props) {
  const active = effectiveFlags(data.flags);
  const [next, select] = useState<Feature>();
  const [search, filter] = useState("");
  return (
    <section className="space-y-3">
      <h2 className="font-bold text-xl">Store features</h2>
      <Input
        placeholder="Find a feature"
        aria-label="Find a feature"
        value={search}
        onChange={(e) => filter(e.target.value)}
      />
      <p>
        Changes apply to this store. When a parent is off, dependent features
        pause and keep their settings.
      </p>
      <div className="grid sm:grid-cols-2 gap-2">
        {features
          .filter((k) =>
            featureLabels[k]
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
          )
          .map((k) => {
            const missing = dependencies[k]?.filter((d) => !active[d]) ?? [];
            return (
              <label
                key={k}
                className={
                  "flex items-center justify-between gap-2 p-3 border rounded-xl " +
                  (active[k] ? "border-primary/30 bg-primary/5" : "")
                }
              >
                <span className="font-semibold">
                  {featureLabels[k]}
                  {missing.length > 0 && (
                    <small className="block font-normal">
                      Requires {missing.map((m) => featureLabels[m]).join(", ")}
                    </small>
                  )}
                </span>
                <Switch
                  aria-label={"Toggle " + featureLabels[k]}
                  checked={active[k]}
                  disabled={missing.length > 0}
                  onCheckedChange={() => select(k)}
                />
              </label>
            );
          })}
        <label className="flex gap-3 justify-between border p-3 rounded-xl">
          Authentication, RBAC, Validation & Audit Logs · mandatory
          <Switch
            aria-label="Toggle Authentication, RBAC, Validation & Audit Logs"
            checked
            disabled
          />
        </label>
      </div>
      {next && (
        <div
          role="alertdialog"
          aria-label="Confirm feature change"
          className="sticky bottom-2 rounded-xl border p-4 shadow-lg bg-[var(--okmart-surface)] space-y-2"
        >
          <p className="font-semibold">
            {active[next] ? "Disable" : "Enable"} {featureLabels[next]}?
          </p>
          <p>
            Applies to both apps. History stays available.{" "}
            {active[next]
              ? features
                  .filter(
                    (k) =>
                      active[k] &&
                      !effectiveFlags({ ...data.flags, [next]: false })[k] &&
                      k !== next,
                  )
                  .map((k) => featureLabels[k])
                  .join(", ")
              : ""}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => select(undefined)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                await save({
                  action: "flag",
                  key: next,
                  enabled: !active[next],
                });
                select(undefined);
              }}
            >
              Confirm Change
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
export function Operations({ panel }: { panel?: Tab }) {
  const router = useRouter();
  const { isDemoMode, roleId, isAuthenticated, operationsReady } =
    useAdminState();
  const [data, set] = useState<Snapshot>(),
    [msg, report] = useState(""),
    [busy, working] = useState(false),
    [login, auth] = useState(false);
  const [tab, choose] = useState<Tab>(panel ?? "modules");
  const allowed =
    operationsReady && (!isDemoMode || (roleId === "owner" && isAuthenticated));
  const revision = useRef(0);
  const refresh = useCallback(async () => {
    if (!allowed || document.hidden) return;
    const n = ++revision.current;
    try {
      const res = await fetch(endpoint, { cache: "no-store" });
      if (n !== revision.current) return;
      if (res.status === 401) {
        auth(true);
        set(undefined);
        return;
      }
      const next = await res.json();
      if (!res.ok) throw Error(next.error);
      if (revision.current === n)
        set((prev) => ({ ...next, links: prev?.links }));
    } catch (e) {
      report(e instanceof Error ? e.message : "Retry loading");
    }
  }, [allowed]);
  useEffect(() => {
    if (login || busy || !allowed) return;
    const load = setTimeout(refresh, 0);
    const timer = setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(load);
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh, busy, login, allowed]);
  const save: Props["save"] = async (change) => {
    if (!data || busy || !allowed) return;
    working(true);
    report("");
    try {
      const result = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: data.version, change }),
      });
      const next = await result.json();
      if (!result.ok) throw Error(next.error);
      if (change.action === "pull") return next;
      set({ ...next, links: next.links ?? data.links });
      report("Saved");
      window.dispatchEvent(new Event("okmart-update"));
      if (change.action === "pos" || change.action === "disconnect")
        router.refresh();
      return {};
    } catch (e) {
      report(e instanceof Error ? e.message : "Check connection");
    } finally {
      working(false);
    }
  };
  if (!operationsReady)
    return (
      <section className="space-y-3 border rounded-xl p-4">
        <p>
          Configure the merchant database and owner MFA for live operations.
        </p>
        {panel === "modules" && (
          <label className="flex gap-3">
            Authentication, RBAC, Validation & Audit Logs · mandatory
            <Switch
              aria-label="Toggle Authentication, RBAC, Validation & Audit Logs"
              checked
              disabled
            />
          </label>
        )}
      </section>
    );
  if (!allowed) return <p>Owner access required.</p>;
  if (login) return <OwnerLogin />;
  if (!data && panel === "modules")
    return (
      <div className="space-y-2">
        <p role="status">{msg || "Loading settings…"}</p>
        <label>
          Authentication, RBAC, Validation & Audit Logs · mandatory
          <Switch
            aria-label="Toggle Authentication, RBAC, Validation & Audit Logs"
            checked
            disabled
          />
        </label>
      </div>
    );
  const flags = data ? effectiveFlags(data.flags) : undefined;
  return (
    <section className="min-w-0 rounded-2xl border p-4 md:p-6 bg-[var(--okmart-surface)] space-y-4 text-sm">
      {!panel && (
        <nav className="flex gap-2 flex-wrap" aria-label="Operations">
          {(["modules", "delivery", "pos"] as const).map((k) => (
            <Button
              key={k}
              variant={k === tab ? "primary" : "outline"}
              onClick={() => choose(k)}
            >
              {k === "modules"
                ? "Features"
                : k === "delivery"
                  ? "Delivery"
                  : "POS setup"}
            </Button>
          ))}
          {data && !data.demo && (
            <Button
              variant="outline"
              onClick={async () => {
                await fetch("/api/auth/sign-out", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: "{}",
                });
                location.reload();
              }}
            >
              Sign out
            </Button>
          )}
        </nav>
      )}
      {data?.demo && (
        <p className="text-xs font-semibold text-muted-foreground">
          Local preview · Use test data only
        </p>
      )}
      {msg && (
        <p role="status" className="font-semibold">
          {msg}
        </p>
      )}
      {!data && !msg && <p>Loading settings…</p>}
      {data && (
        <fieldset className="min-w-0" disabled={busy}>
          {tab === "modules" ? (
            <Modules data={data} save={save} />
          ) : tab === "delivery" && flags?.partners ? (
            <Dispatch data={data} save={save} />
          ) : tab === "pos" && flags?.pos ? (
            <Pos data={data} save={save} />
          ) : (
            <p>
              Enable {tab === "pos" ? "External POS sync" : "Delivery partners"}{" "}
              in{" "}
              <a className="underline font-semibold" href="/operations">
                Store features
              </a>{" "}
              to begin.
            </p>
          )}
        </fieldset>
      )}
    </section>
  );
}
