import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api";
import {
  assertFarmOwnership,
  loadFarmBundle,
} from "@/lib/farm-service";
import { assertCanDownloadPdf } from "@/lib/subscription";
import { generateFinancialReportPdf } from "@/lib/report-service";
import { languageSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    assertCanDownloadPdf(user);

    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);

    const langRaw = req.nextUrl.searchParams.get("lang") || user.language;
    const language = languageSchema.parse(langRaw);

    const farm = await loadFarmBundle(farmId);
    const pdf = await generateFinancialReportPdf(farm, language);

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="farm-trust-report-${farm.fullName.replace(/\s+/g, "-")}.pdf"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
