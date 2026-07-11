import { User } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { prisma } from "@/lib/db";
import type { SubscriptionTier } from "@/lib/db-types";

export const PLAN_LIMITS = {
  BASIC: {
    advisorQuestionsPerMonth: 3,
    pdfReports: false,
    unlimitedAdvisor: false,
    enterprisePortfolio: false,
    maxFarms: 1,
  },
  FARMER_PRO: {
    advisorQuestionsPerMonth: Infinity,
    pdfReports: true,
    unlimitedAdvisor: true,
    enterprisePortfolio: false,
    maxFarms: 5,
  },
  ENTERPRISE: {
    advisorQuestionsPerMonth: Infinity,
    pdfReports: true,
    unlimitedAdvisor: true,
    enterprisePortfolio: true,
    maxFarms: 1000,
  },
} as const;

export function getPlanLimits(tier: SubscriptionTier | string) {
  return PLAN_LIMITS[(tier as SubscriptionTier) || "BASIC"] ?? PLAN_LIMITS.BASIC;
}

function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}`;
}

export async function assertCanAskAdvisor(user: User): Promise<User> {
  const limits = getPlanLimits(user.subscriptionTier);
  if (limits.unlimitedAdvisor) return user;

  const monthKey = currentMonthKey();
  let count = user.advisorQuestionsThisMonth;
  let key = user.advisorMonthKey;

  if (key !== monthKey) {
    count = 0;
    key = monthKey;
    await prisma.user.update({
      where: { id: user.id },
      data: { advisorQuestionsThisMonth: 0, advisorMonthKey: monthKey },
    });
  }

  if (count >= limits.advisorQuestionsPerMonth) {
    throw new ApiError(
      "Advisor question limit reached for Basic plan. Upgrade to Farmer Pro.",
      402,
      { code: "PLAN_LIMIT", feature: "advisor", upgradeTo: "farmer_pro" }
    );
  }

  return { ...user, advisorQuestionsThisMonth: count, advisorMonthKey: key };
}

export async function incrementAdvisorUsage(userId: string, monthKey: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.advisorMonthKey !== monthKey) {
    return prisma.user.update({
      where: { id: userId },
      data: { advisorQuestionsThisMonth: 1, advisorMonthKey: monthKey },
    });
  }
  return prisma.user.update({
    where: { id: userId },
    data: { advisorQuestionsThisMonth: { increment: 1 } },
  });
}

export function assertCanDownloadPdf(user: User) {
  if (!getPlanLimits(user.subscriptionTier).pdfReports) {
    throw new ApiError(
      "PDF reports require Farmer Pro or Enterprise.",
      402,
      { code: "PLAN_LIMIT", feature: "pdf", upgradeTo: "farmer_pro" }
    );
  }
}

export function assertEnterpriseAccess(user: User) {
  if (!getPlanLimits(user.subscriptionTier).enterprisePortfolio) {
    if (user.role !== "ENTERPRISE" && user.role !== "BANK" && user.role !== "ADMIN") {
      throw new ApiError(
        "Enterprise portfolio requires Enterprise plan or institution role.",
        402,
        { code: "PLAN_LIMIT", feature: "enterprise", upgradeTo: "enterprise" }
      );
    }
  }
}

export { currentMonthKey };
