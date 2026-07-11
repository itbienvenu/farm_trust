import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { handleApiError, jsonOk } from "@/lib/api";
import { assertEnterpriseAccess } from "@/lib/subscription";
import { calculateCreditScore } from "@/lib/credit-score";
import {
  parsePrimaryCrops,
  toDomainCrops,
  toDomainExpenses,
  toDomainHarvests,
  toDomainProfile,
  toDomainSales,
} from "@/lib/farm-service";
import { getLoanOffer } from "@/lib/loan-tiers";

/**
 * Portfolio analytics for banks / cooperatives / enterprise plan.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    assertEnterpriseAccess(user);

    const district = req.nextUrl.searchParams.get("district") || undefined;

    const farms = await prisma.farm.findMany({
      where: district ? { district } : undefined,
      include: {
        crops: { where: { deletedAt: null } },
        harvests: { where: { deletedAt: null } },
        sales: { where: { deletedAt: null } },
        expenses: { where: { deletedAt: null } },
        user: { select: { id: true, fullName: true, email: true, phone: true } },
      },
      take: 500,
    });

    const scored = farms.map((farm) => {
      const score = calculateCreditScore(
        toDomainProfile(farm),
        toDomainCrops(farm.crops),
        toDomainHarvests(farm.harvests),
        toDomainSales(farm.sales),
        toDomainExpenses(farm.expenses)
      );
      const loan = getLoanOffer(score.total);
      return {
        farmId: farm.id,
        farmer: farm.user.fullName,
        district: farm.district,
        farmSizeHa: farm.farmSizeHa,
        primaryCrops: parsePrimaryCrops(farm.primaryCrops),
        score: score.total,
        loanEligible: loan.eligible,
        loanAmountRwf: loan.amountRwf,
      };
    });

    const total = scored.length || 1;
    const low = scored.filter((s) => s.score >= 650).length;
    const medium = scored.filter((s) => s.score >= 500 && s.score < 650).length;
    const high = scored.filter((s) => s.score < 500).length;
    const insuredProxy = scored.filter((s) => s.score >= 500).length;
    const avgScore =
      scored.reduce((sum, s) => sum + s.score, 0) / (scored.length || 1);
    const avgLoan =
      scored
        .filter((s) => s.loanEligible)
        .reduce((sum, s) => sum + s.loanAmountRwf, 0) /
        (scored.filter((s) => s.loanEligible).length || 1) || 0;

    const districts = Array.from(new Set(scored.map((s) => s.district)));

    return jsonOk({
      summary: {
        farmers: scored.length,
        avgScore: Math.round(avgScore),
        insuredProxy,
        avgLoanRwf: Math.round(avgLoan),
        districts: districts.length,
      },
      riskDistribution: {
        lowRisk_650plus: Math.round((low / total) * 100),
        mediumRisk_500_650: Math.round((medium / total) * 100),
        highRisk_below_500: Math.round((high / total) * 100),
      },
      farms: scored,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
