import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk } from "@/lib/api";
import {
  assertFarmOwnership,
  loadFarmBundle,
  scoreFarm,
} from "@/lib/farm-service";
import { getLoanOffer } from "@/lib/loan-tiers";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const farm = await loadFarmBundle(farmId);
    const score = scoreFarm(farm);
    const offer = getLoanOffer(score.total);

    const messages = {
      en: {
        "loan.notEligible":
          "Your Agri Credit Score is still building. Keep logging harvests and expenses to unlock loan offers.",
        "loan.eligible": `Based on your score of ${score.total}/850, you may qualify for up to ${offer.amountRwf.toLocaleString()} RWF at ${offer.interestRate}% interest.`,
      },
      rw: {
        "loan.notEligible":
          "Amanota yawe aracyari make. Komeza wandike umusaruro n'amafaranga yasohotse.",
        "loan.eligible": `Hashingiye ku manota ${score.total}/850, ushobora kubona kugeza kuri ${offer.amountRwf.toLocaleString()} FRW ku rate ya ${offer.interestRate}%.`,
      },
    };

    return jsonOk({
      score: score.total,
      offer: {
        eligible: offer.eligible,
        amountRwf: offer.amountRwf,
        interestRate: offer.interestRate,
        messageKey: offer.messageKey,
      },
      messages,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
