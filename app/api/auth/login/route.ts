import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { signToken, toPublicUser, verifyPassword } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { loginSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = parseBody(loginSchema, await readJson(req));
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });
    if (!user) throw new ApiError("Invalid email or password", 401);

    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) throw new ApiError("Invalid email or password", 401);

    const token = await signToken(user);
    return jsonOk({ user: toPublicUser(user), token });
  } catch (error) {
    return handleApiError(error);
  }
}
