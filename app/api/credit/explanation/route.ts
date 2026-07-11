import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk } from "@/lib/api";
import {
  assertFarmOwnership,
  buildFarmDataJson,
  loadFarmBundle,
  scoreFarm,
} from "@/lib/farm-service";
import { generateCreditExplanation } from "@/lib/gemini-server";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const farm = await loadFarmBundle(farmId);
    const score = scoreFarm(farm);
    const farmData = buildFarmDataJson(farm);
    const explanation = await generateCreditExplanation(farmData, score.total);

    await prisma.creditScoreSnapshot.create({
      data: {
        userId: user.id,
        farmId,
        total: score.total,
        profileCompleteness: score.profileCompleteness,
        recordConsistency: score.recordConsistency,
        revenueTrend: score.revenueTrend,
        expenseRatio: score.expenseRatio,
        diversification: score.diversification,
        explanationEn: explanation.explanation_en,
        explanationRw: explanation.explanation_rw,
        actionEn: explanation.action_en,
        actionRw: explanation.action_rw,
      },
    });

    return jsonOk({
      score,
      explanation: {
        explanation_en: explanation.explanation_en,
        explanation_rw: explanation.explanation_rw,
        action_en: explanation.action_en,
        action_rw: explanation.action_rw,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
