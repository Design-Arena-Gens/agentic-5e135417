"use client";

import { FormEvent, useState, useTransition } from "react";
import { AccountType, Rank } from "@/generated/prisma/enums";
import Link from "next/link";

const ranks = Object.values(Rank);
const accountTypes = Object.values(AccountType);

interface BuyerRequestFormProps {
  isAuthenticated: boolean;
}

export function BuyerRequestForm({ isAuthenticated }: BuyerRequestFormProps) {
  const [form, setForm] = useState({
    desiredRank: "",
    minLevel: "",
    minPrice: "",
    maxPrice: "",
    region: "",
    accountType: "",
    requirements: "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleChange(
    field: keyof typeof form,
    value: string,
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    if (!isAuthenticated) {
      setMessage("You must log in to submit a buyer request.");
      return;
    }

    startTransition(async () => {
      const payload: {
        requirements: string;
        desiredRank?: string;
        minLevel?: number;
        minPrice?: number;
        maxPrice?: number;
        region?: string;
        accountType?: string;
      } = { requirements: form.requirements };
      if (form.desiredRank) payload.desiredRank = form.desiredRank;
      if (form.minLevel) payload.minLevel = Number(form.minLevel);
      if (form.minPrice) payload.minPrice = Number(form.minPrice);
      if (form.maxPrice) payload.maxPrice = Number(form.maxPrice);
      if (form.region) payload.region = form.region;
      if (form.accountType) payload.accountType = form.accountType;

      const response = await fetch("/api/buyer-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Unable to create request.");
        return;
      }
      setForm({
        desiredRank: "",
        minLevel: "",
        minPrice: "",
        maxPrice: "",
        region: "",
        accountType: "",
        requirements: "",
      });
      setMessage("Request published. Sellers will respond soon.");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-sm text-slate-100">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs uppercase text-slate-400">
            Desired rank
          </label>
          <select
            value={form.desiredRank}
            onChange={(event) => handleChange("desiredRank", event.target.value)}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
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
            value={form.region}
            onChange={(event) => handleChange("region", event.target.value)}
            placeholder="India, MENA..."
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs uppercase text-slate-400">Min level</label>
          <input
            type="number"
            min={1}
            value={form.minLevel}
            onChange={(event) => handleChange("minLevel", event.target.value)}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">
            Account type
          </label>
          <select
            value={form.accountType}
            onChange={(event) => handleChange("accountType", event.target.value)}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          >
            <option value="">Any</option>
            {accountTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs uppercase text-slate-400">Min price</label>
          <input
            type="number"
            min={0}
            value={form.minPrice}
            onChange={(event) => handleChange("minPrice", event.target.value)}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Max price</label>
          <input
            type="number"
            min={0}
            value={form.maxPrice}
            onChange={(event) => handleChange("maxPrice", event.target.value)}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="text-xs uppercase text-slate-400">
          Requirements
        </label>
        <textarea
          required
          value={form.requirements}
          onChange={(event) => handleChange("requirements", event.target.value)}
          placeholder="List the skins, elite pass history, badges, and account type you need..."
          className="mt-2 h-32 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
        />
      </div>

      {message && (
        <div className="rounded border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs text-slate-200">
          {message}{" "}
          {!isAuthenticated && (
            <Link
              href="/login"
              className="font-semibold text-indigo-300 hover:text-indigo-200"
            >
              Log in
            </Link>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Publishing..." : "Publish request"}
      </button>
    </form>
  );
}
