import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getMockInsuranceReasons } from "@/lib/insurance-mock";

export async function POST(req: NextRequest) {
  try {
    const { farmData, packages } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const profile = farmData?.profile;
    const primaryCrop = profile?.primaryCrops?.[0] || "maize";
    const district = profile?.district || "Kayonza";

    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return NextResponse.json({ reasons: getMockInsuranceReasons(primaryCrop, district) });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are an agricultural insurance advisor for Rwandan smallholder farmers. Given farm data: ${JSON.stringify(farmData)} and these insurance packages: ${JSON.stringify(packages)}, write one plain-language sentence per package explaining why it suits this farmer's crop and district. Avoid jargon. Respond in JSON: { "reasons": [{ "reason_en": "...", "reason_rw": "..." }, ...] }`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return NextResponse.json(JSON.parse(jsonMatch[0]));
    }

    return NextResponse.json({ reasons: getMockInsuranceReasons(primaryCrop, district) });
  } catch {
    return NextResponse.json({ reasons: getMockInsuranceReasons("maize", "Kayonza") });
  }
}
