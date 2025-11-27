"use client";

import { FormEvent, useState, useTransition } from "react";

interface RespondToRequestFormProps {
  requestId: string;
  listings: { id: string; title: string }[];
}

export function RespondToRequestForm({
  requestId,
  listings,
}: RespondToRequestFormProps) {
  const [message, setMessage] = useState("");
  const [listingId, setListingId] = useState<string>("");
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    startTransition(async () => {
      const payload: {
        message: string;
        listingId?: string;
      } = { message };
      if (listingId) {
        payload.listingId = listingId;
      }
      const response = await fetch(
        `/api/buyer-requests/${requestId}/respond`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setStatus(data.error ?? "Unable to send response.");
        return;
      }
      setMessage("");
      setListingId("");
      setStatus("Response sent to buyer. They'll see it instantly.");
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-xs text-slate-300"
    >
      <h3 className="text-xs uppercase tracking-wide text-slate-500">
        Respond to buyer
      </h3>
      <textarea
        required
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Pitch your ID, mention stats, delivery timeline..."
        className="mt-3 h-24 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
      />
      <select
        value={listingId}
        onChange={(event) => setListingId(event.target.value)}
        className="mt-3 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
      >
        <option value="">Attach listing (optional)</option>
        {listings.map((listing) => (
          <option key={listing.id} value={listing.id}>
            {listing.title}
          </option>
        ))}
      </select>
      {status && (
        <div className="mt-3 rounded border border-slate-800 bg-slate-900/80 px-3 py-2 text-[11px] text-slate-200">
          {status}
        </div>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="mt-3 w-full rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Sending..." : "Send offer"}
      </button>
    </form>
  );
}
