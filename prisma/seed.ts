import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/auth";
import { seedFarmRecords } from "../lib/seed-farm";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hashPassword("Password123!");

  const farmer = await prisma.user.upsert({
    where: { email: "farmer@farmtrust.rw" },
    update: {},
    create: {
      email: "farmer@farmtrust.rw",
      phone: "+250788000001",
      passwordHash,
      fullName: "Jean Uwimana",
      role: "FARMER",
      language: "en",
      subscriptionTier: "BASIC",
      advisorMonthKey: `${new Date().getFullYear()}-${new Date().getMonth()}`,
    },
  });

  const proFarmer = await prisma.user.upsert({
    where: { email: "pro@farmtrust.rw" },
    update: {},
    create: {
      email: "pro@farmtrust.rw",
      phone: "+250788000002",
      passwordHash,
      fullName: "Marie Mukamana",
      role: "FARMER",
      language: "rw",
      subscriptionTier: "FARMER_PRO",
      advisorMonthKey: `${new Date().getFullYear()}-${new Date().getMonth()}`,
    },
  });

  const enterprise = await prisma.user.upsert({
    where: { email: "bank@farmtrust.rw" },
    update: {},
    create: {
      email: "bank@farmtrust.rw",
      phone: "+250788000003",
      passwordHash,
      fullName: "BK Agri Desk",
      role: "BANK",
      language: "en",
      subscriptionTier: "ENTERPRISE",
      organizationName: "Bank of Kigali — Agri",
      advisorMonthKey: `${new Date().getFullYear()}-${new Date().getMonth()}`,
    },
  });

  const existingFarm = await prisma.farm.findFirst({ where: { userId: farmer.id } });
  if (!existingFarm) {
    const farm = await prisma.farm.create({
      data: {
        userId: farmer.id,
        fullName: farmer.fullName,
        phone: farmer.phone || "+250788000001",
        district: "Kayonza",
        nationalId: "1199780000000001",
        farmSizeHa: 1.5,
        primaryCrops: JSON.stringify(["maize", "beans"]),
      },
    });

    await seedFarmRecords(prisma, farm.id, {
      id: farm.id,
      fullName: farm.fullName,
      phone: farm.phone,
      district: farm.district,
      nationalId: farm.nationalId ?? undefined,
      farmSizeHa: farm.farmSizeHa,
      primaryCrops: ["maize", "beans"],
      createdAt: farm.createdAt.toISOString(),
    });
  }

  const existingProFarm = await prisma.farm.findFirst({ where: { userId: proFarmer.id } });
  if (!existingProFarm) {
    const farm = await prisma.farm.create({
      data: {
        userId: proFarmer.id,
        fullName: proFarmer.fullName,
        phone: proFarmer.phone || "+250788000002",
        district: "Musanze",
        farmSizeHa: 2.2,
        primaryCrops: JSON.stringify(["coffee", "beans"]),
      },
    });

    await seedFarmRecords(prisma, farm.id, {
      id: farm.id,
      fullName: farm.fullName,
      phone: farm.phone,
      district: farm.district,
      farmSizeHa: farm.farmSizeHa,
      primaryCrops: ["coffee", "beans"],
      createdAt: farm.createdAt.toISOString(),
    });
  }

  console.log("Seed complete:");
  console.log("  farmer@farmtrust.rw / Password123! (Basic + sample farm)");
  console.log("  pro@farmtrust.rw / Password123! (Farmer Pro + sample farm)");
  console.log("  bank@farmtrust.rw / Password123! (Enterprise/Bank)");
  console.log(`  enterprise user id: ${enterprise.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
