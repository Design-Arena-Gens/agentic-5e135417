import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { z } from "zod";

const schema = z.object({
  message: z.string().min(5),
  listingId: z.string().cuid().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const user = await requireUser();
    if (user.role !== "SELLER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only sellers can respond" }, { status: 403 });
    }

    const buyerRequest = await prisma.buyerRequest.findUnique({
      where: { id },
    });

    if (!buyerRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    if (parsed.data.listingId) {
      const listing = await prisma.listing.findUnique({
        where: { id: parsed.data.listingId },
        select: { sellerId: true },
      });
      if (!listing || listing.sellerId !== user.id) {
        return NextResponse.json(
          { error: "Listing must belong to you." },
          { status: 403 },
        );
      }
    }

    const response = await prisma.buyerRequestResponse.create({
      data: {
        requestId: id,
        sellerId: user.id,
        listingId: parsed.data.listingId,
        message: parsed.data.message,
      },
    });

    return NextResponse.json({ response }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to send response" },
      { status: 500 },
    );
  }
}
