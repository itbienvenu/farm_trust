import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk } from "@/lib/api";
import { assertFarmOwnership } from "@/lib/farm-service";
import { pullChanges } from "@/lib/sync-service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const since = req.nextUrl.searchParams.get("since") || undefined;
    if (since && Number.isNaN(Date.parse(since))) {
      throw new ApiError("since must be an ISO datetime", 400);
    }

    const payload = await pullChanges(farmId, since);
    return jsonOk(payload);
  } catch (error) {
    return handleApiError(error);
  }
}
