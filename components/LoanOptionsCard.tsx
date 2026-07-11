"use client";

import { useState } from "react";
import { getLoanOffer, formatRwf } from "@/lib/loan-tiers";
import { useLanguage } from "@/lib/i18n-context";

interface LoanOptionsCardProps {
  score: number;
  onNotEligibleClick?: () => void;
}

export function LoanOptionsCard({ score, onNotEligibleClick }: LoanOptionsCardProps) {
  const { t, language } = useLanguage();
  const offer = getLoanOffer(score);
  const [applied, setApplied] = useState(false);

  return (
    <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-lg font-semibold text-forest">
        {t("credit.loanOptions")}
      </h3>

      <p className="mb-4 text-xs font-medium text-gold-dark">
        {t("app.simulatedLender")}
      </p>

      {offer.eligible ? (
        <>
          <p className="text-sm text-forest/70">{t("loan.eligible")}</p>
          <p className="my-2 text-3xl font-bold text-forest">
            {formatRwf(offer.amountRwf, language)}
          </p>
          <p className="text-sm text-forest/60">
            {t("loan.interestRate")}: {offer.interestRate}% {t("loan.perYear")}
          </p>
          <button
            onClick={() => setApplied(true)}
            disabled={applied}
            className="mt-4 min-h-touch w-full rounded-xl bg-forest px-4 py-3 font-medium text-white transition-colors hover:bg-forest-light disabled:bg-forest/50"
          >
            {applied ? t("credit.applicationSaved") : t("app.apply")}
          </button>
        </>
      ) : (
        <>
          <p className="text-lg font-medium text-red-600">{t("loan.notEligible")}</p>
          <p className="mt-2 text-sm text-forest/70">{t("credit.notEligible")}</p>
          {onNotEligibleClick && (
            <button
              onClick={onNotEligibleClick}
              className="mt-4 min-h-touch text-sm font-medium text-forest underline"
            >
              {t("credit.action")}
            </button>
          )}
        </>
      )}
    </div>
  );
}
