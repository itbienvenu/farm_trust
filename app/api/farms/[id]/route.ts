import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { farmUpdateSchema } from "@/lib/validations";
import {
  assertFarmOwnership,
  loadFarmBundle,
  serializeCrop,
  serializeExpense,
  serializeFarm,
  serializeHarvest,
  serializeSale,
} from "@/lib/farm-service";

type Ctx = { params: { id: string } };

export async function GET(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    await assertFarmOwnership(params.id, user);
    const include = req.nextUrl.searchParams.get("include") === "records";

    if (include) {
      const farm = await loadFarmBundle(params.id);
      return jsonOk({
        farm: serializeFarm(farm),
        crops: farm.crops.map(serializeCrop),
        harvests: farm.harvests.map(serializeHarvest),
        sales: farm.sales.map(serializeSale),
        expenses: farm.expenses.map(serializeExpense),
      });
    }

    const farm = await prisma.farm.findUniqueOrThrow({ where: { id: params.id } });
    return jsonOk({ farm: serializeFarm(farm) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    await assertFarmOwnership(params.id, user);
    const body = parseBody(farmUpdateSchema, await readJson(req));

    const farm = await prisma.farm.update({
      where: { id: params.id },
      data: {
        fullName: body.fullName,
        phone: body.phone,
        district: body.district,
        nationalId: body.nationalId === undefined ? undefined : body.nationalId,
        farmSizeHa: body.farmSizeHa,
        primaryCrops: body.primaryCrops
          ? JSON.stringify(body.primaryCrops)
          : undefined,
      },
    });

    return jsonOk({ farm: serializeFarm(farm) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    await assertFarmOwnership(params.id, user);
    await prisma.farm.delete({ where: { id: params.id } });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
