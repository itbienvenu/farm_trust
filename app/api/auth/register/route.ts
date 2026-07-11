import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, signToken, toPublicUser } from "@/lib/auth";
import { handleApiError, jsonOk, parseBody, readJson, ApiError } from "@/lib/api";
import { registerSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = parseBody(registerSchema, await readJson(req));

    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) throw new ApiError("Email already registered", 409);

    if (body.phone) {
      const phoneTaken = await prisma.user.findUnique({ where: { phone: body.phone } });
      if (phoneTaken) throw new ApiError("Phone already registered", 409);
    }

    // Institution roles should not self-elevate to ADMIN
    const role = body.role === "ADMIN" ? "FARMER" : body.role;

    const user = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        passwordHash: await hashPassword(body.password),
        fullName: body.fullName,
        phone: body.phone,
        role,
        language: body.language,
        organizationName: body.organizationName,
        advisorMonthKey: `${new Date().getFullYear()}-${new Date().getMonth()}`,
        subscriptionTier:
          role === "BANK" || role === "ENTERPRISE" || role === "COOPERATIVE"
            ? "ENTERPRISE"
            : "BASIC",
      },
    });

    const token = await signToken(user);
    return jsonOk({ user: toPublicUser(user), token }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
