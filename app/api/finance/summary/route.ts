import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk } from "@/lib/api";
import {
  assertFarmOwnership,
  financeSummary,
  loadFarmBundle,
} from "@/lib/farm-service";
import { SEASONS } from "@/lib/constants";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const season = req.nextUrl.searchParams.get("season") || undefined;
    const farm = await loadFarmBundle(farmId);
    const current = financeSummary(farm, season);
    const bySeason = SEASONS.map((s) => financeSummary(farm, s));

    return jsonOk({ summary: current, bySeason });
  } catch (error) {
    return handleApiError(error);
  }
}
