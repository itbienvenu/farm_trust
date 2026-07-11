import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { saleCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeSale, toDate } from "@/lib/farm-service";

type Ctx = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const sale = await prisma.sale.findUnique({ where: { id: params.id } });
    if (!sale || sale.deletedAt) throw new ApiError("Sale not found", 404);
    await assertFarmOwnership(sale.farmId, user);
    const body = parseBody(saleCreateSchema.partial(), await readJson(req));

    const updated = await prisma.sale.update({
      where: { id: params.id },
      data: {
        cropType: body.cropType,
        quantityKg: body.quantityKg,
        pricePerKg: body.pricePerKg,
        buyerType: body.buyerType,
        date: body.date ? toDate(body.date) : undefined,
        season: body.season,
        isSample: body.isSample,
      },
    });
    return jsonOk({ sale: serializeSale(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const sale = await prisma.sale.findUnique({ where: { id: params.id } });
    if (!sale) throw new ApiError("Sale not found", 404);
    await assertFarmOwnership(sale.farmId, user);
    await prisma.sale.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
