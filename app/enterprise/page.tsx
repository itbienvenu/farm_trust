"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n-context";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Users, Shield, Banknote, MapPin, ArrowLeft } from "lucide-react";

const STATS = [
  { icon: Shield, labelKey: "enterprise.avgScore", value: "610", subKey: "enterprise.farmers" },
  { icon: Users, labelKey: "enterprise.insured", value: "28", subKey: "" },
  { icon: Banknote, labelKey: "enterprise.avgLoan", value: "180,000 RWF", subKey: "" },
  { icon: MapPin, labelKey: "enterprise.districts", value: "12", subKey: "" },
];

export default function EnterprisePage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-forest-dark pb-8">
      <div className="flex items-center justify-between px-4 py-4">
        <Link
          href="/profile"
          className="flex min-h-touch items-center gap-2 text-cream"
        >
          <ArrowLeft size={20} />
          {t("enterprise.back")}
        </Link>
        <LanguageToggle />
      </div>

      <div className="px-4">
        <h1 className="text-2xl font-bold text-cream">{t("enterprise.title")}</h1>
        <p className="mt-2 text-cream/70">{t("enterprise.subtitle")}</p>

        <div className="mt-6 grid grid-cols-2 gap-4">
          {STATS.map(({ icon: Icon, labelKey, value, subKey }) => (
            <div
              key={labelKey}
              className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm"
            >
              <Icon size={24} className="mb-2 text-gold" />
              <p className="text-xs text-cream/70">{t(labelKey)}</p>
              <p className="text-2xl font-bold text-cream">{value}</p>
              {subKey && (
                <p className="text-xs text-cream/50">{t(subKey)}</p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-white/10 p-5">
          <h3 className="mb-3 font-semibold text-cream">Portfolio Risk Distribution</h3>
          <div className="space-y-2">
            {[
              { label: "Low risk (650+)", pct: 35, color: "bg-green-400" },
              { label: "Medium risk (500-650)", pct: 45, color: "bg-gold" },
              { label: "High risk (<500)", pct: 20, color: "bg-red-400" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs text-cream/80">
                  <span>{item.label}</span>
                  <span>{item.pct}%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/20">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
