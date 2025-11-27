import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateListingForm } from "@/components/create-listing-form";
import { TransactionsTable } from "@/components/transactions-table";
import { format } from "date-fns";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?redirect=/dashboard");
  }

  const [user, transactionsRaw, buyerRequests] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        listings: {
          orderBy: { createdAt: "desc" },
          include: {
            screenshots: true,
          },
        },
      },
    }),
    prisma.transaction.findMany({
      where: {
        OR: [{ buyerId: session.user.id }, { sellerId: session.user.id }],
      },
      include: {
        listing: { select: { title: true, freeFireId: true } },
        buyer: { select: { name: true, email: true } },
        seller: { select: { name: true, email: true } },
        escrow: true,
        receipt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.buyerRequest.findMany({
      where: { buyerId: session.user.id },
      include: { responses: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const transactions = transactionsRaw.map((transaction) => ({
    ...transaction,
    amount: Number(transaction.amount),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-white">Dashboard</h1>
      <p className="mt-2 text-sm text-slate-400">
        Manage listings, buyer requests, transactions, and escrow releases.
      </p>

      <section className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-xs uppercase tracking-wide text-slate-500">
            Account status
          </h2>
          <p className="mt-3 text-lg font-semibold text-white">
            {user?.status ?? "ACTIVE"}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Email verified:{" "}
            <span className="font-semibold text-indigo-200">
              {user?.emailVerified ? "Yes" : "Pending"}
            </span>
          </p>
          <p className="text-xs text-slate-400">
            Phone verified:{" "}
            <span className="font-semibold text-indigo-200">
              {user?.phoneVerified ? "Yes" : "Pending"}
            </span>
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-xs uppercase tracking-wide text-slate-500">
            Active listings
          </h2>
          <p className="mt-3 text-3xl font-semibold text-indigo-300">
            {user?.listings.filter((listing) => listing.status === "ACTIVE").length ?? 0}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Keep a minimum of 3 screenshots per listing for faster approvals.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-xs uppercase tracking-wide text-slate-500">
            Escrow transactions
          </h2>
          <p className="mt-3 text-3xl font-semibold text-indigo-300">
            {transactions.length}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Release funds only after verifying in-game access.
          </p>
        </div>
      </section>

      {session.user.role === "SELLER" || session.user.role === "ADMIN" ? (
        <section className="mt-10 rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">
                Create a new Free Fire ID listing
              </h2>
              <p className="text-sm text-slate-400">
                Upload screenshots, specify skins, and lock in your asking price.
              </p>
            </div>
            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-200">
              Seller panel
            </span>
          </div>
          <div className="mt-6">
            <CreateListingForm />
          </div>
        </section>
      ) : null}

      {user?.listings.length ? (
        <section className="mt-10 space-y-4">
          <h2 className="text-xl font-semibold text-white">Your listings</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {user.listings.map((listing) => (
              <div
                key={listing.id}
                className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{listing.status}</span>
                  <span>{format(listing.createdAt, "dd MMM yyyy")}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  {listing.title}
                </h3>
                <p className="mt-2 text-sm text-slate-300">{listing.description}</p>
                <p className="mt-3 text-sm text-indigo-300">
                  ₹{Number(listing.price).toLocaleString("en-IN")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-[11px] uppercase text-slate-400">
                  <span className="rounded border border-slate-700 px-2 py-1">
                    Rank: {listing.rank}
                  </span>
                  <span className="rounded border border-slate-700 px-2 py-1">
                    Level: {listing.level}
                  </span>
                  <span className="rounded border border-slate-700 px-2 py-1">
                    Region: {listing.region}
                  </span>
                </div>
                <Link
                  href={`/listings/${listing.id}`}
                  className="mt-4 inline-flex text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                >
                  Preview listing →
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10 rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
        <h2 className="text-xl font-semibold text-white">Transactions</h2>
        <p className="text-xs text-slate-400">
          Track escrow status, release payouts, and upload payment receipts.
        </p>
        <div className="mt-6">
          <TransactionsTable transactions={transactions} currentUserId={session.user.id} />
        </div>
      </section>

      {session.user.role === "BUYER" && (
        <section className="mt-10 rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Your buyer requests</h2>
            <Link
              href="/buyer-requests/new"
              className="rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
            >
              Post another request
            </Link>
          </div>
          {buyerRequests.length ? (
            <ul className="mt-6 space-y-4 text-sm text-slate-300">
              {buyerRequests.map((request) => (
                <li
                  key={request.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
                >
                  <div className="text-xs uppercase text-slate-500">
                    {format(request.createdAt, "dd MMM yyyy")}
                  </div>
                  <p className="mt-2 text-slate-100">{request.requirements}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Responses: {request.responses.length}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-slate-400">
              You have no active buyer requests. Create one to attract sellers.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
