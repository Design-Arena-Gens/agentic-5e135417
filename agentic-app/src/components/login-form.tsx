"use client";

import { FormEvent, useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";

interface LoginFormProps {
  redirectTo?: string;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const callbackUrl = redirectTo ?? "/dashboard";
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });
      if (result?.error) {
        setError(result.error);
        return;
      }
      window.location.href = callbackUrl;
    });
  }

  async function handleGoogleLogin() {
    await signIn("google", { callbackUrl: redirectTo ?? "/dashboard" });
  }

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-indigo-500/10">
      <form className="space-y-5" onSubmit={handleLogin}>
        <div>
          <label className="text-xs uppercase text-slate-400">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">Password</label>
          <input
            required
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="8+ characters, symbols, numbers"
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
        {error && (
          <div className="rounded border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Securing session..." : "Log in securely"}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-slate-800" />
        or
        <span className="h-px flex-1 bg-slate-800" />
      </div>
      <button
        type="button"
        onClick={handleGoogleLogin}
        className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-indigo-500 hover:text-white"
      >
        {/* Inlining icon for simplicity */}
        <span className="h-5 w-5 rounded-full bg-white text-center text-xs font-bold text-slate-900">
          G
        </span>
        Continue with Google
      </button>
      <p className="mt-6 text-center text-xs text-slate-400">
        Authorized devices only. Suspicious activity?{" "}
        <Link
          href="/support"
          className="font-semibold text-indigo-300 hover:text-indigo-200"
        >
          Contact escalation desk
        </Link>
      </p>
    </div>
  );
}
