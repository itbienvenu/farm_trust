import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { saleCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeSale, toDate } from "@/lib/farm-service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);
    const season = req.nextUrl.searchParams.get("season");

    const sales = await prisma.sale.findMany({
      where: { farmId, deletedAt: null, ...(season ? { season } : {}) },
      orderBy: { date: "desc" },
    });
    return jsonOk({ sales: sales.map(serializeSale) });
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
    const body = parseBody(saleCreateSchema, await readJson(req));

    if (body.id) {
      const existing = await prisma.sale.findUnique({
        where: { farmId_clientId: { farmId, clientId: body.id } },
      });
      if (existing) {
        const updated = await prisma.sale.update({
          where: { id: existing.id },
          data: {
            cropType: body.cropType,
            quantityKg: body.quantityKg,
            pricePerKg: body.pricePerKg,
            buyerType: body.buyerType,
            date: toDate(body.date),
            season: body.season,
            isSample: body.isSample,
            deletedAt: null,
          },
        });
        return jsonOk({ sale: serializeSale(updated) });
      }
    }

    const sale = await prisma.sale.create({
      data: {
        farmId,
        clientId: body.id ?? null,
        cropType: body.cropType,
        quantityKg: body.quantityKg,
        pricePerKg: body.pricePerKg,
        buyerType: body.buyerType,
        date: toDate(body.date),
        season: body.season,
        isSample: body.isSample,
      },
    });
    return jsonOk({ sale: serializeSale(sale) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
