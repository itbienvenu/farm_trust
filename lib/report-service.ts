import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { FarmWithRecords, financeSummary, scoreFarm, serializeFarm } from "@/lib/farm-service";
import { getLoanOffer } from "@/lib/loan-tiers";
import { getInsurancePackages, getCoverageLabel } from "@/lib/insurance-mock";
import { parsePrimaryCrops } from "@/lib/farm-service";
import { CURRENT_SEASON } from "@/lib/constants";
import { Language } from "@/lib/types";

const LABELS = {
  en: {
    title: "Farm Trust Financial Report",
    generated: "Generated",
    farmer: "Farmer",
    district: "District",
    farmSize: "Farm size",
    score: "Agri Credit Score",
    season: "Season summary",
    revenue: "Revenue",
    expenses: "Expenses",
    profit: "Profit",
    loan: "Loan eligibility",
    insurance: "Insurance recommendation",
    notEligible: "Not yet eligible",
    upTo: "Eligible up to",
  },
  rw: {
    title: "Raporo y'Imari ya Farm Trust",
    generated: "Yakozwe",
    farmer: "Umuhinzi",
    district: "Akarere",
    farmSize: "Ubunini bw'ubutaka",
    score: "Amanota y'Inguzanyo",
    season: "Incamake y'igihembwe",
    revenue: "Amafaranga yinjiye",
    expenses: "Amafaranga yasohotse",
    profit: "Inyungu",
    loan: "Ubushobozi bw'inguzanyo",
    insurance: "Ubwishingizi busabwa",
    notEligible: "Ntabwo uraboneka",
    upTo: "Urabona kugeza kuri",
  },
} as const;

/**
 * Server-side PDF financial report (pdf-lib — works cleanly in Next.js).
 * Gated by subscription in the API route.
 */
export async function generateFinancialReportPdf(
  farm: FarmWithRecords,
  language: Language = "en"
): Promise<Buffer> {
  const t = LABELS[language];
  const score = scoreFarm(farm);
  const summary = financeSummary(farm);
  const loan = getLoanOffer(score.total);
  const primaryCrop = parsePrimaryCrops(farm.primaryCrops)[0] || "maize";
  const insurance = getInsurancePackages(primaryCrop, farm.district);
  const farmMeta = serializeFarm(farm);

  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const { height } = page.getSize();
  let y = height - 50;

  const line = (text: string, opts?: { size?: number; bold?: boolean; gap?: number }) => {
    const size = opts?.size ?? 11;
    page.drawText(text, {
      x: 50,
      y,
      size,
      font: opts?.bold ? bold : font,
      color: rgb(0.1, 0.2, 0.1),
    });
    y -= opts?.gap ?? size + 8;
  };

  line(t.title, { size: 18, bold: true, gap: 22 });
  line(`${t.generated}: ${new Date().toLocaleDateString()}`, { size: 10, gap: 20 });
  line(`${t.farmer}: ${farmMeta.fullName}`);
  line(`${t.district}: ${farmMeta.district}`);
  line(`${t.farmSize}: ${farmMeta.farmSizeHa} ha`, { gap: 18 });
  line(`${t.score}: ${score.total}/850`, { size: 14, bold: true, gap: 16 });
  line(`  Profile: ${score.profileCompleteness}`, { size: 10 });
  line(`  Consistency: ${score.recordConsistency}`, { size: 10 });
  line(`  Revenue trend: ${score.revenueTrend}`, { size: 10 });
  line(`  Expense ratio: ${score.expenseRatio}`, { size: 10 });
  line(`  Diversification: ${score.diversification}`, { size: 10, gap: 18 });
  line(`${t.season} (${CURRENT_SEASON})`, { bold: true });
  line(`${t.revenue}: ${summary.revenue.toLocaleString()} RWF`, { size: 10 });
  line(`${t.expenses}: ${summary.expenses.toLocaleString()} RWF`, { size: 10 });
  line(`${t.profit}: ${summary.profit.toLocaleString()} RWF`, { size: 10, gap: 18 });
  line(t.loan, { bold: true });
  if (loan.eligible) {
    line(
      `${t.upTo} ${loan.amountRwf.toLocaleString()} RWF @ ${loan.interestRate}%`,
      { size: 10, gap: 18 }
    );
  } else {
    line(t.notEligible, { size: 10, gap: 18 });
  }
  if (insurance[0]) {
    line(t.insurance, { bold: true });
    line(
      `${getCoverageLabel(insurance[0].coverageType, language)} — premium ${insurance[0].premiumRwf.toLocaleString()} RWF`,
      { size: 10 }
    );
  }

  const bytes = await doc.save();
  return Buffer.from(bytes);
}
