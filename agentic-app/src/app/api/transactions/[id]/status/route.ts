import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { z } from "zod";
import { EscrowStatus, TransactionStatus } from "@/generated/prisma/enums";

const schema = z.object({
  status: z.nativeEnum(TransactionStatus),
  note: z.string().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const user = await requireUser();
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: { escrow: true },
    });

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    const isBuyer = transaction.buyerId === user.id;
    const isSeller = transaction.sellerId === user.id;
    const isAdmin = user.role === "ADMIN";

    if (!isBuyer && !isSeller && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Only buyer or admin can release funds; seller can mark disputed.
    if (
      parsed.data.status === TransactionStatus.RELEASED &&
      !isBuyer &&
      !isAdmin
    ) {
      return NextResponse.json(
        { error: "Only buyer or admin can release escrow." },
        { status: 403 },
      );
    }

    if (
      parsed.data.status === TransactionStatus.DISPUTED &&
      !isBuyer &&
      !isSeller &&
      !isAdmin
    ) {
      return NextResponse.json(
        { error: "Unauthorized status change." },
        { status: 403 },
      );
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        status: parsed.data.status,
        escrow: {
          update: {
            status:
              parsed.data.status === TransactionStatus.RELEASED
                ? EscrowStatus.RELEASED_TO_SELLER
                : parsed.data.status === TransactionStatus.CANCELLED
                  ? EscrowStatus.REFUNDED_TO_BUYER
                  : parsed.data.status === TransactionStatus.DISPUTED
                    ? EscrowStatus.DISPUTED
                    : transaction.escrow?.status ?? EscrowStatus.PENDING_RELEASE,
            notes: parsed.data.note ?? transaction.escrow?.notes,
            releasedAt:
              parsed.data.status === TransactionStatus.RELEASED
                ? new Date()
                : transaction.escrow?.releasedAt ?? null,
          },
        },
      },
      include: {
        escrow: true,
      },
    });

    return NextResponse.json({ transaction: updatedTransaction });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update transaction" },
      { status: 500 },
    );
  }
}
