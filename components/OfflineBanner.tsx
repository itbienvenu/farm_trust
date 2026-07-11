"use client";

import { useEffect, useState } from "react";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(true);
  const lastUpdated = useFarmStore((s) => s.lastUpdated);
  const pendingCount = useFarmStore((s) => s.pendingOperations.length);
  const flushPendingSync = useFarmStore((s) => s.flushPendingSync);
  const { t } = useLanguage();

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      flushPendingSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [flushPendingSync]);

  if (isOnline && pendingCount === 0) return null;

  const date = new Date(lastUpdated).toLocaleDateString();

  return (
    <div className="bg-gold/20 border-b border-gold/40 px-4 py-2 text-center text-sm text-forest-dark">
      {!isOnline && (
        <span>
          {t("app.offline")} {date}
        </span>
      )}
      {pendingCount > 0 && (
        <span className={!isOnline ? " ml-2" : ""}>
          · {pendingCount} {t("app.pendingSync")}
        </span>
      )}
    </div>
  );
}
