"use client";

import { useEffect, useState } from "react";
import { InsurancePackage, FarmProfile } from "@/lib/types";
import {
  getInsurancePackages,
  getCoverageLabel,
  getMockInsuranceReasons,
} from "@/lib/insurance-mock";
import { fetchInsuranceReasons } from "@/lib/gemini-client";
import { getFarmDataJson } from "@/lib/credit-score";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import { LoadingSpinner } from "./LoadingSpinner";
import { formatRwf } from "@/lib/loan-tiers";

export function InsuranceOptionsCard() {
  const { t, language } = useLanguage();
  const profile = useFarmStore((s) => s.profile);
  const crops = useFarmStore((s) => s.crops);
  const harvests = useFarmStore((s) => s.harvests);
  const sales = useFarmStore((s) => s.sales);
  const expenses = useFarmStore((s) => s.expenses);

  const [packages, setPackages] = useState<InsurancePackage[]>([]);
  const [reasons, setReasons] = useState<{ reason_en: string; reason_rw: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    const primaryCrop = profile.primaryCrops[0] || "maize";
    const pkgs = getInsurancePackages(primaryCrop, profile.district);
    setPackages(pkgs);

    const farmData = getFarmDataJson(profile, crops, harvests, sales, expenses);

    fetchInsuranceReasons(farmData, pkgs)
      .then((r) => setReasons(r))
      .catch(() => setReasons(getMockInsuranceReasons(primaryCrop, profile.district)))
      .finally(() => setLoading(false));
  }, [profile, crops, harvests, sales, expenses]);

  if (!profile) return null;

  return (
    <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-lg font-semibold text-forest">
        {t("credit.insuranceOptions")}
      </h3>

      <p className="mb-4 text-xs font-medium text-gold-dark">
        {t("app.simulatedInsurer")}
      </p>

      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="space-y-4">
          {packages.map((pkg, i) => (
            <div
              key={pkg.id}
              className="rounded-xl border border-forest/10 bg-cream p-4"
            >
              <h4 className="font-semibold text-forest">
                {getCoverageLabel(pkg.coverageType, language)}
              </h4>
              <div className="mt-2 flex justify-between text-sm">
                <span className="text-forest/60">{t("credit.premium")}</span>
                <span className="font-medium">{formatRwf(pkg.premiumRwf, language)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-forest/60">{t("credit.payout")}</span>
                <span className="font-medium">{formatRwf(pkg.payoutCeilingRwf, language)}</span>
              </div>
              {reasons[i] && (
                <p className="mt-3 text-sm text-forest/80">
                  {language === "rw" ? reasons[i].reason_rw : reasons[i].reason_en}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
