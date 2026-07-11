import { PrismaClient } from "@prisma/client";
import { generateSeedData } from "@/lib/seed-data";
import { FarmProfile } from "@/lib/types";

/**
 * Insert sample crops/harvests/sales/expenses for a newly created farm
 * (mirrors client onboarding seed behaviour).
 */
export async function seedFarmRecords(
  db: PrismaClient,
  farmId: string,
  profile: FarmProfile
) {
  const seed = generateSeedData(profile);

  for (const crop of seed.crops) {
    await db.crop.create({
      data: {
        id: undefined,
        farmId,
        clientId: crop.id,
        type: crop.type,
        plotSizeHa: crop.plotSizeHa,
        plantingDate: new Date(crop.plantingDate),
        season: crop.season,
        isSample: true,
      },
    });
  }

  // Map sample crop clientIds → DB ids for harvest FKs
  const crops = await db.crop.findMany({ where: { farmId } });
  const byClient = new Map(crops.map((c) => [c.clientId, c.id]));

  for (const harvest of seed.harvests) {
    await db.harvest.create({
      data: {
        farmId,
        clientId: harvest.id,
        cropId: byClient.get(harvest.cropId) ?? null,
        cropType: harvest.cropType,
        quantityKg: harvest.quantityKg,
        date: new Date(harvest.date),
        season: harvest.season,
        plotSizeHa: harvest.plotSizeHa,
        isSample: true,
      },
    });
  }

  for (const sale of seed.sales) {
    await db.sale.create({
      data: {
        farmId,
        clientId: sale.id,
        cropType: sale.cropType,
        quantityKg: sale.quantityKg,
        pricePerKg: sale.pricePerKg,
        buyerType: sale.buyerType,
        date: new Date(sale.date),
        season: sale.season,
        isSample: true,
      },
    });
  }

  for (const expense of seed.expenses) {
    await db.expense.create({
      data: {
        farmId,
        clientId: expense.id,
        cropType: expense.cropType,
        category: expense.category,
        amount: expense.amount,
        date: new Date(expense.date),
        season: expense.season,
        isSample: true,
      },
    });
  }
}
