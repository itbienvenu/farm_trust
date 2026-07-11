import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { toDate } from "@/lib/farm-service";
import {
  serializeCrop,
  serializeExpense,
  serializeHarvest,
  serializeSale,
} from "@/lib/farm-service";
import type { DbBuyerType, DbCropType, DbExpenseCategory } from "@/lib/db-types";

type SyncOp = {
  type: "crop" | "harvest" | "sale" | "expense";
  action: "create" | "update" | "delete";
  clientId: string;
  updatedAt?: string;
  data?: Record<string, unknown>;
};

/**
 * Idempotent offline sync push.
 * Uses (farmId, clientId) uniqueness so replaying the same op is safe.
 * Last-write-wins via client updatedAt when provided.
 */
export async function applySyncPush(farmId: string, operations: SyncOp[]) {
  const results: { clientId: string; type: string; status: string; id?: string }[] = [];

  for (const op of operations) {
    try {
      const result = await applyOne(farmId, op);
      results.push(result);
    } catch (err) {
      results.push({
        clientId: op.clientId,
        type: op.type,
        status: `error:${err instanceof Error ? err.message : "failed"}`,
      });
    }
  }

  return results;
}

async function applyOne(farmId: string, op: SyncOp) {
  const { type, action, clientId, data = {}, updatedAt } = op;

  if (action === "delete") {
    await softDelete(farmId, type, clientId);
    return { clientId, type, status: "deleted" };
  }

  if (type === "crop") {
    const existing = await prisma.crop.findUnique({
      where: { farmId_clientId: { farmId, clientId } },
    });
    if (existing && updatedAt && existing.updatedAt > new Date(updatedAt)) {
      return { clientId, type, status: "skipped_conflict", id: existing.id };
    }

    const payload: Prisma.CropUncheckedCreateInput = {
      farmId,
      clientId,
      type: String(data.type) as DbCropType,
      plotSizeHa: Number(data.plotSizeHa),
      plantingDate: toDate(String(data.plantingDate)),
      season: String(data.season),
      isSample: Boolean(data.isSample),
    };

    const row = existing
      ? await prisma.crop.update({
          where: { id: existing.id },
          data: {
            type: payload.type,
            plotSizeHa: payload.plotSizeHa,
            plantingDate: payload.plantingDate,
            season: payload.season,
            deletedAt: null,
          },
        })
      : await prisma.crop.create({ data: payload });

    return { clientId, type, status: existing ? "updated" : "created", id: row.id };
  }

  if (type === "harvest") {
    const existing = await prisma.harvest.findUnique({
      where: { farmId_clientId: { farmId, clientId } },
    });
    if (existing && updatedAt && existing.updatedAt > new Date(updatedAt)) {
      return { clientId, type, status: "skipped_conflict", id: existing.id };
    }

    const payload = {
      farmId,
      clientId,
      cropId: data.cropId ? String(data.cropId) : null,
      cropType: String(data.cropType) as DbCropType,
      quantityKg: Number(data.quantityKg),
      date: toDate(String(data.date)),
      season: String(data.season),
      plotSizeHa: Number(data.plotSizeHa),
      isSample: Boolean(data.isSample),
    };

    const row = existing
      ? await prisma.harvest.update({
          where: { id: existing.id },
          data: { ...payload, deletedAt: null },
        })
      : await prisma.harvest.create({ data: payload });

    return { clientId, type, status: existing ? "updated" : "created", id: row.id };
  }

  if (type === "sale") {
    const existing = await prisma.sale.findUnique({
      where: { farmId_clientId: { farmId, clientId } },
    });
    if (existing && updatedAt && existing.updatedAt > new Date(updatedAt)) {
      return { clientId, type, status: "skipped_conflict", id: existing.id };
    }

    const payload = {
      farmId,
      clientId,
      cropType: String(data.cropType) as DbCropType,
      quantityKg: Number(data.quantityKg),
      pricePerKg: Number(data.pricePerKg),
      buyerType: String(data.buyerType) as DbBuyerType,
      date: toDate(String(data.date)),
      season: String(data.season),
      isSample: Boolean(data.isSample),
    };

    const row = existing
      ? await prisma.sale.update({
          where: { id: existing.id },
          data: { ...payload, deletedAt: null },
        })
      : await prisma.sale.create({ data: payload });

    return { clientId, type, status: existing ? "updated" : "created", id: row.id };
  }

  if (type === "expense") {
    const existing = await prisma.expense.findUnique({
      where: { farmId_clientId: { farmId, clientId } },
    });
    if (existing && updatedAt && existing.updatedAt > new Date(updatedAt)) {
      return { clientId, type, status: "skipped_conflict", id: existing.id };
    }

    const payload = {
      farmId,
      clientId,
      cropType: String(data.cropType) as DbCropType,
      category: String(data.category) as DbExpenseCategory,
      amount: Number(data.amount),
      date: toDate(String(data.date)),
      season: String(data.season),
      isSample: Boolean(data.isSample),
    };

    const row = existing
      ? await prisma.expense.update({
          where: { id: existing.id },
          data: { ...payload, deletedAt: null },
        })
      : await prisma.expense.create({ data: payload });

    return { clientId, type, status: existing ? "updated" : "created", id: row.id };
  }

  throw new ApiError(`Unknown sync type: ${type}`, 400);
}

async function softDelete(
  farmId: string,
  type: SyncOp["type"],
  clientId: string
) {
  const now = new Date();
  if (type === "crop") {
    await prisma.crop.updateMany({
      where: { farmId, clientId },
      data: { deletedAt: now },
    });
  } else if (type === "harvest") {
    await prisma.harvest.updateMany({
      where: { farmId, clientId },
      data: { deletedAt: now },
    });
  } else if (type === "sale") {
    await prisma.sale.updateMany({
      where: { farmId, clientId },
      data: { deletedAt: now },
    });
  } else {
    await prisma.expense.updateMany({
      where: { farmId, clientId },
      data: { deletedAt: now },
    });
  }
}

export async function pullChanges(farmId: string, since?: string) {
  const sinceDate = since ? new Date(since) : new Date(0);
  const whereUpdated = { farmId, updatedAt: { gt: sinceDate } };

  const [crops, harvests, sales, expenses, farm] = await Promise.all([
    prisma.crop.findMany({ where: whereUpdated }),
    prisma.harvest.findMany({ where: whereUpdated }),
    prisma.sale.findMany({ where: whereUpdated }),
    prisma.expense.findMany({ where: whereUpdated }),
    prisma.farm.findUnique({ where: { id: farmId } }),
  ]);

  return {
    serverTime: new Date().toISOString(),
    farm: farm
      ? {
          id: farm.id,
          updatedAt: farm.updatedAt.toISOString(),
          fullName: farm.fullName,
          phone: farm.phone,
          district: farm.district,
          nationalId: farm.nationalId,
          farmSizeHa: farm.farmSizeHa,
          primaryCrops: JSON.parse(farm.primaryCrops || "[]"),
        }
      : null,
    crops: crops.map(serializeCrop),
    harvests: harvests.map(serializeHarvest),
    sales: sales.map(serializeSale),
    expenses: expenses.map(serializeExpense),
  };
}
