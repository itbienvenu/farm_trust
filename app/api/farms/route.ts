import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { farmCreateSchema } from "@/lib/validations";
import { serializeFarm } from "@/lib/farm-service";
import { seedFarmRecords } from "@/lib/seed-farm";
import { getPlanLimits } from "@/lib/subscription";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farms = await prisma.farm.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    });
    return jsonOk({ farms: farms.map(serializeFarm) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const body = parseBody(farmCreateSchema, await readJson(req));

    const limits = getPlanLimits(user.subscriptionTier);
    const count = await prisma.farm.count({ where: { userId: user.id } });
    if (count >= limits.maxFarms) {
      throw new ApiError(
        `Your plan allows up to ${limits.maxFarms} farm(s). Upgrade to add more.`,
        402,
        { code: "PLAN_LIMIT", feature: "farms" }
      );
    }

    const farm = await prisma.farm.create({
      data: {
        userId: user.id,
        fullName: body.fullName,
        phone: body.phone,
        district: body.district,
        nationalId: body.nationalId ?? null,
        farmSizeHa: body.farmSizeHa,
        primaryCrops: JSON.stringify(body.primaryCrops),
      },
    });

    if (body.seedSampleData) {
      await seedFarmRecords(prisma, farm.id, {
        id: farm.id,
        fullName: farm.fullName,
        phone: farm.phone,
        district: farm.district,
        nationalId: farm.nationalId ?? undefined,
        farmSizeHa: farm.farmSizeHa,
        primaryCrops: body.primaryCrops,
        createdAt: farm.createdAt.toISOString(),
      });
    }

    return jsonOk({ farm: serializeFarm(farm) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
