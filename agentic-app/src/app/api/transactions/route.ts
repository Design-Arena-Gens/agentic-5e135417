import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { z } from "zod";
import {
  PaymentMethod,
  TransactionStatus,
  EscrowStatus,
} from "@/generated/prisma/enums";

const createSchema = z.object({
  listingId: z.string().cuid().optional(),
  buyerRequestId: z.string().cuid().optional(),
  amount: z.number().positive(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  paymentReference: z.string().min(3).optional(),
  receiptUrl: z.string().url().or(z.string().startsWith("data:")).optional(),
  mode: z.enum(["cart", "buy"]).default("buy"),
});

export async function GET() {
  try {
    const user = await requireUser();
    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [{ buyerId: user.id }, { sellerId: user.id }],
      },
      include: {
        listing: {
          select: { id: true, title: true, price: true, status: true },
        },
        buyerRequest: { select: { id: true, requirements: true } },
        escrow: true,
        receipt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to load transactions" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "BUYER" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only buyers can create transactions." },
        { status: 403 },
      );
    }

    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const {
      listingId,
      buyerRequestId,
      amount,
      paymentMethod,
      paymentReference,
      receiptUrl,
      mode,
    } =
      parsed.data;

    if (!listingId && !buyerRequestId) {
      return NextResponse.json(
        { error: "Listing or buyer request must be provided." },
        { status: 400 },
      );
    }

    let sellerId: string | null = null;
    if (listingId) {
      const listing = await prisma.listing.findUnique({
        where: { id: listingId },
        select: { sellerId: true, status: true, price: true },
      });
      if (!listing) {
        return NextResponse.json({ error: "Listing not found" }, { status: 404 });
      }
      sellerId = listing.sellerId;
    } else if (buyerRequestId) {
      const response = await prisma.buyerRequestResponse.findFirst({
        where: { requestId: buyerRequestId },
        select: { sellerId: true },
      });
      if (!response) {
        return NextResponse.json(
          { error: "No seller attached to buyer request yet." },
          { status: 400 },
        );
      }
      sellerId = response.sellerId;
    }

    if (!sellerId) {
      return NextResponse.json(
        { error: "Transaction must have a seller." },
        { status: 400 },
      );
    }

    if (mode === "buy" && !paymentReference) {
      return NextResponse.json(
        { error: "Payment reference required for checkout." },
        { status: 400 },
      );
    }

    const transaction = await prisma.transaction.create({
      data: {
        buyerId: user.id,
        sellerId,
        listingId: listingId ?? null,
        buyerRequestId: buyerRequestId ?? null,
        amount,
        paymentMethod,
        paymentReference: paymentReference ?? null,
        status:
          mode === "cart"
            ? TransactionStatus.PAYMENT_PENDING
            : TransactionStatus.ESCROW_HOLD,
        escrow:
          mode === "buy"
            ? {
                create: {
                  status: EscrowStatus.PENDING_RELEASE,
                },
              }
            : undefined,
        receipt:
          mode === "buy" && receiptUrl
            ? {
                create: {
                  fileUrl: receiptUrl,
                },
              }
            : undefined,
      },
      include: {
        escrow: true,
        receipt: true,
      },
    });

    if (listingId && mode === "buy") {
      await prisma.listing.update({
        where: { id: listingId },
        data: { status: "UNDER_REVIEW" },
      });
    }

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create transaction" },
      { status: 500 },
    );
  }
}
