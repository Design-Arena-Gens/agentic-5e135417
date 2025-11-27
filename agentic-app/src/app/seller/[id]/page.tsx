import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import Link from "next/link";

type SellerPageProps = {
  params: { id: string };
};

export default async function SellerProfile({ params }: SellerPageProps) {
  const seller = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      createdAt: true,
      listings: {
        where: { status: "ACTIVE" },
        select: {
          id: true,
          title: true,
          price: true,
          rank: true,
          level: true,
        },
      },
    },
  });

  if (!seller) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <Link
        href="/listings"
        className="text-xs font-semibold uppercase tracking-wide text-indigo-300"
      >
        ← Back to listings
      </Link>
      <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
        <h1 className="text-3xl font-semibold text-white">
          {seller.name ?? "Verified Seller"}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Joined {format(seller.createdAt, "dd MMM yyyy")} • Status:{" "}
          <span className="text-indigo-200">{seller.status}</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">{seller.email}</p>
        <div className="mt-6">
          <h2 className="text-xl font-semibold text-white">Active listings</h2>
          {seller.listings.length ? (
            <ul className="mt-4 space-y-3 text-sm text-slate-200">
              {seller.listings.map((listing) => (
                <li
                  key={listing.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-indigo-200">
                      {listing.title}
                    </span>
                    <span className="text-sm text-emerald-300">
                      ₹{Number(listing.price).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Rank {listing.rank} • Level {listing.level}
                  </div>
                  <Link
                    href={`/listings/${listing.id}`}
                    className="mt-2 inline-flex text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                  >
                    View listing →
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              No active listings from this seller right now.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
