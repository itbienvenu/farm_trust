"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import { AppHeader } from "@/components/AppHeader";
import { ScoreGauge } from "@/components/ScoreGauge";
import { LoanOptionsCard } from "@/components/LoanOptionsCard";
import { InsuranceOptionsCard } from "@/components/InsuranceOptionsCard";
import { DownloadReportButton } from "@/components/DownloadReportButton";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
  calculateCreditScore,
  getFarmDataJson,
} from "@/lib/credit-score";
import { fetchCreditExplanation } from "@/lib/gemini-client";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function CreditPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const profile = useFarmStore((s) => s.profile);
  const crops = useFarmStore((s) => s.crops);
  const harvests = useFarmStore((s) => s.harvests);
  const sales = useFarmStore((s) => s.sales);
  const expenses = useFarmStore((s) => s.expenses);
  const creditExplanation = useFarmStore((s) => s.creditExplanation);
  const setCreditExplanation = useFarmStore((s) => s.setCreditExplanation);

  const [loading, setLoading] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const actionRef = useRef<HTMLDivElement>(null);

  const score = profile
    ? calculateCreditScore(profile, crops, harvests, sales, expenses)
    : null;

  useEffect(() => {
    if (!profile || !score) return;

    const farmData = getFarmDataJson(profile, crops, harvests, sales, expenses);

    setLoading(true);
    fetchCreditExplanation(farmData, score.total)
      .then((explanation) => setCreditExplanation(explanation))
      .finally(() => setLoading(false));
  }, [profile, crops, harvests, sales, expenses, score?.total, setCreditExplanation]);

  if (!profile || !score) {
    router.replace("/onboarding");
    return null;
  }

  const explanation =
    language === "rw"
      ? creditExplanation?.explanation_rw
      : creditExplanation?.explanation_en;
  const action =
    language === "rw" ? creditExplanation?.action_rw : creditExplanation?.action_en;

  const breakdownItems = [
    { label: t("credit.profileCompleteness"), value: score.profileCompleteness, max: 100 },
    { label: t("credit.recordConsistency"), value: score.recordConsistency, max: 200 },
    { label: t("credit.revenueTrend"), value: score.revenueTrend, max: 200 },
    { label: t("credit.expenseRatio"), value: score.expenseRatio, max: 200 },
    { label: t("credit.diversification"), value: score.diversification, max: 150 },
  ];

  return (
    <div>
      <AppHeader title={t("credit.title")} />
      <div className="space-y-5 px-4 py-4">
        <p className="text-sm text-forest/60">{t("credit.subtitle")}</p>

        <div className="flex justify-center py-4">
          <ScoreGauge score={score.total} />
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-semibold text-forest">{t("credit.explanation")}</h3>
          {loading ? (
            <div className="flex justify-center py-4">
              <LoadingSpinner />
            </div>
          ) : (
            <p className="text-forest/80">{explanation}</p>
          )}
        </div>

        <div ref={actionRef} className="rounded-2xl border border-gold/30 bg-gold/10 p-5">
          <h3 className="mb-2 font-semibold text-forest">{t("credit.action")}</h3>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <p className="text-forest/80">{action}</p>
          )}
        </div>

        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="flex min-h-touch w-full items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm"
        >
          <span className="font-medium text-forest">{t("credit.breakdown")}</span>
          {showBreakdown ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {showBreakdown && (
          <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
            {breakdownItems.map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm">
                  <span className="text-forest/70">{item.label}</span>
                  <span className="font-medium">
                    {item.value}/{item.max}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-cream-dark">
                  <div
                    className="h-full rounded-full bg-forest"
                    style={{ width: `${(item.value / item.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <LoanOptionsCard
          score={score.total}
          onNotEligibleClick={() => actionRef.current?.scrollIntoView({ behavior: "smooth" })}
        />

        <InsuranceOptionsCard />

        <DownloadReportButton className="w-full" />
      </div>
    </div>
  );
}
