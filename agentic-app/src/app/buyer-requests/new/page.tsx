import { BuyerRequestForm } from "@/components/buyer-request-form";
import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function NewBuyerRequestPage() {
  const session = await auth();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Link
        href="/buyer-requests"
        className="text-xs font-semibold uppercase tracking-wide text-indigo-300"
      >
        ← Back to buyer board
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-white">
        Post a custom Free Fire ID request
      </h1>
      <p className="mt-3 text-sm text-slate-400">
        Create a “Want to Buy” post that verified sellers can respond to. Our escrow system keeps your payment secure until the seller delivers access.
      </p>
      <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
        <BuyerRequestForm isAuthenticated={Boolean(session?.user)} />
      </div>
    </div>
  );
}
