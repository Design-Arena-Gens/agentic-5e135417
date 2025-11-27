"use client";

import { ReactNode } from "react";
import { useTransition } from "react";

interface LogoutButtonProps {
  action: () => Promise<void>;
  children: ReactNode;
}

export function LogoutButton({ action, children }: LogoutButtonProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => action())}
      disabled={isPending}
      className="rounded border border-slate-700 px-3 py-1 text-sm font-medium text-slate-200 transition hover:border-indigo-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? "Signing out..." : children}
    </button>
  );
}
