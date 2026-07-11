import { NextRequest, NextResponse } from "next/server";
import { generateCreditExplanation } from "@/lib/gemini-server";

export async function POST(req: NextRequest) {
  try {
    const { farmData, score } = await req.json();
    const explanation = await generateCreditExplanation(farmData, score);
    return NextResponse.json(explanation);
  } catch {
    return NextResponse.json({ error: "Failed to generate explanation" }, { status: 500 });
  }
}
