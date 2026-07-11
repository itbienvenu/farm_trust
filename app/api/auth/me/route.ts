import { NextRequest } from "next/server";
import { requireAuth, toPublicUser } from "@/lib/auth";
import { handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { languageSchema } from "@/lib/validations";

const updateMeSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().min(8).max(20).optional().nullable(),
  language: languageSchema.optional(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    return jsonOk({ user: toPublicUser(user) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const body = parseBody(updateMeSchema, await readJson(req));
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: body.fullName,
        phone: body.phone === undefined ? undefined : body.phone,
        language: body.language,
      },
    });
    return jsonOk({ user: toPublicUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}
