import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk } from "@/lib/api";
import {
  assertFarmOwnership,
  loadFarmBundle,
  scoreFarm,
} from "@/lib/farm-service";
import { getScoreColor } from "@/lib/credit-score";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const farm = await loadFarmBundle(farmId);
    const breakdown = scoreFarm(farm);

    const snapshot = await prisma.creditScoreSnapshot.create({
      data: {
        userId: user.id,
        farmId,
        total: breakdown.total,
        profileCompleteness: breakdown.profileCompleteness,
        recordConsistency: breakdown.recordConsistency,
        revenueTrend: breakdown.revenueTrend,
        expenseRatio: breakdown.expenseRatio,
        diversification: breakdown.diversification,
      },
    });

    return jsonOk({
      score: breakdown,
      color: getScoreColor(breakdown.total),
      snapshotId: snapshot.id,
      calculatedAt: snapshot.createdAt.toISOString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
