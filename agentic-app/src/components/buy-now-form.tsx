"use client";

import { useState, useTransition } from "react";
import { PaymentMethod } from "@/generated/prisma/enums";

interface BuyNowFormProps {
  listingId?: string;
  buyerRequestId?: string;
  defaultAmount: number;
}

const paymentMethods = Object.values(PaymentMethod);

export function BuyNowForm({
  listingId,
  buyerRequestId,
  defaultAmount,
}: BuyNowFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.UPI,
  );
  const [paymentReference, setPaymentReference] = useState("");
  const [receipt, setReceipt] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<"buy" | "cart">("buy");
  const [isPending, startTransition] = useTransition();

  async function toBase64(file: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    type TransactionPayload = {
      listingId?: string;
      buyerRequestId?: string;
      amount: number;
      paymentMethod: PaymentMethod;
      mode: "buy" | "cart";
      paymentReference?: string;
      receiptUrl?: string;
    };

    const payload: TransactionPayload = {
      listingId,
      buyerRequestId,
      amount: defaultAmount,
      paymentMethod,
      mode,
    };
    if (mode === "buy") {
      payload.paymentReference = paymentReference;
      if (receipt) {
        payload.receiptUrl = receipt;
      }
    }

    startTransition(async () => {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Unable to process transaction.");
        return;
      }
      setPaymentReference("");
      setReceipt(null);
      setMessage(
        mode === "buy"
          ? "Escrow initiated successfully. Await seller delivery."
          : "Listing saved to secure cart. Complete payment when ready.",
      );
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm text-slate-200">
      <div className="flex gap-2 rounded-full bg-slate-900/80 p-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <button
          type="button"
          onClick={() => setMode("buy")}
          className={`flex-1 rounded-full px-4 py-2 transition ${
            mode === "buy" ? "bg-indigo-500 text-white" : "hover:bg-slate-800"
          }`}
        >
          Buy now
        </button>
        <button
          type="button"
          onClick={() => setMode("cart")}
          className={`flex-1 rounded-full px-4 py-2 transition ${
            mode === "cart" ? "bg-indigo-500 text-white" : "hover:bg-slate-800"
          }`}
        >
          Add to cart
        </button>
      </div>

      <div className="space-y-2">
        <label className="text-xs uppercase text-slate-400">
          Payment gateway
        </label>
        <div className="grid grid-cols-2 gap-2">
          {paymentMethods.map((method) => (
            <button
              key={method}
              type="button"
              onClick={() => setPaymentMethod(method)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                paymentMethod === method
                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-100"
                  : "border-slate-700 bg-slate-900/80 text-slate-300 hover:border-indigo-500"
              }`}
            >
              {method}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs uppercase text-slate-400">
            Amount (INR)
          </label>
          <input
            disabled
            value={defaultAmount}
            className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 font-semibold text-indigo-200 outline-none"
          />
        </div>
        {mode === "buy" && (
          <div className="space-y-2">
            <label className="text-xs uppercase text-slate-400">
              Payment reference (UTR/Txn ID)
            </label>
            <input
              required
              value={paymentReference}
              onChange={(event) => setPaymentReference(event.target.value)}
              placeholder="e.g. UPI12345X"
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </div>

      {mode === "buy" && (
        <div className="space-y-2">
          <label className="text-xs uppercase text-slate-400">
            Upload receipt screenshot (optional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) {
                setReceipt(null);
                return;
              }
              const dataUrl = await toBase64(file);
              setReceipt(dataUrl);
            }}
            className="block w-full text-xs text-slate-400 file:mr-4 file:rounded-full file:border-0 file:bg-indigo-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-600"
          />
          {receipt && (
            <p className="text-xs text-indigo-300">
              Receipt attached (base64). Will be stored securely with transaction.
            </p>
          )}
        </div>
      )}

      {message && (
        <div className="rounded border border-slate-700 bg-slate-900/80 px-4 py-3 text-xs text-slate-200">
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending
          ? mode === "buy"
            ? "Locking escrow..."
            : "Saving cart..."
          : mode === "buy"
            ? "Lock funds in escrow"
            : "Save to secure cart"}
      </button>
    </form>
  );
}
