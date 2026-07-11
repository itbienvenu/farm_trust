/**
 * Shared string-union types for DB columns (SQLite has no Prisma enums).
 */
export type Role = "FARMER" | "COOPERATIVE" | "BANK" | "ENTERPRISE" | "ADMIN";
export type SubscriptionTier = "BASIC" | "FARMER_PRO" | "ENTERPRISE";
export type DbCropType = "maize" | "beans" | "coffee" | "cassava" | "rice";
export type DbBuyerType = "middleman" | "direct" | "cooperative";
export type DbExpenseCategory =
  | "seeds"
  | "fertilizer"
  | "labor"
  | "equipment"
  | "transport";
export type LanguagePref = "en" | "rw";
