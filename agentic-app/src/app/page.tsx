import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDistanceToNow } from "date-fns";
import { Rank } from "@/generated/prisma/enums";

const rankPalette: Record<Rank, string> = {
  BRONZE: "bg-amber-500/10 text-amber-300 border border-amber-500/20",
  SILVER: "bg-slate-500/10 text-slate-200 border border-slate-500/20",
  GOLD: "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20",
  PLATINUM: "bg-cyan-500/10 text-cyan-200 border border-cyan-500/20",
  DIAMOND: "bg-indigo-500/10 text-indigo-200 border border-indigo-500/20",
  CROWN: "bg-purple-500/10 text-purple-200 border border-purple-500/20",
  HEROIC: "bg-rose-500/10 text-rose-200 border border-rose-500/20",
};

export default async function Home() {
  const [featuredListings, recentRequests] = await Promise.all([
    prisma.listing.findMany({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { screenshots: true },
    }),
    prisma.buyerRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
      include: { buyer: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="bg-slate-950">
      <section className="relative isolate overflow-hidden border-b border-indigo-500/10 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(129,140,248,0.35),transparent_60%)]" />
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 pb-24 pt-16 md:flex-row md:items-center">
          <div className="flex-1 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-100">
              Escrow Protected
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Buy & sell Free Fire IDs with{" "}
              <span className="text-indigo-400">zero scam tolerance.</span>
            </h1>
            <p className="max-w-xl text-lg text-slate-300">
              OTP-verified accounts, Google login, secure UPI/Razorpay checkout, and an escrow vault that
              releases payouts only after buyers confirm delivery.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/listings"
                className="rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
              >
                Explore verified IDs
              </Link>
              <Link
                href="/signup"
                className="rounded-full border border-indigo-400 px-6 py-3 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/20"
              >
                Start selling safely
              </Link>
            </div>
            <dl className="grid grid-cols-2 gap-6 text-sm text-slate-300 sm:grid-cols-4">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">
                  Dispute resolution
                </dt>
                <dd className="text-lg font-semibold text-white">24h concierge</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">
                  Payment options
                </dt>
                <dd className="text-lg font-semibold text-white">
                  UPI · Paytm · PhonePe · Razorpay
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">
                  Verified sellers
                </dt>
                <dd className="text-lg font-semibold text-white">OTP + Escrow</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">
                  Fraud prevention
                </dt>
                <dd className="text-lg font-semibold text-white">Auto bans</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-1 flex-col gap-4 rounded-2xl border border-white/5 bg-slate-900/60 p-6 shadow-2xl shadow-indigo-500/10 backdrop-blur">
            <h2 className="text-lg font-semibold text-white">
              Escrow activity snapshot
            </h2>
            <ul className="space-y-4 text-sm text-slate-300">
              <li className="flex items-center justify-between rounded-lg border border-white/5 bg-slate-900/70 px-4 py-3">
                <span>₹2.3L locked in escrow</span>
                <span className="text-xs text-emerald-400">protected now</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/5 bg-slate-900/70 px-4 py-3">
                <span>92% releases in &lt; 12h</span>
                <span className="text-xs text-indigo-300">buyer confirmed</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/5 bg-slate-900/70 px-4 py-3">
                <span>0 scam tolerance</span>
                <span className="text-xs text-rose-400">auto suspension</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Featured IDs</h2>
          <Link
            href="/listings"
            className="text-sm font-semibold text-indigo-300 transition hover:text-indigo-200"
          >
            View all
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredListings.map((listing) => (
            <Link
              key={listing.id}
              href={`/listings/${listing.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition duration-200 hover:border-indigo-400/60 hover:bg-slate-900"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${rankPalette[listing.rank]}`}
                  >
                    {listing.rank}
                  </span>
                  <span className="text-sm text-slate-400">
                    Level {listing.level}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-white">
                  {listing.title}
                </h3>
                <p className="line-clamp-2 text-sm text-slate-300">
                  {listing.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4 text-sm">
                <span className="text-lg font-semibold text-indigo-300">
                  ₹{Number(listing.price).toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-slate-500">
                  {formatDistanceToNow(listing.createdAt)} ago
                </span>
              </div>
            </Link>
          ))}
          {featuredListings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center text-slate-400">
              No listings yet. Be the first seller to onboard!
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 md:p-12">
          <div className="flex flex-col gap-10 md:flex-row md:items-center">
            <div className="flex-1 space-y-4">
              <h2 className="text-2xl font-semibold text-white">
                Buyers posting custom requests right now
              </h2>
              <p className="text-sm text-slate-400">
                Capture high-intent buyers looking for specific stats, legacy skins, and elite pass history.
              </p>
            </div>
            <Link
              href="/buyer-requests/new"
              className="rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
            >
              Post your requirement
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {recentRequests.map((request) => (
              <div
                key={request.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{request.buyer?.name ?? "Anonymous"}</span>
                  <span>{formatDistanceToNow(request.createdAt)} ago</span>
                </div>
                <p className="text-sm text-slate-200">{request.requirements}</p>
                <div className="flex flex-wrap gap-2 text-2xs uppercase text-slate-400">
                  {request.desiredRank && (
                    <span className="rounded border border-indigo-500/30 px-2 py-1">
                      Rank: {request.desiredRank}
                    </span>
                  )}
                  {request.region && (
                    <span className="rounded border border-indigo-500/30 px-2 py-1">
                      Region: {request.region}
                    </span>
                  )}
                  {request.accountType && (
                    <span className="rounded border border-indigo-500/30 px-2 py-1">
                      Account: {request.accountType}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {recentRequests.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center text-slate-400">
                No buyer requests yet. Post your requirement to get seller offers.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
