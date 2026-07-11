"use client";

import { useLanguage } from "@/lib/i18n-context";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex rounded-full bg-cream-dark p-1">
      <button
        onClick={() => setLanguage("en")}
        className={`min-h-touch min-w-touch rounded-full px-3 text-sm font-medium transition-colors ${
          language === "en"
            ? "bg-forest text-white"
            : "text-forest hover:bg-white/50"
        }`}
        aria-label="English"
      >
        EN
      </button>
      <button
        onClick={() => setLanguage("rw")}
        className={`min-h-touch min-w-touch rounded-full px-3 text-sm font-medium transition-colors ${
          language === "rw"
            ? "bg-forest text-white"
            : "text-forest hover:bg-white/50"
        }`}
        aria-label="Kinyarwanda"
      >
        RW
      </button>
    </div>
  );
}
