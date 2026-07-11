import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { cropCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeCrop, toDate } from "@/lib/farm-service";

type Ctx = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const crop = await prisma.crop.findUnique({ where: { id: params.id } });
    if (!crop || crop.deletedAt) throw new ApiError("Crop not found", 404);
    await assertFarmOwnership(crop.farmId, user);

    const body = parseBody(cropCreateSchema.partial(), await readJson(req));
    const updated = await prisma.crop.update({
      where: { id: params.id },
      data: {
        type: body.type,
        plotSizeHa: body.plotSizeHa,
        plantingDate: body.plantingDate ? toDate(body.plantingDate) : undefined,
        season: body.season,
        isSample: body.isSample,
      },
    });
    return jsonOk({ crop: serializeCrop(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const crop = await prisma.crop.findUnique({ where: { id: params.id } });
    if (!crop) throw new ApiError("Crop not found", 404);
    await assertFarmOwnership(crop.farmId, user);
    await prisma.crop.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
