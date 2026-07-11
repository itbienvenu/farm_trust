import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { syncPushSchema } from "@/lib/validations";
import { assertFarmOwnership } from "@/lib/farm-service";
import { applySyncPush } from "@/lib/sync-service";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const body = parseBody(syncPushSchema, await readJson(req));
    await assertFarmOwnership(body.farmId, user);

    const results = await applySyncPush(body.farmId, body.operations);
    return jsonOk({
      results,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
