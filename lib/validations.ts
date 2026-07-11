import { z } from "zod";

export const cropTypeSchema = z.enum(["maize", "beans", "coffee", "cassava", "rice"]);
export const buyerTypeSchema = z.enum(["middleman", "direct", "cooperative"]);
export const expenseCategorySchema = z.enum([
  "seeds",
  "fertilizer",
  "labor",
  "equipment",
  "transport",
]);
export const languageSchema = z.enum(["en", "rw"]);
export const roleSchema = z.enum(["FARMER", "COOPERATIVE", "BANK", "ENTERPRISE", "ADMIN"]);
export const subscriptionTierSchema = z.enum(["basic", "farmer_pro", "enterprise"]);

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(8).max(20).optional(),
  role: roleSchema.optional().default("FARMER"),
  language: languageSchema.optional().default("en"),
  organizationName: z.string().min(2).max(200).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const farmCreateSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().min(8).max(20),
  district: z.string().min(2).max(80),
  nationalId: z.string().min(5).max(30).optional().nullable(),
  farmSizeHa: z.number().positive().max(10000),
  primaryCrops: z.array(cropTypeSchema).min(1).max(5),
  seedSampleData: z.boolean().optional().default(true),
});

export const farmUpdateSchema = farmCreateSchema.partial().omit({ seedSampleData: true });

const isoDate = z.union([z.string().datetime(), z.string().regex(/^\d{4}-\d{2}-\d{2}/)]);

export const cropCreateSchema = z.object({
  id: z.string().min(1).max(64).optional(), // client id for sync
  type: cropTypeSchema,
  plotSizeHa: z.number().positive().max(10000),
  plantingDate: isoDate,
  season: z.string().min(2).max(60),
  isSample: z.boolean().optional().default(false),
});

export const harvestCreateSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  cropId: z.string().min(1).optional().nullable(),
  cropType: cropTypeSchema,
  quantityKg: z.number().positive().max(1_000_000),
  date: isoDate,
  season: z.string().min(2).max(60),
  plotSizeHa: z.number().nonnegative().max(10000),
  isSample: z.boolean().optional().default(false),
});

export const saleCreateSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  cropType: cropTypeSchema,
  quantityKg: z.number().positive().max(1_000_000),
  pricePerKg: z.number().positive().max(1_000_000),
  buyerType: buyerTypeSchema,
  date: isoDate,
  season: z.string().min(2).max(60),
  isSample: z.boolean().optional().default(false),
});

export const expenseCreateSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  cropType: cropTypeSchema,
  category: expenseCategorySchema,
  amount: z.number().positive().max(100_000_000),
  date: isoDate,
  season: z.string().min(2).max(60),
  isSample: z.boolean().optional().default(false),
});

export const advisorChatSchema = z.object({
  farmId: z.string().min(1),
  question: z.string().min(2).max(2000),
  language: languageSchema.optional().default("en"),
});

export const subscriptionUpdateSchema = z.object({
  tier: subscriptionTierSchema,
  /** Demo checkout — real payment gateway would replace this */
  demoCheckout: z.boolean().optional().default(true),
});

export const syncPushSchema = z.object({
  farmId: z.string().min(1),
  operations: z
    .array(
      z.object({
        type: z.enum(["crop", "harvest", "sale", "expense"]),
        action: z.enum(["create", "update", "delete"]),
        clientId: z.string().min(1).max(64),
        updatedAt: z.string().datetime().optional(),
        data: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .max(200),
});

export const syncPullSchema = z.object({
  farmId: z.string().min(1),
  since: z.string().datetime().optional(),
});
