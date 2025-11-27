import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { AccountType, Rank } from "@/generated/prisma/enums";
import { auth } from "@/lib/auth";
import { formatDistanceToNow } from "date-fns";
import { RespondToRequestForm } from "@/components/respond-to-request-form";
import Link from "next/link";

type BuyerRequestsPageProps = {
  searchParams: {
    rank?: Rank;
    region?: string;
    accountType?: AccountType;
  };
};

const ranks = Object.values(Rank);
const accountTypes = Object.values(AccountType);

export default async function BuyerRequestsPage({
  searchParams,
}: BuyerRequestsPageProps) {
  const session = await auth();
  const where: Prisma.BuyerRequestWhereInput = {};

  if (searchParams.rank && ranks.includes(searchParams.rank)) {
    where.desiredRank = searchParams.rank as Rank;
  }
  if (searchParams.region) {
    where.region = { contains: searchParams.region };
  }
  if (searchParams.accountType && accountTypes.includes(searchParams.accountType)) {
    where.accountType = searchParams.accountType as AccountType;
  }

  const requests = await prisma.buyerRequest.findMany({
    where,
    include: {
      buyer: { select: { name: true, email: true } },
      responses: {
        include: {
          seller: { select: { name: true } },
          listing: { select: { title: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const sellerListings =
    session?.user && (session.user.role === "SELLER" || session.user.role === "ADMIN")
      ? (
          await prisma.listing.findMany({
            where: { sellerId: session.user.id },
            select: { id: true, title: true },
          })
        ).map((listing) => ({
          id: listing.id,
          title: listing.title ?? "Untitled listing",
        }))
      : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">
            Buyer request board
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Respond with tailored offers. Escrow ensures payouts only after buyer confirmation.
          </p>
        </div>
        <Link
          href="/buyer-requests/new"
          className="inline-flex rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
        >
          Post a new request
        </Link>
      </div>

      <form className="mb-10 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-200 md:grid-cols-4" method="get">
        <div>
          <label className="text-xs uppercase text-slate-400">Rank</label>
          <select
            name="rank"
            defaultValue={searchParams.rank ?? ""}
            className="mt-2 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Any</option>
            {ranks.map((rank) => (
              <option key={rank} value={rank}>
                {rank}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Region</label>
          <input
            name="region"
            defaultValue={searchParams.region ?? ""}
            className="mt-2 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
            placeholder="India"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Account type</label>
          <select
            name="accountType"
            defaultValue={searchParams.accountType ?? ""}
            className="mt-2 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Any</option>
            {accountTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="w-full rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            Apply filters
          </button>
          <Link
            href="/buyer-requests"
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-indigo-500 hover:text-white"
          >
            Clear
          </Link>
        </div>
      </form>

      <div className="space-y-6">
        {requests.map((request) => (
          <div
            key={request.id}
            className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8"
          >
            <div className="flex flex-col gap-4 md:flex-row md:justify-between">
              <div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{request.buyer?.name ?? "Anonymous buyer"}</span>
                  <span>•</span>
                  <span>{formatDistanceToNow(request.createdAt)} ago</span>
                </div>
                <p className="mt-3 text-sm text-slate-100">
                  {request.requirements}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-[11px] uppercase text-slate-400">
                  {request.desiredRank && (
                    <span className="rounded border border-indigo-500/30 px-2 py-1">
                      Rank: {request.desiredRank}
                    </span>
                  )}
                  {request.accountType && (
                    <span className="rounded border border-indigo-500/30 px-2 py-1">
                      Account: {request.accountType}
                    </span>
                  )}
                  {request.minLevel && (
                    <span className="rounded border border-indigo-500/30 px-2 py-1">
                      Min level: {request.minLevel}
                    </span>
                  )}
                  {(request.minPrice || request.maxPrice) && (
                    <span className="rounded border border-indigo-500/30 px-2 py-1">
                      Budget: ₹
                      {request.minPrice ? Number(request.minPrice).toLocaleString("en-IN") : "0"}{" "}
                      - ₹
                      {request.maxPrice ? Number(request.maxPrice).toLocaleString("en-IN") : "∞"}
                    </span>
                  )}
                </div>
              </div>
              {session?.user && (session.user.role === "SELLER" || session.user.role === "ADMIN") && (
                <div className="w-full max-w-sm">
                  <RespondToRequestForm
                    requestId={request.id}
                    listings={sellerListings}
                  />
                </div>
              )}
            </div>
            {request.responses.length > 0 && (
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/40 p-5 text-xs text-slate-300">
                <h3 className="text-xs uppercase tracking-wide text-slate-500">
                  Seller responses
                </h3>
                <ul className="mt-3 space-y-3">
                  {request.responses.map((response) => (
                    <li key={response.id}>
                      <span className="font-semibold text-indigo-300">
                        {response.seller?.name ?? "Seller"}
                      </span>{" "}
                      <span className="text-slate-500">
                        {formatDistanceToNow(response.createdAt)} ago
                      </span>
                      <p className="mt-1 text-slate-200">{response.message}</p>
                      {response.listing && (
                        <Link
                          href={`/listings/${response.listingId}`}
                          className="mt-1 inline-flex text-[11px] font-semibold text-indigo-300 hover:text-indigo-200"
                        >
                          View suggested listing →
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
        {requests.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
            No buyer requests yet. Post your requirements to alert verified sellers.
          </div>
        )}
      </div>
    </div>
  );
}
