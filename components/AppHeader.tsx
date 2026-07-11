"use client";

import { LanguageToggle } from "./LanguageToggle";
import { OfflineBanner } from "./OfflineBanner";
import { useLanguage } from "@/lib/i18n-context";

export function AppHeader({ title }: { title?: string }) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-sm">
      <OfflineBanner />
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <h1 className="text-lg font-semibold text-forest">
            {title || t("app.name")}
          </h1>
        </div>
        <LanguageToggle />
      </div>
    </header>
  );
}
