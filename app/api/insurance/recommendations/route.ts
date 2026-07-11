import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk } from "@/lib/api";
import {
  assertFarmOwnership,
  buildFarmDataJson,
  loadFarmBundle,
  parsePrimaryCrops,
} from "@/lib/farm-service";
import {
  getCoverageLabel,
  getInsurancePackages,
  getMockInsuranceReasons,
} from "@/lib/insurance-mock";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { CropType } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const withAi = req.nextUrl.searchParams.get("ai") !== "0";
    const farm = await loadFarmBundle(farmId);
    const crops = parsePrimaryCrops(farm.primaryCrops);
    const primaryCrop = (crops[0] || "maize") as CropType;
    const packages = getInsurancePackages(primaryCrop, farm.district);

    let reasons = getMockInsuranceReasons(primaryCrop, farm.district);

    if (withAi) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== "your_gemini_api_key_here") {
        try {
          const genAI = new GoogleGenerativeAI(apiKey);
          const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
          const farmData = buildFarmDataJson(farm);
          const prompt = `You are an agricultural insurance advisor for Rwandan smallholder farmers. Given farm data: ${JSON.stringify(farmData)} and these insurance packages: ${JSON.stringify(packages)}, write one plain-language sentence per package explaining why it suits this farmer's crop and district. Avoid jargon. Respond in JSON: { "reasons": [{ "reason_en": "...", "reason_rw": "..." }, ...] }`;
          const result = await model.generateContent(prompt);
          const text = result.response.text();
          const jsonMatch = text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (Array.isArray(parsed.reasons)) reasons = parsed.reasons;
          }
        } catch {
          /* keep mock reasons */
        }
      }
    }

    const enriched = packages.map((pkg, i) => ({
      ...pkg,
      label_en: getCoverageLabel(pkg.coverageType, "en"),
      label_rw: getCoverageLabel(pkg.coverageType, "rw"),
      reason_en: reasons[i]?.reason_en,
      reason_rw: reasons[i]?.reason_rw,
    }));

    return jsonOk({
      primaryCrop,
      district: farm.district,
      packages: enriched,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
