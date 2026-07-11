import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { NextRequest } from "next/server";
import { User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AuthError } from "@/lib/api";
import type { Role, SubscriptionTier } from "@/lib/db-types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "farm-trust-dev-secret-change-me"
);

const TOKEN_TTL = process.env.JWT_TTL || "7d";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  subscriptionTier: SubscriptionTier;
  language: "en" | "rw";
};

function asRole(value: string): Role {
  return value as Role;
}

function asTier(value: string): SubscriptionTier {
  return value as SubscriptionTier;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signToken(user: Pick<User, "id" | "email" | "role">): Promise<string> {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    role: asRole(user.role),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<{ sub: string; email: string; role: Role }> {
  const { payload } = await jwtVerify(token, JWT_SECRET);
  if (!payload.sub || typeof payload.email !== "string") {
    throw new AuthError("Invalid token");
  }
  return {
    sub: payload.sub,
    email: payload.email,
    role: asRole((payload.role as string) || "FARMER"),
  };
}

function extractBearer(req: NextRequest): string | null {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice(7).trim() || null;
}

export async function requireAuth(req: NextRequest): Promise<User> {
  const token = extractBearer(req);
  if (!token) throw new AuthError("Missing authorization token");

  let payload: { sub: string };
  try {
    payload = await verifyToken(token);
  } catch {
    throw new AuthError("Invalid or expired token");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new AuthError("User not found", 401);
  return user;
}

export async function requireRoles(req: NextRequest, roles: Role[]): Promise<User> {
  const user = await requireAuth(req);
  const role = asRole(user.role);
  if (!roles.includes(role) && role !== "ADMIN") {
    throw new AuthError("Forbidden", 403);
  }
  return user;
}

export function toPublicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    fullName: user.fullName,
    role: asRole(user.role),
    language: user.language as "en" | "rw",
    subscriptionTier: mapTierToFrontend(asTier(user.subscriptionTier)),
    subscriptionExpiresAt: user.subscriptionExpiresAt?.toISOString() ?? null,
    organizationName: user.organizationName,
    advisorQuestionsThisMonth: user.advisorQuestionsThisMonth,
    advisorMonthKey: user.advisorMonthKey,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

/** Map DB enum → frontend snake_case tier */
export function mapTierToFrontend(tier: SubscriptionTier): "basic" | "farmer_pro" | "enterprise" {
  switch (tier) {
    case "FARMER_PRO":
      return "farmer_pro";
    case "ENTERPRISE":
      return "enterprise";
    default:
      return "basic";
  }
}

export function mapTierFromFrontend(
  tier: "basic" | "farmer_pro" | "enterprise"
): SubscriptionTier {
  switch (tier) {
    case "farmer_pro":
      return "FARMER_PRO";
    case "enterprise":
      return "ENTERPRISE";
    default:
      return "BASIC";
  }
}
