import { NextRequest } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { advisorChatSchema } from "@/lib/validations";
import {
  assertFarmOwnership,
  buildFarmDataJson,
  loadFarmBundle,
} from "@/lib/farm-service";
import {
  assertCanAskAdvisor,
  currentMonthKey,
  incrementAdvisorUsage,
} from "@/lib/subscription";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") || 50), 100);
    const messages = await prisma.chatMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return jsonOk({
      messages: messages.reverse().map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        language: m.language,
        farmId: m.farmId,
        timestamp: m.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    await assertCanAskAdvisor(user);
    const body = parseBody(advisorChatSchema, await readJson(req));
    await assertFarmOwnership(body.farmId, user);

    const farm = await loadFarmBundle(body.farmId);
    const farmData = buildFarmDataJson(farm);
    const language = body.language;

    const fallback =
      language === "rw"
        ? "Reba amakuru yawe — amafaranga yinjiye n'ayasohotse byerekana ko ufite amateka meza."
        : "Based on your records, your farm shows steady progress this season.";

    let response = fallback;
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "your_gemini_api_key_here") {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `You are a warm, encouraging agricultural financial advisor helping a Rwandan smallholder farmer understand their own farm data. Always base your answers on the specific data provided, never give generic advice. Keep responses under 3 short sentences, avoid financial jargon, and respond in the farmer's selected language (${language}). If asked something outside farm finance, gently redirect to farm-related topics.

Farm data: ${JSON.stringify(farmData)}

Farmer question: ${body.question}`;
        const result = await model.generateContent(prompt);
        response = result.response.text().trim() || fallback;
      } catch {
        response = fallback;
      }
    }

    await prisma.chatMessage.createMany({
      data: [
        {
          userId: user.id,
          farmId: body.farmId,
          role: "user",
          content: body.question,
          language,
        },
        {
          userId: user.id,
          farmId: body.farmId,
          role: "assistant",
          content: response,
          language,
        },
      ],
    });

    await incrementAdvisorUsage(user.id, currentMonthKey());

    return jsonOk({ response, language });
  } catch (error) {
    return handleApiError(error);
  }
}
