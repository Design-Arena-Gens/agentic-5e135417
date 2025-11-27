import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { AccountType, Rank } from "@/generated/prisma/enums";

const createSchema = z.object({
  desiredRank: z.nativeEnum(Rank).optional(),
  minLevel: z.number().int().min(1).max(200).optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
  region: z.string().min(2).optional(),
  accountType: z.nativeEnum(AccountType).optional(),
  requirements: z.string().min(10),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rank = searchParams.get("rank") as Rank | null;
  const region = searchParams.get("region");
  const accountType = searchParams.get("accountType") as AccountType | null;

  const where: Prisma.BuyerRequestWhereInput = {};
  if (rank && Object.values(Rank).includes(rank)) {
    where.desiredRank = rank as Rank;
  }
  if (region) {
    where.region = { contains: region };
  }
  if (accountType && Object.values(AccountType).includes(accountType)) {
    where.accountType = accountType as AccountType;
  }

  const requests = await prisma.buyerRequest.findMany({
    where,
    include: {
      buyer: { select: { name: true, email: true } },
      responses: true,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { minPrice, maxPrice, ...rest } = parsed.data;
    if (minPrice && maxPrice && minPrice > maxPrice) {
      return NextResponse.json(
        { error: "Minimum price cannot be greater than maximum price" },
        { status: 400 },
      );
    }

    const requestRecord = await prisma.buyerRequest.create({
      data: {
        buyerId: user.id,
        minPrice: minPrice ?? null,
        maxPrice: maxPrice ?? null,
        ...rest,
      },
    });

    return NextResponse.json({ request: requestRecord }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to create request" },
      { status: 500 },
    );
  }
}
