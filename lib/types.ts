export type Language = "en" | "rw";

export type CropType = "maize" | "beans" | "coffee" | "cassava" | "rice";

export type BuyerType = "middleman" | "direct" | "cooperative";

export type ExpenseCategory =
  | "seeds"
  | "fertilizer"
  | "labor"
  | "equipment"
  | "transport";

export type SubscriptionTier = "basic" | "farmer_pro" | "enterprise";

export type SyncStatus = "synced" | "pending";

export interface FarmProfile {
  id: string;
  fullName: string;
  phone: string;
  district: string;
  nationalId?: string;
  farmSizeHa: number;
  primaryCrops: CropType[];
  createdAt: string;
}

export interface Crop {
  id: string;
  type: CropType;
  plotSizeHa: number;
  plantingDate: string;
  season: string;
  isSample?: boolean;
  syncStatus?: SyncStatus;
}

export interface Harvest {
  id: string;
  cropId: string;
  cropType: CropType;
  quantityKg: number;
  date: string;
  season: string;
  plotSizeHa: number;
  isSample?: boolean;
  syncStatus?: SyncStatus;
}

export interface Sale {
  id: string;
  cropType: CropType;
  quantityKg: number;
  pricePerKg: number;
  buyerType: BuyerType;
  date: string;
  season: string;
  isSample?: boolean;
  syncStatus?: SyncStatus;
}

export interface Expense {
  id: string;
  cropType: CropType;
  category: ExpenseCategory;
  amount: number;
  date: string;
  season: string;
  isSample?: boolean;
  syncStatus?: SyncStatus;
}

export interface CreditScoreBreakdown {
  profileCompleteness: number;
  recordConsistency: number;
  revenueTrend: number;
  expenseRatio: number;
  diversification: number;
  total: number;
}

export interface CreditExplanation {
  explanation_en: string;
  explanation_rw: string;
  action_en: string;
  action_rw: string;
}

export interface InsurancePackage {
  id: string;
  coverageType: string;
  premiumRwf: number;
  payoutCeilingRwf: number;
  reason_en?: string;
  reason_rw?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface PendingOperation {
  id: string;
  type: "crop" | "harvest" | "sale" | "expense";
  action: "create";
  data: Crop | Harvest | Sale | Expense;
  createdAt: string;
}

export interface FarmState {
  profile: FarmProfile | null;
  crops: Crop[];
  harvests: Harvest[];
  sales: Sale[];
  expenses: Expense[];
  subscriptionTier: SubscriptionTier;
  advisorQuestionsThisMonth: number;
  advisorMonthKey: string;
  chatMessages: ChatMessage[];
  creditExplanation: CreditExplanation | null;
  lastUpdated: string;
  pendingOperations: PendingOperation[];
  onboardingComplete: boolean;
}
