"use client";
import { useState, useCallback, useEffect, useRef } from "react";
import { Button, Input } from "@okmart/ui";
import {
  effectiveFlags,
  nextStage,
  running,
  type Trip,
  type PositionFix,
} from "@okmart/domain";
import type { Props } from "./operations";

function Location({ fix }: { fix: PositionFix | null }) {
  const [map, show] = useState(false);
  const [clock, tick] = useState(() => Date.now());
  useEffect(() => {
    if (!fix) return;
    const timer = setTimeout(
      () => tick(Date.now()),
      Math.max(0, fix.time + 90000 - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [fix]);
  if (!fix || clock - fix.time >= 90000)
    return (
      <p role="status">
        No recent location. The partner can share during delivery.
      </p>
    );
  const { lat, lng } = fix;
  const pad = 0.008;
  const url =
    "https://www.openstreetmap.org/export/embed.html?" +
    new URLSearchParams({
      bbox: [lng - pad, lat - pad, lng + pad, lat + pad].join(","),
      layer: "mapnik",
      marker: lat + "," + lng,
    });
  return (
    <div className="space-y-2">
      <p>
        Updated {new Date(fix.time).toLocaleTimeString()} · GPS accuracy ±
        {fix.accuracy} m
      </p>
      {map ? (
        <>
          <iframe
            src={url}
            title="Delivery partner location"
            referrerPolicy="no-referrer"
            className="w-full h-72 rounded-xl border"
            loading="lazy"
          />
          <Button variant="outline" onClick={() => show(false)}>
            Close map
          </Button>
        </>
      ) : (
        <Button variant="outline" onClick={() => show(true)}>
          Show location on OpenStreetMap
        </Button>
      )}
      <p className="text-xs">
        Opening the map sends this position to OpenStreetMap. © OpenStreetMap
        contributors
      </p>
    </div>
  );
}
type LinkSet = { rider: string; customer: string; ref: string };
function Links({ links }: { links: LinkSet }) {
  const [message, set] = useState("");
  return (
    <section className="space-y-2 rounded-xl border border-primary p-4">
      <h3 className="font-bold">Private delivery links · {links.ref}</h3>
      <p>
        Share separately with the assigned partner and the customer. Anyone with
        a link has that access for up to 12 hours.
      </p>
      {(["rider", "customer"] as const).map((k) => {
        const url = window.location.origin + "/dispatch#" + links[k];
        return (
          <div className="flex flex-wrap gap-2" key={k}>
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  set(k + " link copied");
                } catch {
                  set("Open the link and copy its address");
                }
              }}
            >
              Copy {k} link
            </Button>
            <a
              className="underline p-3"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              Open {k} view
            </a>
          </div>
        );
      })}
      <p role="status">{message}</p>
    </section>
  );
}
export function Dispatch({ data, save }: Props) {
  const [name, setName] = useState(""),
    [partnerId, choose] = useState(""),
    [ref, order] = useState(() =>
      typeof window === "undefined"
        ? ""
        : (
            new URLSearchParams(window.location.search).get("order") ?? ""
          ).slice(0, 64),
    );
  const flags = effectiveFlags(data.flags);
  if (!flags.partners) return null;
  return (
    <div className="space-y-4">
      <h2 className="font-bold text-xl">Delivery partners</h2>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await save({ action: "partner", name })) setName("");
        }}
      >
        <Input
          className="max-w-xs"
          aria-label="Partner display name"
          value={name}
          required
          maxLength={55}
          placeholder="Partner display name"
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit">Add partner</Button>
      </form>
      {data.partners.map((p) => (
        <div key={p.id} className="flex justify-between items-center gap-3">
          <span>
            {p.name} · {p.active ? "Available" : "Off duty"}
          </span>
          <Button
            variant="outline"
            onClick={() =>
              save({ action: "availability", id: p.id, active: !p.active })
            }
          >
            {p.active ? "Set off duty" : "Make available"}
          </Button>
        </div>
      ))}
      <h3 className="font-bold">Assign a delivery</h3>
      <p>
        Use an existing dispatch or order reference. This register tracks
        delivery separately from payment and order settlement.
      </p>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await save({ action: "assign", ref, partnerId })) order("");
        }}
      >
        <Input
          className="max-w-xs"
          required
          value={ref}
          onChange={(e) => order(e.target.value)}
          placeholder="Order reference"
          aria-label="Order reference"
        />
        <select
          required
          className="rounded-lg border bg-background p-2 min-w-0 max-w-full"
          aria-label="Choose partner"
          value={partnerId}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Choose partner</option>
          {data.partners
            .filter((p) => p.active)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </select>
        <Button type="submit" disabled={!partnerId}>
          Assign delivery
        </Button>
      </form>
      {data.links &&
        data.trips.some((t) => t.ref === data.links?.ref && running(t)) && (
          <Links links={data.links} />
        )}
      {data.trips.map((t) => (
        <article key={t.id} className="space-y-2 border-t py-3">
          <h3 className="font-semibold break-all">
            {t.ref} · {data.partners.find((p) => p.id === t.partnerId)?.name}
          </h3>
          <p>
            {!running(t) && nextStage[t.stage]
              ? "Expired"
              : t.stage.replace("_", " ")}
          </p>
          {running(t) && (
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => {
                  if (
                    confirm("Revoke the two current links and issue new ones?")
                  )
                    void save({ action: "links", id: t.id });
                }}
              >
                Replace links
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm("Cancel this delivery and stop sharing?"))
                    void save({ action: "cancel", id: t.id });
                }}
              >
                Cancel delivery
              </Button>
            </div>
          )}
          {flags.tracking && t.stage === "on_route" && running(t) && (
            <Location fix={t.fix} />
          )}
        </article>
      ))}
    </div>
  );
}
type Tracking = Pick<Trip, "ref" | "stage" | "fix"> & {
  rider: boolean;
  partner: string;
  tracking: boolean;
};
const progress = {
  assigned: "Waiting for partner",
  accepted: "Accepted",
  on_route: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
export function Tracker() {
  const [data, set] = useState<Tracking>(),
    [error, report] = useState(""),
    [sharing, share] = useState(false),
    [pending, busy] = useState(false);
  const sequence = useRef(0);
  const send = useCallback(async (payload: Record<string, unknown>) => {
    const token = window.location.hash.slice(1);
    const n = ++sequence.current;
    try {
      const res = await fetch("/api/v1/delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ ...payload, token }),
        signal: AbortSignal.timeout(9000),
      });
      const json = await res.json();
      if (n !== sequence.current) return;
      if (!res.ok) {
        if (res.status === 404 || res.status === 403) {
          set(undefined);
          share(false);
        }
        throw Error(json.error);
      }
      set(json);
      report("");
      if (json.stage !== "on_route" || !json.tracking) share(false);
    } catch (e) {
      if (n === sequence.current) {
        report(e instanceof Error ? e.message : "Please reconnect");
        set((prev) => (prev ? { ...prev, fix: null } : undefined));
      }
    }
  }, []);
  useEffect(() => {
    const watch = () => {
      if (!document.hidden) void send({ action: "watch" });
    };
    const change = () => window.location.reload();
    watch();
    const timer = setInterval(watch, 8000);
    window.addEventListener("hashchange", change);
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", change);
    };
  }, [send]);
  useEffect(() => {
    if (!sharing) return;
    let last = 0;
    const stop = () => {
      share(false);
      void send({ action: "pause" });
    };
    const watch = navigator.geolocation.watchPosition(
      (pos) => {
        if (Date.now() - last < 5500) return;
        last = Date.now();
        const { latitude: lat, longitude: lng, accuracy } = pos.coords;
        void send({
          action: "locate",
          lat,
          lng,
          accuracy,
          time: Math.round(pos.timestamp),
        });
      },
      () => {
        share(false);
        report("Location unavailable. Check permission and GPS.");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      navigator.geolocation.clearWatch(watch);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [sharing, send]);
  return (
    <main className="mx-auto max-w-lg p-4 pt-10 text-sm">
      <section className="rounded-2xl border bg-card p-5 space-y-4 shadow-sm">
        <p className="font-semibold uppercase tracking-wider text-primary">
          OKmart · {data?.rider ? "Partner" : "Delivery"}
        </p>
        <h1 className="text-2xl font-bold">
          {data
            ? progress[data.stage]
            : error
              ? "Unable to track"
              : "Checking delivery…"}
        </h1>
        {error && <p role="alert">{error}</p>}
        {data && (
          <>
            <p className="break-all">
              {data.ref} · {data.partner}
            </p>
            {data.stage !== "cancelled" && (
              <ol className="flex gap-1" aria-label="Delivery progress">
                {Object.keys(progress)
                  .slice(0, 4)
                  .map((stage, i) => (
                    <li
                      key={stage}
                      className={
                        "h-2 flex-1 rounded-full " +
                        (i <= Object.keys(progress).indexOf(data.stage)
                          ? "bg-primary"
                          : "bg-muted")
                      }
                      aria-current={stage === data.stage ? "step" : undefined}
                    >
                      <span className="sr-only">
                        {progress[stage as Trip["stage"]]}
                      </span>
                    </li>
                  ))}
              </ol>
            )}
            {data.tracking && data.stage === "on_route" && (
              <>
                <Location fix={data.fix} />
                {data.rider && (
                  <>
                    <p>
                      Share your location with the store and this customer while
                      this page is open. You can stop at any time.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (!navigator.geolocation) {
                          report("Use HTTPS and enable GPS");
                          return;
                        }
                        if (sharing) void send({ action: "pause" });
                        share(!sharing);
                      }}
                    >
                      {sharing ? "Stop sharing" : "Share my location"}
                    </Button>
                  </>
                )}
              </>
            )}
            {data.rider && nextStage[data.stage] && (
              <div>
                <Button
                  className="w-full"
                  disabled={pending}
                  onClick={async () => {
                    if (
                      data.stage === "on_route" &&
                      !confirm("Confirm delivery to customer?")
                    )
                      return;
                    busy(true);
                    await send({
                      action: "status",
                      stage: nextStage[data.stage],
                    });
                    busy(false);
                  }}
                >
                  {data.stage === "assigned"
                    ? "Accept delivery"
                    : data.stage === "accepted"
                      ? "Start delivery"
                      : "Mark delivered"}
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
