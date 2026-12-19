"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { defaultFlags, type Flags } from "@okmart/domain";
const Features = createContext<Flags>(defaultFlags);
export function useFeatures() {
  return useContext(Features);
}
export function FeatureProvider({
  initial,
  children,
}: {
  initial: Flags;
  children: React.ReactNode;
}) {
  const [flags, setFlags] = useState(initial);
  useEffect(() => {
    let controller: AbortController | undefined;
    const refresh = async () => {
      if (document.hidden || !navigator.onLine) return;
      controller?.abort();
      const task = new AbortController();
      controller = task;
      try {
        const result = await fetch("/api/v1/modules", {
          cache: "no-store",
          signal: task.signal,
        });
        if (!result.ok) return;
        const next: Flags = await result.json();
        if (!task.signal.aborted)
          setFlags((prev) =>
            JSON.stringify(next) === JSON.stringify(prev) ? prev : next,
          );
      } catch {
        return;
      }
    };
    const timer = window.setInterval(refresh, 12000);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("okmart-update", refresh);
    return () => {
      clearInterval(timer);
      controller?.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("okmart-update", refresh);
    };
  }, []);
  return <Features.Provider value={flags}>{children}</Features.Provider>;
}
