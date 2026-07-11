import { CreditExplanation } from "./types";

export function getMockCreditExplanation(score: number): CreditExplanation {
  if (score < 500) {
    return {
      explanation_en: "Your farm records are still growing. Missing expense logs lower your score.",
      explanation_rw: "Amakuru yawe aracyari make. Kutandika amafaranga yasohotse bigabanya amanota.",
      action_en: "Log this season's fertilizer expenses to strengthen your score.",
      action_rw: "Andika amafaranga y'ifumbire y'iki gihembwe kugira ngo amanota yongere.",
    };
  }
  if (score <= 650) {
    return {
      explanation_en: "Good record keeping and steady sales are helping your score grow.",
      explanation_rw: "Gucunga neza amakuru no kugurisha neza byongera amanota yawe.",
      action_en: "Sell more through cooperatives to improve your revenue trend.",
      action_rw: "Kugurisha binyuze mu koperative kugira ngo amafaranga yinjiye yiyongere.",
    };
  }
  return {
    explanation_en: "Strong harvest history and healthy margins are boosting your score.",
    explanation_rw: "Imyaka myiza n'inyungu nziza byongera amanota yawe cyane.",
    action_en: "Add your National ID to reach the highest loan tier faster.",
    action_rw: "Ongeraho indangamuntu yawe kugira ngo ubone inguzanyo nini vuba.",
  };
}

export async function fetchCreditExplanation(
  farmData: object,
  score: number
): Promise<CreditExplanation> {
  try {
    const res = await fetch("/api/gemini/credit-explanation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farmData, score }),
    });
    if (!res.ok) throw new Error("API error");
    return await res.json();
  } catch {
    return getMockCreditExplanation(score);
  }
}

export async function fetchInsuranceReasons(
  farmData: object,
  packages: object[]
): Promise<{ reason_en: string; reason_rw: string }[]> {
  try {
    const res = await fetch("/api/gemini/insurance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farmData, packages }),
    });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    return data.reasons;
  } catch {
    const crop = (farmData as { profile?: { primaryCrops?: string[]; district?: string } }).profile;
    const primaryCrop = crop?.primaryCrops?.[0] || "maize";
    const district = crop?.district || "Eastern";
    const { getMockInsuranceReasons } = await import("./insurance-mock");
    return getMockInsuranceReasons(primaryCrop as "maize", district);
  }
}

export async function fetchAdvisorResponse(
  farmData: object,
  question: string,
  language: "en" | "rw"
): Promise<string> {
  try {
    const res = await fetch("/api/gemini/advisor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farmData, question, language }),
    });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    return data.response;
  } catch {
    if (language === "rw") {
      return "Reba amakuru yawe — amafaranga yinjiye n'ayasohotse byerekana ko ufite amateka meza.";
    }
    return "Based on your records, your farm shows steady progress this season.";
  }
}
