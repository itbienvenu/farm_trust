import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { mapTierFromFrontend, requireAuth, toPublicUser } from "@/lib/auth";
import { handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { subscriptionUpdateSchema } from "@/lib/validations";
import { PLAN_LIMITS } from "@/lib/subscription";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    return jsonOk({
      current: toPublicUser(user).subscriptionTier,
      expiresAt: user.subscriptionExpiresAt?.toISOString() ?? null,
      plans: [
        {
          id: "basic",
          name_en: "Basic",
          name_rw: "Ibanze",
          priceRwf: 0,
          limits: PLAN_LIMITS.BASIC,
        },
        {
          id: "farmer_pro",
          name_en: "Farmer Pro",
          name_rw: "Umuhinzi Pro",
          priceRwf: 5000,
          limits: {
            ...PLAN_LIMITS.FARMER_PRO,
            advisorQuestionsPerMonth: null,
          },
          features_en: ["Unlimited AI advisor", "PDF financial reports", "Up to 5 farms"],
          features_rw: ["Umujyanama w'AI utarangira", "Raporo PDF", "Amashamba 5"],
        },
        {
          id: "enterprise",
          name_en: "Enterprise",
          name_rw: "Ikigo",
          priceRwf: null,
          limits: {
            ...PLAN_LIMITS.ENTERPRISE,
            advisorQuestionsPerMonth: null,
          },
          features_en: ["Portfolio analytics", "Institution access", "All Pro features"],
          features_rw: ["Isesengura ry'itsinda", "Kubona amakuru y'ikigo", "Byose bya Pro"],
        },
      ],
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Demo subscription upgrade (no real payment gateway).
 * TODO: Integrate Mobile Money / card checkout before production billing.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const body = parseBody(subscriptionUpdateSchema, await readJson(req));
    const tier = mapTierFromFrontend(body.tier);

    const expiresAt =
      tier === "BASIC"
        ? null
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30-day demo period

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        subscriptionTier: tier,
        subscriptionExpiresAt: expiresAt,
      },
    });

    return jsonOk({
      user: toPublicUser(updated),
      note: body.demoCheckout
        ? "Demo upgrade applied (no payment processed)."
        : "Subscription updated.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
