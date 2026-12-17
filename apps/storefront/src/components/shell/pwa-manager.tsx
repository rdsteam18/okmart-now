"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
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

const INSTALL_DISMISS_KEY = "okmart-storefront-pwa-install-dismissed";
const INSTALL_DISMISS_EVENT = "okmart-storefront-pwa-dismiss-change";

function subscribeOnlineStatus(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getClientOnlineStatus(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

function subscribeInstallDismissed(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(INSTALL_DISMISS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(INSTALL_DISMISS_EVENT, callback);
  };
}

function getClientInstallDismissed(): boolean {
  try {
    return window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function StorefrontPwaManager({
  locale = "en",
}: {
  locale?: "en" | "hi";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isOnline = React.useSyncExternalStore(
    subscribeOnlineStatus,
    getClientOnlineStatus,
    () => true,
  );
  const installDismissed = React.useSyncExternalStore(
    subscribeInstallDismissed,
    getClientInstallDismissed,
    () => true,
  );

  const [installPrompt, setInstallPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null);
  const [waitingWorker, setWaitingWorker] =
    React.useState<ServiceWorker | null>(null);
  const [reconnectedNote, setReconnectedNote] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    const onReconnected = () => {
      setReconnectedNote(true);
      router.refresh();
      window.setTimeout(() => setReconnectedNote(false), 4500);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("online", onReconnected);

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
          // Non-fatal in unsupported / localhost contexts.
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("online", onReconnected);
    };
  }, [router]);

  const isCheckoutRoute = pathname.startsWith("/checkout");
  const showInstallBanner =
    !isCheckoutRoute && Boolean(installPrompt) && !installDismissed;

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  const handleDismissInstall = () => {
    try {
      window.localStorage.setItem(INSTALL_DISMISS_KEY, "1");
      window.dispatchEvent(new Event(INSTALL_DISMISS_EVENT));
    } catch {
      // Ignore storage write errors.
    }
  };

  const handleApplyUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    }
    window.location.reload();
  };

  if (isOnline && !reconnectedNote && !waitingWorker && !showInstallBanner) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-2 px-3 pt-2 sm:px-6">
      {!isOnline && (
        <Alert variant="warning">
          <AlertDescription className="text-xs">
            {locale === "hi"
              ? "आप ऑफ़लाइन हैं: केवल पहले से कैश किए गए सार्वजनिक उत्पाद और आपका लोकल कार्ट उपलब्ध हैं। स्टॉक/कीमत सत्यापित नहीं हैं; चेकआउट, ऑर्डर और लॉगिन पुनः कनेक्ट होने तक बंद हैं।"
              : "You are offline: cached public browsing and local cart remain available, but cached prices and stock are unverified. Checkout, authentication, order submission, and Khata are disabled until reconnected."}
          </AlertDescription>
        </Alert>
      )}

      {isOnline && reconnectedNote && (
        <Alert variant="success">
          <AlertDescription className="text-xs">
            {locale === "hi"
              ? "इंटरनेट पुनः जुड़ गया — ताज़ा कैटलॉग और कीमतें रीफ़्रेश की जा रही हैं।"
              : "Back online — revalidating latest storefront availability and cart prices."}
          </AlertDescription>
        </Alert>
      )}

      {waitingWorker && (
        <Alert variant="info">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              {locale === "hi"
                ? "स्टोरफ्रंट ऐप का नया संस्करण तैयार है।"
                : "A newer version of the OKmart Now app is ready."}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleApplyUpdate}
            >
              <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              {locale === "hi" ? "अभी अपडेट करें" : "Update App"}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {showInstallBanner && (
        <Alert variant="info">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              {locale === "hi"
                ? "तेज़ ब्राउज़िंग के लिए OKmart Now ऐप इंस्टॉल करें।"
                : "Install the OKmart Now app for quick home-screen access."}
            </span>
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDismissInstall}
              >
                {locale === "hi" ? "अभी नहीं" : "Not now"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={handleInstallClick}
              >
                <Download className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                {locale === "hi" ? "इंस्टॉल करें" : "Install App"}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
