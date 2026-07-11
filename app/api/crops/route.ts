import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { cropCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeCrop, toDate } from "@/lib/farm-service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const season = req.nextUrl.searchParams.get("season");
    const crops = await prisma.crop.findMany({
      where: {
        farmId,
        deletedAt: null,
        ...(season ? { season } : {}),
      },
      orderBy: { plantingDate: "desc" },
    });
    return jsonOk({ crops: crops.map(serializeCrop) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId query param is required", 400);
    await assertFarmOwnership(farmId, user);

    const body = parseBody(cropCreateSchema, await readJson(req));

    if (body.id) {
      const existing = await prisma.crop.findUnique({
        where: { farmId_clientId: { farmId, clientId: body.id } },
      });
      if (existing) {
        const updated = await prisma.crop.update({
          where: { id: existing.id },
          data: {
            type: body.type,
            plotSizeHa: body.plotSizeHa,
            plantingDate: toDate(body.plantingDate),
            season: body.season,
            isSample: body.isSample,
            deletedAt: null,
          },
        });
        return jsonOk({ crop: serializeCrop(updated) });
      }
    }

    const crop = await prisma.crop.create({
      data: {
        farmId,
        clientId: body.id ?? null,
        type: body.type,
        plotSizeHa: body.plotSizeHa,
        plantingDate: toDate(body.plantingDate),
        season: body.season,
        isSample: body.isSample,
      },
    });
    return jsonOk({ crop: serializeCrop(crop) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
