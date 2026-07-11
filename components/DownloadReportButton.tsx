"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import {
  calculateCreditScore,
  getSeasonRevenue,
  getSeasonExpenses,
} from "@/lib/credit-score";
import { getLoanOffer } from "@/lib/loan-tiers";
import { getInsurancePackages, getCoverageLabel } from "@/lib/insurance-mock";
import { UpgradeModal } from "./UpgradeModal";
import { CURRENT_SEASON } from "@/lib/constants";

export function DownloadReportButton({ className = "" }: { className?: string }) {
  const { t, language } = useLanguage();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const profile = useFarmStore((s) => s.profile);
  const crops = useFarmStore((s) => s.crops);
  const harvests = useFarmStore((s) => s.harvests);
  const sales = useFarmStore((s) => s.sales);
  const expenses = useFarmStore((s) => s.expenses);
  const subscriptionTier = useFarmStore((s) => s.subscriptionTier);

  const handleDownload = async () => {
    if (subscriptionTier === "basic") {
      setShowUpgrade(true);
      return;
    }

    if (!profile) return;

    const { jsPDF } = await import("jspdf");
    const score = calculateCreditScore(profile, crops, harvests, sales, expenses);
    const loan = getLoanOffer(score.total);
    const primaryCrop = profile.primaryCrops[0] || "maize";
    const insurance = getInsurancePackages(primaryCrop, profile.district);
    const revenue = getSeasonRevenue(sales);
    const seasonExpenses = getSeasonExpenses(expenses);

    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    doc.setFontSize(18);
    doc.text(t("report.title"), 20, 20);
    doc.setFontSize(10);
    doc.text(`${t("report.generated")} ${date}`, 20, 28);

    doc.setFontSize(12);
    doc.text(`${t("report.farmer")}: ${profile.fullName}`, 20, 40);
    doc.text(`${t("profile.district")}: ${profile.district}`, 20, 48);
    doc.text(`${t("profile.farmSize")}: ${profile.farmSizeHa} ha`, 20, 56);

    doc.text(`${t("report.score")}: ${score.total}/850`, 20, 70);
    doc.text(`${t("report.seasonSummary")} (${CURRENT_SEASON})`, 20, 82);
    doc.text(`${t("home.revenue")}: ${revenue.toLocaleString()} RWF`, 20, 90);
    doc.text(`${t("home.expenses")}: ${seasonExpenses.toLocaleString()} RWF`, 20, 98);
    doc.text(`${t("home.profit")}: ${(revenue - seasonExpenses).toLocaleString()} RWF`, 20, 106);

    doc.text(t("report.eligibility"), 20, 120);
    if (loan.eligible) {
      doc.text(`Loan: up to ${loan.amountRwf.toLocaleString()} RWF`, 20, 128);
    } else {
      doc.text("Loan: Not yet eligible", 20, 128);
    }
    if (insurance[0]) {
      doc.text(
        `Insurance: ${getCoverageLabel(insurance[0].coverageType, language)}`,
        20,
        136
      );
    }

    doc.save(`farm-trust-report-${profile.fullName.replace(/\s/g, "-")}.pdf`);
  };

  return (
    <>
      <button
        onClick={handleDownload}
        className={`flex min-h-touch items-center justify-center gap-2 rounded-xl border border-forest/20 bg-white px-4 py-3 font-medium text-forest transition-colors hover:bg-cream ${className}`}
      >
        <Download size={18} />
        {t("app.download")}
      </button>
      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        feature="pdf"
      />
    </>
  );
}
