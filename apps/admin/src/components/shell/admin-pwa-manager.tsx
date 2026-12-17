"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  Button,
  Download,
  RefreshCw,
} from "@okmart/ui";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeOnline(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getClientOnline(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

export function AdminPwaManager({ locale = "en" }: { locale?: "en" | "hi" }) {
  const isOnline = React.useSyncExternalStore(
    subscribeOnline,
    getClientOnline,
    () => true,
  );
  const [installPrompt, setInstallPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = React.useState(false);
  const [waitingWorker, setWaitingWorker] =
    React.useState<ServiceWorker | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
          }
          registration.addEventListener("updatefound", () => {
            const nextWorker = registration.installing;
            if (!nextWorker) return;
            nextWorker.addEventListener("statechange", () => {
              if (
                nextWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaitingWorker(nextWorker);
              }
            });
          });
        })
        .catch(() => {
          // Non-fatal on unsupported hosts.
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  if (isOnline && !waitingWorker && (!installPrompt || dismissed)) {
    return null;
  }

  return (
    <div className="space-y-2">
      {!isOnline && (
        <Alert variant="error">
          <AlertDescription className="text-xs">
            {locale === "hi"
              ? "एडमिन ऑफ़लाइन है: निजी डेटा कैश नहीं किया जाता और कोई भी बदलाव (ऑर्डर, इन्वेंटरी, भुगतान, खाता, सेटिंग्स) ऑफ़लाइन कतारबद्ध नहीं होता। पुनः ऑनलाइन होने तक संपादन बंद हैं।"
              : "Admin Offline: Private merchant data, PII, and financial reports are never cached offline, and all Admin mutations remain disabled with zero offline mutation queueing until reconnected."}
          </AlertDescription>
        </Alert>
      )}

      {waitingWorker && (
        <Alert variant="info">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              {locale === "hi"
                ? "एडमिन कंसोल का नया अपडेट उपलब्ध है।"
                : "A newer version of OKmart Admin is ready."}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                waitingWorker.postMessage({ type: "SKIP_WAITING" });
                window.location.reload();
              }}
            >
              <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              {locale === "hi" ? "रीलोड करें" : "Reload Admin"}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {installPrompt && !dismissed && (
        <Alert variant="info">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              {locale === "hi"
                ? "तुरंत पहुँच के लिए OKmart Admin PWA इंस्टॉल करें।"
                : "Install OKmart Admin as a standalone desktop/tablet app."}
            </span>
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDismissed(true)}
              >
                Dismiss
              </Button>
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={async () => {
                  await installPrompt.prompt();
                  setInstallPrompt(null);
                }}
              >
                <Download className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Install Admin
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
