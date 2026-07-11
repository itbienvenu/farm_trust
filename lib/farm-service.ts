import {
  Crop,
  Expense,
  Farm,
  Harvest,
  Sale,
  User,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { calculateCreditScore } from "@/lib/credit-score";
import { CURRENT_SEASON } from "@/lib/constants";
import {
  Crop as DomainCrop,
  Expense as DomainExpense,
  FarmProfile,
  Harvest as DomainHarvest,
  Sale as DomainSale,
  CropType,
} from "@/lib/types";

export type FarmWithRecords = Farm & {
  crops: Crop[];
  harvests: Harvest[];
  sales: Sale[];
  expenses: Expense[];
};

export function parsePrimaryCrops(raw: string): CropType[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CropType[];
  } catch {
    /* ignore */
  }
  return [];
}

export function serializeFarm(farm: Farm) {
  return {
    id: farm.id,
    userId: farm.userId,
    fullName: farm.fullName,
    phone: farm.phone,
    district: farm.district,
    nationalId: farm.nationalId,
    farmSizeHa: farm.farmSizeHa,
    primaryCrops: parsePrimaryCrops(farm.primaryCrops),
    createdAt: farm.createdAt.toISOString(),
    updatedAt: farm.updatedAt.toISOString(),
  };
}

export function serializeCrop(c: Crop) {
  return {
    id: c.id,
    clientId: c.clientId,
    farmId: c.farmId,
    type: c.type,
    plotSizeHa: c.plotSizeHa,
    plantingDate: c.plantingDate.toISOString().slice(0, 10),
    season: c.season,
    isSample: c.isSample,
    syncStatus: "synced" as const,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

export function serializeHarvest(h: Harvest) {
  return {
    id: h.id,
    clientId: h.clientId,
    farmId: h.farmId,
    cropId: h.cropId,
    cropType: h.cropType,
    quantityKg: h.quantityKg,
    date: h.date.toISOString().slice(0, 10),
    season: h.season,
    plotSizeHa: h.plotSizeHa,
    isSample: h.isSample,
    syncStatus: "synced" as const,
    createdAt: h.createdAt.toISOString(),
    updatedAt: h.updatedAt.toISOString(),
  };
}

export function serializeSale(s: Sale) {
  return {
    id: s.id,
    clientId: s.clientId,
    farmId: s.farmId,
    cropType: s.cropType,
    quantityKg: s.quantityKg,
    pricePerKg: s.pricePerKg,
    buyerType: s.buyerType,
    date: s.date.toISOString().slice(0, 10),
    season: s.season,
    isSample: s.isSample,
    syncStatus: "synced" as const,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

export function serializeExpense(e: Expense) {
  return {
    id: e.id,
    clientId: e.clientId,
    farmId: e.farmId,
    cropType: e.cropType,
    category: e.category,
    amount: e.amount,
    date: e.date.toISOString().slice(0, 10),
    season: e.season,
    isSample: e.isSample,
    syncStatus: "synced" as const,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  };
}

export async function getFarmForUser(farmId: string, userId: string): Promise<Farm> {
  const farm = await prisma.farm.findFirst({ where: { id: farmId, userId } });
  if (!farm) throw new ApiError("Farm not found", 404);
  return farm;
}

export async function loadFarmBundle(farmId: string): Promise<FarmWithRecords> {
  const farm = await prisma.farm.findUnique({
    where: { id: farmId },
    include: {
      crops: { where: { deletedAt: null }, orderBy: { plantingDate: "desc" } },
      harvests: { where: { deletedAt: null }, orderBy: { date: "desc" } },
      sales: { where: { deletedAt: null }, orderBy: { date: "desc" } },
      expenses: { where: { deletedAt: null }, orderBy: { date: "desc" } },
    },
  });
  if (!farm) throw new ApiError("Farm not found", 404);
  return farm;
}

export function toDomainProfile(farm: Farm): FarmProfile {
  return {
    id: farm.id,
    fullName: farm.fullName,
    phone: farm.phone,
    district: farm.district,
    nationalId: farm.nationalId ?? undefined,
    farmSizeHa: farm.farmSizeHa,
    primaryCrops: parsePrimaryCrops(farm.primaryCrops),
    createdAt: farm.createdAt.toISOString(),
  };
}

export function toDomainCrops(crops: Crop[]): DomainCrop[] {
  return crops.map((c) => ({
    id: c.id,
    type: c.type as CropType,
    plotSizeHa: c.plotSizeHa,
    plantingDate: c.plantingDate.toISOString().slice(0, 10),
    season: c.season,
    isSample: c.isSample,
    syncStatus: "synced",
  }));
}

export function toDomainHarvests(harvests: Harvest[]): DomainHarvest[] {
  return harvests.map((h) => ({
    id: h.id,
    cropId: h.cropId || "",
    cropType: h.cropType as CropType,
    quantityKg: h.quantityKg,
    date: h.date.toISOString().slice(0, 10),
    season: h.season,
    plotSizeHa: h.plotSizeHa,
    isSample: h.isSample,
    syncStatus: "synced",
  }));
}

export function toDomainSales(sales: Sale[]): DomainSale[] {
  return sales.map((s) => ({
    id: s.id,
    cropType: s.cropType as CropType,
    quantityKg: s.quantityKg,
    pricePerKg: s.pricePerKg,
    buyerType: s.buyerType as DomainSale["buyerType"],
    date: s.date.toISOString().slice(0, 10),
    season: s.season,
    isSample: s.isSample,
    syncStatus: "synced",
  }));
}

export function toDomainExpenses(expenses: Expense[]): DomainExpense[] {
  return expenses.map((e) => ({
    id: e.id,
    cropType: e.cropType as CropType,
    category: e.category as DomainExpense["category"],
    amount: e.amount,
    date: e.date.toISOString().slice(0, 10),
    season: e.season,
    isSample: e.isSample,
    syncStatus: "synced",
  }));
}

export function scoreFarm(farm: FarmWithRecords) {
  return calculateCreditScore(
    toDomainProfile(farm),
    toDomainCrops(farm.crops),
    toDomainHarvests(farm.harvests),
    toDomainSales(farm.sales),
    toDomainExpenses(farm.expenses)
  );
}

export function buildFarmDataJson(farm: FarmWithRecords) {
  const profile = toDomainProfile(farm);
  const crops = toDomainCrops(farm.crops);
  const harvests = toDomainHarvests(farm.harvests);
  const sales = toDomainSales(farm.sales);
  const expenses = toDomainExpenses(farm.expenses);
  const revenue = sales
    .filter((s) => s.season === CURRENT_SEASON)
    .reduce((sum, s) => sum + s.quantityKg * s.pricePerKg, 0);
  const seasonExpenses = expenses
    .filter((e) => e.season === CURRENT_SEASON)
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    profile,
    crops,
    harvests,
    sales,
    expenses,
    seasonRevenue: revenue,
    seasonExpenses,
  };
}

export function financeSummary(farm: FarmWithRecords, season?: string) {
  const target = season || CURRENT_SEASON;
  const sales = farm.sales.filter((s) => s.season === target);
  const expenses = farm.expenses.filter((e) => e.season === target);
  const harvests = farm.harvests.filter((h) => h.season === target);

  const revenue = sales.reduce((sum, s) => sum + s.quantityKg * s.pricePerKg, 0);
  const expenseTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const byCropRevenue: Record<string, number> = {};
  const byCategoryExpense: Record<string, number> = {};

  for (const s of sales) {
    byCropRevenue[s.cropType] =
      (byCropRevenue[s.cropType] || 0) + s.quantityKg * s.pricePerKg;
  }
  for (const e of expenses) {
    byCategoryExpense[e.category] = (byCategoryExpense[e.category] || 0) + e.amount;
  }

  return {
    season: target,
    revenue,
    expenses: expenseTotal,
    profit: revenue - expenseTotal,
    harvestKg: harvests.reduce((sum, h) => sum + h.quantityKg, 0),
    byCropRevenue,
    byCategoryExpense,
    recordCounts: {
      crops: farm.crops.filter((c) => c.season === target).length,
      harvests: harvests.length,
      sales: sales.length,
      expenses: expenses.length,
    },
  };
}

export async function assertFarmOwnership(farmId: string, user: User): Promise<Farm> {
  if (user.role === "ADMIN") {
    const farm = await prisma.farm.findUnique({ where: { id: farmId } });
    if (!farm) throw new ApiError("Farm not found", 404);
    return farm;
  }
  return getFarmForUser(farmId, user.id);
}

export function toDate(value: string): Date {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new ApiError(`Invalid date: ${value}`, 400);
  return d;
}
