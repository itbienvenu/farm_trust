import {
  FarmProfile,
  Crop,
  Harvest,
  Sale,
  Expense,
  CreditScoreBreakdown,
} from "./types";
import { calculateProfileCompleteness } from "./profile";
import { CURRENT_SEASON } from "./constants";

function getSeasonsWithHarvestAndExpense(
  harvests: Harvest[],
  expenses: Expense[]
): string[] {
  const harvestSeasons = new Set(harvests.map((h) => h.season));
  const expenseSeasons = new Set(expenses.map((e) => e.season));
  return [...harvestSeasons].filter((s) => expenseSeasons.has(s));
}

function getRevenueBySeason(sales: Sale[]): Record<string, number> {
  return sales.reduce(
    (acc, sale) => {
      acc[sale.season] = (acc[sale.season] || 0) + sale.quantityKg * sale.pricePerKg;
      return acc;
    },
    {} as Record<string, number>
  );
}

function getExpensesBySeason(expenses: Expense[]): Record<string, number> {
  return expenses.reduce(
    (acc, exp) => {
      acc[exp.season] = (acc[exp.season] || 0) + exp.amount;
      return acc;
    },
    {} as Record<string, number>
  );
}

export function calculateCreditScore(
  profile: FarmProfile | null,
  crops: Crop[],
  harvests: Harvest[],
  sales: Sale[],
  expenses: Expense[]
): CreditScoreBreakdown {
  const profileCompleteness = profile
    ? Math.round((calculateProfileCompleteness(profile) / 100) * 100)
    : 0;

  const consistentSeasons = getSeasonsWithHarvestAndExpense(harvests, expenses);
  const recordConsistency = Math.min(200, consistentSeasons.length * 67);

  const revenueBySeason = getRevenueBySeason(sales);
  const seasons = Object.keys(revenueBySeason).sort();
  let revenueTrend = 100;
  if (seasons.length >= 2) {
    const first = revenueBySeason[seasons[0]];
    const last = revenueBySeason[seasons[seasons.length - 1]];
    if (last > first * 1.2) revenueTrend = 200;
    else if (last > first) revenueTrend = 150;
    else if (last >= first * 0.9) revenueTrend = 100;
    else revenueTrend = 50;
  }

  const totalRevenue = sales.reduce(
    (sum, s) => sum + s.quantityKg * s.pricePerKg,
    0
  );
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  let expenseRatio = 100;
  if (totalRevenue > 0) {
    const ratio = totalExpenses / totalRevenue;
    if (ratio < 0.4) expenseRatio = 200;
    else if (ratio < 0.55) expenseRatio = 150;
    else if (ratio < 0.7) expenseRatio = 100;
    else expenseRatio = 50;
  }

  const distinctCrops = new Set([
    ...crops.map((c) => c.type),
    ...harvests.map((h) => h.cropType),
  ]);
  const diversification = Math.min(150, distinctCrops.size * 50);

  const total = Math.min(
    850,
    profileCompleteness +
      recordConsistency +
      revenueTrend +
      expenseRatio +
      diversification
  );

  return {
    profileCompleteness,
    recordConsistency,
    revenueTrend,
    expenseRatio,
    diversification,
    total,
  };
}

export function getScoreColor(score: number): "red" | "yellow" | "green" {
  if (score < 500) return "red";
  if (score <= 650) return "yellow";
  return "green";
}

export function getSeasonRevenue(sales: Sale[], season: string = CURRENT_SEASON): number {
  return sales
    .filter((s) => s.season === season)
    .reduce((sum, s) => sum + s.quantityKg * s.pricePerKg, 0);
}

export function getSeasonExpenses(
  expenses: Expense[],
  season: string = CURRENT_SEASON
): number {
  return expenses
    .filter((e) => e.season === season)
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getFarmDataJson(
  profile: FarmProfile | null,
  crops: Crop[],
  harvests: Harvest[],
  sales: Sale[],
  expenses: Expense[]
) {
  return {
    profile,
    crops,
    harvests,
    sales,
    expenses,
    seasonRevenue: getSeasonRevenue(sales),
    seasonExpenses: getSeasonExpenses(expenses),
  };
}
