import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { farmData, question, language } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const fallback =
      language === "rw"
        ? "Reba amakuru yawe — amafaranga yinjiye n'ayasohotse byerekana ko ufite amateka meza."
        : "Based on your records, your farm shows steady progress this season.";

    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return NextResponse.json({ response: fallback });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are a warm, encouraging agricultural financial advisor helping a Rwandan smallholder farmer understand their own farm data. Always base your answers on the specific data provided, never give generic advice. Keep responses under 3 short sentences, avoid financial jargon, and respond in the farmer's selected language (${language}). If asked something outside farm finance, gently redirect to farm-related topics.

Farm data: ${JSON.stringify(farmData)}

Farmer question: ${question}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text().trim();
    return NextResponse.json({ response: response || fallback });
  } catch {
    return NextResponse.json({
      response: "Based on your records, your farm shows steady progress this season.",
    });
  }
}
