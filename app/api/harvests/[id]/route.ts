import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { harvestCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeHarvest, toDate } from "@/lib/farm-service";

type Ctx = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const harvest = await prisma.harvest.findUnique({ where: { id: params.id } });
    if (!harvest || harvest.deletedAt) throw new ApiError("Harvest not found", 404);
    await assertFarmOwnership(harvest.farmId, user);
    const body = parseBody(harvestCreateSchema.partial(), await readJson(req));

    const updated = await prisma.harvest.update({
      where: { id: params.id },
      data: {
        cropId: body.cropId === undefined ? undefined : body.cropId,
        cropType: body.cropType,
        quantityKg: body.quantityKg,
        date: body.date ? toDate(body.date) : undefined,
        season: body.season,
        plotSizeHa: body.plotSizeHa,
        isSample: body.isSample,
      },
    });
    return jsonOk({ harvest: serializeHarvest(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const harvest = await prisma.harvest.findUnique({ where: { id: params.id } });
    if (!harvest) throw new ApiError("Harvest not found", 404);
    await assertFarmOwnership(harvest.farmId, user);
    await prisma.harvest.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
