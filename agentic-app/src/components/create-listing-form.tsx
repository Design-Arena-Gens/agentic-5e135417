"use client";

import { FormEvent, useState, useTransition } from "react";
import { AccountType, Rank } from "@/generated/prisma/enums";

const ranks = Object.values(Rank);
const accountTypes = Object.values(AccountType);

interface Screenshot {
  id: string;
  name: string;
  url: string;
}

export function CreateListingForm() {
  const [form, setForm] = useState({
    freeFireId: "",
    title: "",
    description: "",
    price: "",
    level: "",
    rank: Rank.HEROIC,
    region: "",
    accountType: AccountType.GOOGLE,
    skins: "",
    badges: "",
    elitePassHistory: "",
  });
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList) return;
    const uploads: Screenshot[] = [];
    for (const file of Array.from(fileList).slice(0, 6)) {
      const base64 = await toBase64(file);
      uploads.push({ id: crypto.randomUUID(), name: file.name, url: base64 });
    }
    setScreenshots((prev) => [...prev, ...uploads].slice(0, 6));
  }

  function toBase64(file: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    if (screenshots.length === 0) {
      setStatus("Upload at least one screenshot to build buyer trust.");
      return;
    }

    startTransition(async () => {
      const payload = {
        freeFireId: form.freeFireId.trim(),
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        level: Number(form.level),
        rank: form.rank,
        region: form.region.trim(),
        accountType: form.accountType,
        skins: form.skins
          .split(",")
          .map((skin) => skin.trim())
          .filter(Boolean),
        badges: form.badges
          .split(",")
          .map((badge) => badge.trim())
          .filter(Boolean),
        elitePassHistory: form.elitePassHistory
          .split(",")
          .map((entry) => entry.trim())
          .filter(Boolean),
        screenshots: screenshots.map((shot) => shot.url),
      };

      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus(data.error ?? "Unable to create listing.");
        return;
      }

      setStatus("Listing submitted for verification. It will appear publicly once approved.");
      setForm({
        freeFireId: "",
        title: "",
        description: "",
        price: "",
        level: "",
        rank: Rank.HEROIC,
        region: "",
        accountType: AccountType.GOOGLE,
        skins: "",
        badges: "",
        elitePassHistory: "",
      });
      setScreenshots([]);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-sm text-slate-100">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs uppercase text-slate-400">
            Free Fire ID
          </label>
          <input
            required
            value={form.freeFireId}
            onChange={(event) => handleChange("freeFireId", event.target.value)}
            placeholder="UID123456"
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Title</label>
          <input
            required
            value={form.title}
            onChange={(event) => handleChange("title", event.target.value)}
            placeholder="Heroic rank, Evo guns, maxed bundle..."
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="text-xs uppercase text-slate-400">
          Description
        </label>
        <textarea
          required
          value={form.description}
          onChange={(event) => handleChange("description", event.target.value)}
          placeholder="Describe skins, badges, rank history, bound email/phone, plus any guarantees."
          className="mt-2 h-28 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div>
          <label className="text-xs uppercase text-slate-400">Price (₹)</label>
          <input
            required
            type="number"
            min={0}
            value={form.price}
            onChange={(event) => handleChange("price", event.target.value)}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Level</label>
          <input
            required
            type="number"
            min={1}
            value={form.level}
            onChange={(event) => handleChange("level", event.target.value)}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Rank</label>
          <select
            value={form.rank}
            onChange={(event) =>
              handleChange("rank", event.target.value as Rank)
            }
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          >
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
            required
            value={form.region}
            onChange={(event) => handleChange("region", event.target.value)}
            placeholder="India"
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="text-xs uppercase text-slate-400">
            Account type
          </label>
          <select
            value={form.accountType}
            onChange={(event) =>
              handleChange("accountType", event.target.value as AccountType)
            }
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          >
            {accountTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Skins</label>
          <input
            value={form.skins}
            onChange={(event) => handleChange("skins", event.target.value)}
            placeholder="Comma separated (e.g. AK Evo, FFWS bundle)"
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Badges</label>
          <input
            value={form.badges}
            onChange={(event) => handleChange("badges", event.target.value)}
            placeholder="Glorious 2021, Heroic S23..."
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="text-xs uppercase text-slate-400">
          Elite pass history
        </label>
        <input
          value={form.elitePassHistory}
          onChange={(event) =>
            handleChange("elitePassHistory", event.target.value)
          }
          placeholder="S1, S2, Cobra, Rampage..."
          className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label className="text-xs uppercase text-slate-400">
          Upload screenshots (max 6)
        </label>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(event) => handleFiles(event.target.files)}
          className="mt-2 block w-full text-xs text-slate-400 file:mr-4 file:rounded-full file:border-0 file:bg-indigo-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-600"
        />
        {screenshots.length > 0 && (
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {screenshots.map((shot) => (
              <div
                key={shot.id}
                className="relative rounded-xl border border-slate-800"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.url}
                  alt={shot.name}
                  className="h-32 w-full rounded-xl object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setScreenshots((prev) =>
                      prev.filter((item) => item.id !== shot.id),
                    )
                  }
                  className="absolute right-2 top-2 rounded-full bg-slate-950/80 px-2 py-1 text-[10px] font-bold text-rose-300"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {status && (
        <div className="rounded border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs text-slate-200">
          {status}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Submitting..." : "Submit listing for review"}
      </button>
    </form>
  );
}
