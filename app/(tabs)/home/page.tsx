"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import { AppHeader } from "@/components/AppHeader";
import { ProfileCompletenessBar } from "@/components/ProfileCompletenessBar";
import { DownloadReportButton } from "@/components/DownloadReportButton";
import { ScoreGauge } from "@/components/ScoreGauge";
import {
  calculateCreditScore,
  getSeasonRevenue,
  getSeasonExpenses,
} from "@/lib/credit-score";
import { TrendingUp, MessageCircle } from "lucide-react";
import { CROP_LABELS } from "@/lib/constants";

export default function HomePage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const profile = useFarmStore((s) => s.profile);
  const crops = useFarmStore((s) => s.crops);
  const harvests = useFarmStore((s) => s.harvests);
  const sales = useFarmStore((s) => s.sales);
  const expenses = useFarmStore((s) => s.expenses);

  if (!profile) {
    router.replace("/onboarding");
    return null;
  }

  const score = calculateCreditScore(profile, crops, harvests, sales, expenses);
  const revenue = getSeasonRevenue(sales);
  const seasonExpenses = getSeasonExpenses(expenses);
  const profit = revenue - seasonExpenses;

  const recentSales = [...sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <div>
      <AppHeader />
      <div className="space-y-5 px-4 py-4">
        <div>
          <p className="text-sm text-forest/60">{t("home.welcome")}</p>
          <h2 className="text-2xl font-bold text-forest">{profile.fullName}</h2>
        </div>

        <ProfileCompletenessBar profile={profile} />

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-forest">{t("home.creditScore")}</h3>
            <Link href="/credit" className="text-sm font-medium text-gold-dark">
              {t("home.viewScore")}
            </Link>
          </div>
          <div className="flex justify-center">
            <ScoreGauge score={score.total} size={140} />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-semibold text-forest">{t("home.thisSeason")}</h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-forest/60">{t("home.revenue")}</p>
              <p className="text-lg font-bold text-forest">
                {(revenue / 1000).toFixed(0)}k
              </p>
            </div>
            <div>
              <p className="text-xs text-forest/60">{t("home.expenses")}</p>
              <p className="text-lg font-bold text-forest">
                {(seasonExpenses / 1000).toFixed(0)}k
              </p>
            </div>
            <div>
              <p className="text-xs text-forest/60">{t("home.profit")}</p>
              <p className={`text-lg font-bold ${profit >= 0 ? "text-forest" : "text-red-600"}`}>
                {(profit / 1000).toFixed(0)}k
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp size={18} className="text-forest" />
            <h3 className="font-semibold text-forest">{t("home.recentActivity")}</h3>
          </div>
          {recentSales.length > 0 ? (
            <ul className="space-y-2">
              {recentSales.map((sale) => (
                <li
                  key={sale.id}
                  className="flex justify-between text-sm text-forest/80"
                >
                  <span>
                    {CROP_LABELS[sale.cropType][language]} — {sale.quantityKg}kg
                  </span>
                  <span className="font-medium">
                    {(sale.quantityKg * sale.pricePerKg).toLocaleString()} RWF
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-forest/50">{t("home.noActivity")}</p>
          )}
        </div>

        <Link
          href="/advisor"
          className="flex min-h-touch items-center gap-3 rounded-2xl border border-gold/30 bg-gold/10 p-4"
        >
          <MessageCircle size={22} className="text-gold-dark" />
          <span className="font-medium text-forest">{t("home.askAdvisor")}</span>
        </Link>

        <DownloadReportButton className="w-full" />
      </div>
    </div>
  );
}
