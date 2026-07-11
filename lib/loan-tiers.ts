import { Language } from "./types";

export interface LoanOffer {
  eligible: boolean;
  amountRwf: number;
  interestRate: number;
  messageKey: string;
}

export function getLoanOffer(score: number): LoanOffer {
  if (score < 500) {
    return {
      eligible: false,
      amountRwf: 0,
      interestRate: 0,
      messageKey: "loan.notEligible",
    };
  }
  if (score <= 650) {
    return {
      eligible: true,
      amountRwf: 100000,
      interestRate: 18,
      messageKey: "loan.eligible",
    };
  }
  if (score <= 750) {
    return {
      eligible: true,
      amountRwf: 300000,
      interestRate: 15,
      messageKey: "loan.eligible",
    };
  }
  return {
    eligible: true,
    amountRwf: 600000,
    interestRate: 12,
    messageKey: "loan.eligible",
  };
}

export function formatRwf(amount: number, lang: Language): string {
  const formatted = amount.toLocaleString();
  return lang === "rw" ? `${formatted} FRW` : `${formatted} RWF`;
}
