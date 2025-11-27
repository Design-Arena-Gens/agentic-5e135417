import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { AccountType, ListingStatus, Rank } from "@/generated/prisma/enums";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Suspense } from "react";

const ranks = Object.values(Rank);
const accountTypes = Object.values(AccountType);

type ListingsPageProps = {
  searchParams: {
    rank?: Rank;
    minLevel?: string;
    maxLevel?: string;
    minPrice?: string;
    maxPrice?: string;
    region?: string;
    accountType?: AccountType;
    search?: string;
    sort?: string;
  };
};

function getOrderBy(sort?: string) {
  switch (sort) {
    case "oldest":
      return { createdAt: "asc" } as const;
    case "priceAsc":
      return { price: "asc" } as const;
    case "priceDesc":
      return { price: "desc" } as const;
    default:
      return { createdAt: "desc" } as const;
  }
}

async function ListingsResults({ searchParams }: ListingsPageProps) {
  const where: Prisma.ListingWhereInput = { status: ListingStatus.ACTIVE };
  if (searchParams.rank && ranks.includes(searchParams.rank)) {
    where.rank = searchParams.rank as Rank;
  }

  const levelFilter: Prisma.IntFilter<"Listing"> = {};
  if (searchParams.minLevel) {
    levelFilter.gte = Number(searchParams.minLevel);
  }
  if (searchParams.maxLevel) {
    levelFilter.lte = Number(searchParams.maxLevel);
  }
  if (levelFilter.gte !== undefined || levelFilter.lte !== undefined) {
    where.level = levelFilter;
  }

  const priceFilter: Prisma.DecimalFilter<"Listing"> = {};
  if (searchParams.minPrice) {
    priceFilter.gte = new Prisma.Decimal(Number(searchParams.minPrice));
  }
  if (searchParams.maxPrice) {
    priceFilter.lte = new Prisma.Decimal(Number(searchParams.maxPrice));
  }
  if (priceFilter.gte !== undefined || priceFilter.lte !== undefined) {
    where.price = priceFilter;
  }

  if (searchParams.region) {
    where.region = { contains: searchParams.region };
  }

  if (searchParams.accountType && accountTypes.includes(searchParams.accountType)) {
    where.accountType = searchParams.accountType as AccountType;
  }

  if (searchParams.search) {
    where.OR = [
      { title: { contains: searchParams.search } },
      { description: { contains: searchParams.search } },
      { freeFireId: { contains: searchParams.search } },
    ];
  }

  const listings = await prisma.listing.findMany({
    where,
    orderBy: getOrderBy(searchParams.sort),
    include: { screenshots: true, seller: { select: { name: true, status: true } } },
    take: 60,
  });

  return (
    <>
      <p className="text-xs uppercase tracking-wide text-slate-500">
        {listings.length} result{listings.length === 1 ? "" : "s"}
      </p>
      <div className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {listings.map((listing) => (
          <Link
            key={listing.id}
            href={`/listings/${listing.id}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-indigo-400/60 hover:bg-slate-900"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="rounded border border-slate-700 px-2 py-1 font-semibold text-indigo-200">
                  {listing.rank}
                </span>
                <span>Level {listing.level}</span>
              </div>
              <h3 className="text-lg font-semibold text-white">{listing.title}</h3>
              <p className="line-clamp-3 text-sm text-slate-300">
                {listing.description}
              </p>
              <div className="flex flex-wrap gap-2 text-2xs uppercase tracking-wide text-slate-500">
                <span className="rounded border border-slate-700 px-2 py-1">
                  {listing.accountType}
                </span>
                <span className="rounded border border-slate-700 px-2 py-1">
                  {listing.region}
                </span>
                {listing.skins && (
                  <span className="rounded border border-slate-700 px-2 py-1">
                    {Array.isArray(listing.skins)
                      ? `${listing.skins.length} skins`
                      : "Skins included"}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4">
              <span className="text-lg font-semibold text-indigo-300">
                ₹{Number(listing.price).toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-slate-500">
                {formatDistanceToNow(listing.createdAt)} ago
              </span>
            </div>
          </Link>
        ))}
        {listings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center text-slate-400">
            No listings match your filters. Try adjusting the filters or post a buyer request.
          </div>
        )}
      </div>
    </>
  );
}

export default function ListingsPage(props: ListingsPageProps) {
  const { searchParams } = props;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-10 lg:grid-cols-[260px,1fr]">
        <aside className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-200">
            Filters
          </h2>
          <form className="space-y-5" action="/listings" method="get">
            <div className="space-y-2 text-sm">
              <label className="text-xs uppercase text-slate-400">Search</label>
              <input
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                name="search"
                defaultValue={searchParams.search ?? ""}
                placeholder="ID, title, description"
              />
            </div>

            <div className="space-y-2 text-sm">
              <label className="text-xs uppercase text-slate-400">Rank</label>
              <select
                name="rank"
                defaultValue={searchParams.rank ?? ""}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Any</option>
                {ranks.map((rank) => (
                  <option key={rank} value={rank}>
                    {rank}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-2">
                <label className="text-xs uppercase text-slate-400">
                  Min level
                </label>
                <input
                  type="number"
                  min={1}
                  name="minLevel"
                  defaultValue={searchParams.minLevel ?? ""}
                  className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase text-slate-400">
                  Max level
                </label>
                <input
                  type="number"
                  min={1}
                  name="maxLevel"
                  defaultValue={searchParams.maxLevel ?? ""}
                  className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-2">
                <label className="text-xs uppercase text-slate-400">
                  Min price
                </label>
                <input
                  type="number"
                  min={0}
                  name="minPrice"
                  defaultValue={searchParams.minPrice ?? ""}
                  className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase text-slate-400">
                  Max price
                </label>
                <input
                  type="number"
                  min={0}
                  name="maxPrice"
                  defaultValue={searchParams.maxPrice ?? ""}
                  className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <label className="text-xs uppercase text-slate-400">Region</label>
              <input
                name="region"
                defaultValue={searchParams.region ?? ""}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
                placeholder="e.g. India, MENA"
              />
            </div>

            <div className="space-y-2 text-sm">
              <label className="text-xs uppercase text-slate-400">
                Account type
              </label>
              <select
                name="accountType"
                defaultValue={searchParams.accountType ?? ""}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Any</option>
                {accountTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 text-sm">
              <label className="text-xs uppercase text-slate-400">
                Sort by
              </label>
              <select
                name="sort"
                defaultValue={searchParams.sort ?? ""}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
            >
              Apply filters
            </button>
          </form>
          <form action="/listings" method="get">
            <button
              type="submit"
              className="w-full rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-indigo-500 hover:text-white"
            >
              Clear filters
            </button>
          </form>
        </aside>

        <section>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <Suspense fallback={<div className="animate-pulse text-slate-500">Loading listings...</div>}>
              <ListingsResults searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </div>
    </div>
  );
}
