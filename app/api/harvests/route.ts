import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { harvestCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeHarvest, toDate } from "@/lib/farm-service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);
    const season = req.nextUrl.searchParams.get("season");

    const harvests = await prisma.harvest.findMany({
      where: { farmId, deletedAt: null, ...(season ? { season } : {}) },
      orderBy: { date: "desc" },
    });
    return jsonOk({ harvests: harvests.map(serializeHarvest) });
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
    const body = parseBody(harvestCreateSchema, await readJson(req));

    if (body.id) {
      const existing = await prisma.harvest.findUnique({
        where: { farmId_clientId: { farmId, clientId: body.id } },
      });
      if (existing) {
        const updated = await prisma.harvest.update({
          where: { id: existing.id },
          data: {
            cropId: body.cropId ?? null,
            cropType: body.cropType,
            quantityKg: body.quantityKg,
            date: toDate(body.date),
            season: body.season,
            plotSizeHa: body.plotSizeHa,
            isSample: body.isSample,
            deletedAt: null,
          },
        });
        return jsonOk({ harvest: serializeHarvest(updated) });
      }
    }

    const harvest = await prisma.harvest.create({
      data: {
        farmId,
        clientId: body.id ?? null,
        cropId: body.cropId ?? null,
        cropType: body.cropType,
        quantityKg: body.quantityKg,
        date: toDate(body.date),
        season: body.season,
        plotSizeHa: body.plotSizeHa,
        isSample: body.isSample,
      },
    });
    return jsonOk({ harvest: serializeHarvest(harvest) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
