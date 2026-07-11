import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApiError, handleApiError, jsonOk, parseBody, readJson } from "@/lib/api";
import { expenseCreateSchema } from "@/lib/validations";
import { assertFarmOwnership, serializeExpense, toDate } from "@/lib/farm-service";

type Ctx = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const expense = await prisma.expense.findUnique({ where: { id: params.id } });
    if (!expense || expense.deletedAt) throw new ApiError("Expense not found", 404);
    await assertFarmOwnership(expense.farmId, user);
    const body = parseBody(expenseCreateSchema.partial(), await readJson(req));

    const updated = await prisma.expense.update({
      where: { id: params.id },
      data: {
        cropType: body.cropType,
        category: body.category,
        amount: body.amount,
        date: body.date ? toDate(body.date) : undefined,
        season: body.season,
        isSample: body.isSample,
      },
    });
    return jsonOk({ expense: serializeExpense(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireAuth(req);
    const expense = await prisma.expense.findUnique({ where: { id: params.id } });
    if (!expense) throw new ApiError("Expense not found", 404);
    await assertFarmOwnership(expense.farmId, user);
    await prisma.expense.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
