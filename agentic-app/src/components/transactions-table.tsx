"use client";

import { useTransition } from "react";
import { EscrowStatus, TransactionStatus } from "@/generated/prisma/enums";

type TransactionWithRelations = {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string | null;
  buyerRequestId: string | null;
  amount: number | string;
  paymentMethod: string;
  paymentReference: string | null;
  status: TransactionStatus;
  createdAt: string | Date;
  listing: { title: string | null; freeFireId: string | null } | null;
  buyer: { name: string | null; email: string | null };
  seller: { name: string | null; email: string | null };
  escrow: {
    status: EscrowStatus;
    releasedAt: Date | null;
    notes: string | null;
  } | null;
  receipt: { fileUrl: string } | null;
};

interface TransactionsTableProps {
  transactions: TransactionWithRelations[];
  currentUserId: string;
}

function statusLabel(status: TransactionStatus) {
  switch (status) {
    case TransactionStatus.ESCROW_HOLD:
      return "Funds held in escrow";
    case TransactionStatus.RELEASED:
      return "Released to seller";
    case TransactionStatus.CANCELLED:
      return "Refunded to buyer";
    case TransactionStatus.DISPUTED:
      return "Disputed";
    case TransactionStatus.PAYMENT_PENDING:
      return "Pending payment";
    default:
      return status;
  }
}

export function TransactionsTable({
  transactions,
  currentUserId,
}: TransactionsTableProps) {
  const [isPending, startTransition] = useTransition();

  async function updateStatus(id: string, status: TransactionStatus) {
    startTransition(async () => {
      await fetch(`/api/transactions/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      window.location.reload();
    });
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800">
      <table className="min-w-full divide-y divide-slate-800 text-sm text-slate-200">
        <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-4 py-3 text-left">Listing</th>
            <th className="px-4 py-3 text-left">Counterparty</th>
            <th className="px-4 py-3 text-left">Amount</th>
            <th className="px-4 py-3 text-left">Payment</th>
            <th className="px-4 py-3 text-left">Escrow status</th>
            <th className="px-4 py-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 bg-slate-950/40">
          {transactions.map((transaction) => {
            const isBuyer = transaction.buyerId === currentUserId;

            return (
              <tr key={transaction.id}>
                <td className="px-4 py-4">
                  <div className="font-semibold text-indigo-200">
                    {transaction.listing?.title ?? "Custom request"}
                  </div>
                  <div className="text-xs text-slate-500">
                    {transaction.listing?.freeFireId ?? "N/A"}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="text-xs uppercase text-slate-500">
                    {isBuyer ? "Seller" : "Buyer"}
                  </div>
                  <div>{isBuyer ? transaction.seller.name : transaction.buyer.name}</div>
                  <div className="text-xs text-slate-500">
                    {isBuyer ? transaction.seller.email : transaction.buyer.email}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-semibold text-emerald-300">
                    ₹{Number(transaction.amount).toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(transaction.createdAt).toLocaleString()}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div>{transaction.paymentMethod}</div>
                  <div className="text-xs text-slate-500">
                    {transaction.paymentReference ?? "Pending reference"}
                  </div>
                  {transaction.receipt && (
                    <a
                      href={transaction.receipt.fileUrl}
                      target="_blank"
                      className="text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                    >
                      View receipt
                    </a>
                  )}
                </td>
                <td className="px-4 py-4">
                  <div>{statusLabel(transaction.status)}</div>
                  <div className="text-xs text-slate-500">
                    {transaction.escrow?.status ?? "N/A"}
                  </div>
                </td>
                <td className="px-4 py-4 text-xs">
                  <div className="flex flex-wrap gap-2">
                    {isBuyer && transaction.status === TransactionStatus.ESCROW_HOLD && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => updateStatus(transaction.id, TransactionStatus.RELEASED)}
                        className="rounded-full bg-emerald-500 px-3 py-1 font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
                      >
                        Release escrow
                      </button>
                    )}
                    {transaction.status !== TransactionStatus.DISPUTED && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => updateStatus(transaction.id, TransactionStatus.DISPUTED)}
                        className="rounded-full border border-rose-400 px-3 py-1 font-semibold text-rose-200 hover:border-rose-500 hover:text-rose-100 disabled:opacity-50"
                      >
                        Dispute
                      </button>
                    )}
                    {isBuyer && transaction.status === TransactionStatus.PAYMENT_PENDING && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => updateStatus(transaction.id, TransactionStatus.CANCELLED)}
                        className="rounded-full border border-slate-600 px-3 py-1 font-semibold text-slate-300 hover:border-slate-400 hover:text-white disabled:opacity-50"
                      >
                        Cancel order
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {transactions.length === 0 && (
        <div className="p-6 text-center text-sm text-slate-400">
          No transactions yet. Once you buy or sell an ID, escrow entries will appear here.
        </div>
      )}
    </div>
  );
}
