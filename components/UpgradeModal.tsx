"use client";

import { useLanguage } from "@/lib/i18n-context";
import { X } from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: string;
}

export function UpgradeModal({ isOpen, onClose, feature }: UpgradeModalProps) {
  const { t } = useLanguage();

  if (!isOpen) return null;

  const featureMessages: Record<string, string> = {
    pdf: t("upgrade.pdf"),
    advisor: t("upgrade.advisor"),
    profit: t("upgrade.profit"),
    weather: t("upgrade.weather"),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="w-full max-w-[380px] rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <h2 className="text-xl font-semibold text-forest">{t("upgrade.title")}</h2>
          <button
            onClick={onClose}
            className="min-h-touch min-w-touch rounded-full p-2 text-forest/60 hover:bg-cream"
            aria-label={t("app.close")}
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-4 text-forest/80">
          {feature ? featureMessages[feature] || t("upgrade.pdf") : t("upgrade.pdf")}
        </p>

        <ul className="mb-6 space-y-2 text-sm text-forest/70">
          <li>• {t("upgrade.advisor")}</li>
          <li>• {t("upgrade.pdf")}</li>
          <li>• {t("upgrade.profit")}</li>
          <li>• {t("upgrade.weather")}</li>
        </ul>

        <button
          onClick={onClose}
          className="min-h-touch w-full rounded-xl bg-gold px-4 py-3 font-semibold text-forest-dark"
        >
          {t("upgrade.cta")}
        </button>
      </div>
    </div>
  );
}
