import { GoogleGenerativeAI } from "@google/generative-ai";
import { getMockCreditExplanation } from "@/lib/gemini-client";

export async function generateCreditExplanation(
  farmData: object,
  score: number
) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return getMockCreditExplanation(score);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are a friendly agricultural finance advisor speaking to a Rwandan smallholder farmer with limited financial literacy. Given this farm data: ${JSON.stringify(farmData)}, and this calculated credit score of ${score}/850, explain in 2 short sentences (max 25 words each) what is helping or hurting the score, and give exactly one specific, achievable action to improve it. Avoid financial jargon. Respond in JSON: { "explanation_en": "...", "explanation_rw": "...", "action_en": "...", "action_rw": "..." }`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return getMockCreditExplanation(score);
  } catch {
    return getMockCreditExplanation(score);
  }
}
