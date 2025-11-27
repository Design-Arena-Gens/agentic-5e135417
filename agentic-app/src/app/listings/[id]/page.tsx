import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BuyNowForm } from "@/components/buy-now-form";
import { auth } from "@/lib/auth";
import { formatDistanceToNow } from "date-fns";

type ListingDetailsProps = {
  params: { id: string };
};

export default async function ListingDetails({ params }: ListingDetailsProps) {
  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          phoneVerified: true,
        },
      },
      screenshots: true,
    },
  });

  if (!listing) {
    notFound();
  }

  const skins =
    Array.isArray(listing.skins) && listing.skins.every((item) => typeof item === "string")
      ? (listing.skins as string[])
      : [];
  const badges =
    Array.isArray(listing.badges) && listing.badges.every((item) => typeof item === "string")
      ? (listing.badges as string[])
      : [];
  const elitePassHistory =
    Array.isArray(listing.elitePassHistory) &&
    listing.elitePassHistory.every((item) => typeof item === "string")
      ? (listing.elitePassHistory as string[])
      : [];

  const session = await auth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="grid gap-10 lg:grid-cols-[2fr,1fr]">
        <article className="space-y-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-indigo-500/40 px-3 py-1 text-xs font-semibold text-indigo-200">
              {listing.rank} • Level {listing.level}
            </span>
            <span className="text-xs text-slate-500">
              Listed {formatDistanceToNow(listing.createdAt)} ago
            </span>
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-white">{listing.title}</h1>
            <p className="mt-2 text-sm text-slate-400">
              Free Fire ID: <span className="font-mono text-indigo-300">{listing.freeFireId}</span>
            </p>
          </div>
          <p className="text-sm leading-6 text-slate-200">{listing.description}</p>

          <div className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-950/40 p-6 md:grid-cols-2">
            <div>
              <h2 className="text-xs uppercase tracking-wide text-slate-500">
                Account Snapshot
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>Region: {listing.region}</li>
                <li>Account type: {listing.accountType}</li>
                <li>
                  Elite Pass history: {elitePassHistory.length ? elitePassHistory.join(", ") : "Included"}
                </li>
                <li>
                  Badges: {badges.length ? badges.join(", ") : "Multiple exclusive badges"}
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs uppercase tracking-wide text-slate-500">
                Skins & Collection
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                {skins.length > 0 ? (
                  skins.map((skin, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-indigo-400" />
                      {skin}
                    </li>
                  ))
                ) : (
                  <li>Legendary skins and Evo guns included.</li>
                )}
              </ul>
            </div>
          </div>

          {listing.screenshots.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs uppercase tracking-wide text-slate-500">
                Seller uploaded proofs
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {listing.screenshots.map((shot) => (
                  <div
                    key={shot.id}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.url}
                      alt="Account screenshot"
                      className="w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        <aside className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="rounded-2xl border border-indigo-500/30 bg-slate-950/60 p-5 text-center">
            <p className="text-sm uppercase tracking-wide text-slate-400">
              Escrow price
            </p>
            <p className="mt-2 text-3xl font-semibold text-indigo-300">
              ₹{Number(listing.price).toLocaleString("en-IN")}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Funds held until buyer confirms delivery. Instant refund if seller fails.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-sm text-slate-300">
            <h2 className="text-xs uppercase tracking-wide text-slate-500">
              Seller reputation
            </h2>
            <ul className="mt-3 space-y-2">
              <li>
                Name: {listing.seller?.name ?? "Trusted Seller"}
              </li>
              <li>Status: {listing.seller?.status}</li>
              <li>
                Phone verified:{" "}
                <span
                  className={
                    listing.seller?.phoneVerified
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }
                >
                  {listing.seller?.phoneVerified ? "Yes" : "Pending"}
                </span>
              </li>
            </ul>
            <Link
              href={`/seller/${listing.seller?.id}`}
              className="mt-4 inline-flex items-center text-xs font-semibold text-indigo-300 hover:text-indigo-200"
            >
              View seller profile →
            </Link>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
            <h2 className="text-sm font-semibold text-slate-200">
              Secure checkout
            </h2>
            {session?.user ? (
              <BuyNowForm listingId={listing.id} defaultAmount={Number(listing.price)} />
            ) : (
              <div className="space-y-3 text-sm text-slate-300">
                <p>Log in to initiate escrow checkout.</p>
                <Link
                  href={`/login?redirect=/listings/${listing.id}`}
                  className="block rounded-full bg-indigo-500 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-indigo-600"
                >
                  Log in to buy safely
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-xs text-slate-400">
            <h2 className="text-xs uppercase tracking-wide text-slate-500">
              Escrow flow
            </h2>
            <ol className="mt-3 space-y-3">
              <li>
                1. Buyer pays via UPI/Paytm/PhonePe/Razorpay into Agentic Vault.
              </li>
              <li>2. Seller delivers account details through secured panel.</li>
              <li>3. Funds release only after buyer confirms delivery.</li>
              <li>4. Disputes resolved by moderation within 24 hours.</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
