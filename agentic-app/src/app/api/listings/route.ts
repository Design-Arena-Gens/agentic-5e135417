import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { AccountType, ListingStatus, Rank } from "@/generated/prisma/enums";

const createListingSchema = z.object({
  freeFireId: z.string().min(3),
  title: z.string().min(3),
  description: z.string().min(10),
  price: z.number().positive(),
  level: z.number().int().min(1),
  rank: z.nativeEnum(Rank),
  region: z.string().min(2),
  accountType: z.nativeEnum(AccountType),
  skins: z.array(z.string()).default([]),
  badges: z.array(z.string()).default([]),
  elitePassHistory: z.array(z.string()).default([]),
  screenshots: z.array(z.string().url().or(z.string().startsWith("data:"))).max(6),
});

function buildWhereFromSearch(params: URLSearchParams): Prisma.ListingWhereInput {
  const where: Prisma.ListingWhereInput = {
    status: ListingStatus.ACTIVE,
  };

  const rank = params.get("rank");
  if (rank && Object.values(Rank).includes(rank as Rank)) {
    where.rank = rank as Rank;
  }

  const levelFilter: Prisma.IntFilter<"Listing"> = {};
  const priceFilter: Prisma.DecimalFilter<"Listing"> = {};

  const minLevel = Number(params.get("minLevel"));
  if (!Number.isNaN(minLevel)) {
    levelFilter.gte = minLevel;
  }

  const maxLevel = Number(params.get("maxLevel"));
  if (!Number.isNaN(maxLevel)) {
    levelFilter.lte = maxLevel;
  }

  const minPrice = Number(params.get("minPrice"));
  if (!Number.isNaN(minPrice)) {
    priceFilter.gte = new Prisma.Decimal(minPrice);
  }
  const maxPrice = Number(params.get("maxPrice"));
  if (!Number.isNaN(maxPrice)) {
    priceFilter.lte = new Prisma.Decimal(maxPrice);
  }

  if (levelFilter.gte !== undefined || levelFilter.lte !== undefined) {
    where.level = levelFilter;
  }
  if (priceFilter.gte !== undefined || priceFilter.lte !== undefined) {
    where.price = priceFilter;
  }

  const region = params.get("region");
  if (region) {
    where.region = { contains: region };
  }

  const accountType = params.get("accountType");
  if (accountType && Object.values(AccountType).includes(accountType as AccountType)) {
    where.accountType = accountType as AccountType;
  }

  const search = params.get("search");
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
      { freeFireId: { contains: search } },
    ];
  }

  return where;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const where = buildWhereFromSearch(searchParams);

  const sort = searchParams.get("sort");
  let orderBy: Prisma.ListingOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "oldest") {
    orderBy = { createdAt: "asc" };
  } else if (sort === "priceAsc") {
    orderBy = { price: "asc" };
  } else if (sort === "priceDesc") {
    orderBy = { price: "desc" };
  }

  const listings = await prisma.listing.findMany({
    where,
    orderBy,
    include: {
      screenshots: true,
      seller: { select: { name: true, email: true, status: true } },
    },
    take: 60,
  });

  return NextResponse.json({ listings });
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "SELLER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only sellers can create listings." }, { status: 403 });
    }

    const body = await request.json();
    const result = createListingSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Invalid payload", details: result.error.flatten() }, { status: 400 });
    }

    const { screenshots, ...rest } = result.data;

    const listing = await prisma.listing.create({
      data: {
        ...rest,
        sellerId: user.id,
        skins: rest.skins,
        badges: rest.badges,
        elitePassHistory: rest.elitePassHistory,
        screenshots: {
          create: screenshots.map((url) => ({
            url,
          })),
        },
      },
      include: {
        screenshots: true,
      },
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create listing" }, { status: 500 });
  }
}
