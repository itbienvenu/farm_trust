import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { expenseCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeExpense, toDate } from "@/lib/farm-service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId is required", 400);
    await assertFarmOwnership(farmId, user);
    const season = req.nextUrl.searchParams.get("season");

    const expenses = await prisma.expense.findMany({
      where: { farmId, deletedAt: null, ...(season ? { season } : {}) },
      orderBy: { date: "desc" },
    });
    return jsonOk({ expenses: expenses.map(serializeExpense) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const farmId = req.nextUrl.searchParams.get("farmId");
    if (!farmId) throw new ApiError("farmId query param is required", 400);
    await assertFarmOwnership(farmId, user);
    const body = parseBody(expenseCreateSchema, await readJson(req));

    if (body.id) {
      const existing = await prisma.expense.findUnique({
        where: { farmId_clientId: { farmId, clientId: body.id } },
      });
      if (existing) {
        const updated = await prisma.expense.update({
          where: { id: existing.id },
          data: {
            cropType: body.cropType,
            category: body.category,
            amount: body.amount,
            date: toDate(body.date),
            season: body.season,
            isSample: body.isSample,
            deletedAt: null,
          },
        });
        return jsonOk({ expense: serializeExpense(updated) });
      }
    }

    const expense = await prisma.expense.create({
      data: {
        farmId,
        clientId: body.id ?? null,
        cropType: body.cropType,
        category: body.category,
        amount: body.amount,
        date: toDate(body.date),
        season: body.season,
        isSample: body.isSample,
      },
    });
    return jsonOk({ expense: serializeExpense(expense) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
