"use client";

import { FormEvent, useState, useTransition } from "react";
import { UserRole, OtpType } from "@/generated/prisma/enums";
import Link from "next/link";

type Step = "signup" | "otp" | "done";

const roles: UserRole[] = [UserRole.SELLER, UserRole.BUYER];

export function SignUpForm() {
  const [step, setStep] = useState<Step>("signup");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: UserRole.SELLER,
  });
  const [debugOtp, setDebugOtp] = useState<{ email?: string; phone?: string }>({ });
  const [userId, setUserId] = useState<string | null>(null);
  const [emailOtp, setEmailOtp] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function isStrongPassword(password: string) {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    );
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(form.password)) {
      setError("Password must include uppercase, lowercase, number, and symbol.");
      return;
    }

    startTransition(async () => {
      const response = await fetch("/api/users/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Unable to create account.");
        return;
      }
      setUserId(data.userId);
      setDebugOtp(data.debugOtps ?? {});
      setStep("otp");
    });
  }

  async function verify(type: OtpType, code: string) {
    if (!userId) return false;
    const response = await fetch("/api/users/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, type, code }),
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "Invalid OTP.");
      return false;
    }
    return true;
  }

  async function handleOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const emailOk = await verify(OtpType.EMAIL, emailOtp);
      if (!emailOk) return;
      const phoneOk = await verify(OtpType.PHONE, phoneOtp);
      if (!phoneOk) return;
      setStep("done");
    });
  }

  if (step === "done") {
    return (
      <div className="rounded-3xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-slate-100">
        <h2 className="text-xl font-semibold text-white">
          ✅ Verification complete
        </h2>
        <p className="mt-4 text-sm text-slate-200">
          Your account is active. Use your credentials or Google login to access the dashboard.
          Transactions will now be protected by our escrow engine.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
        >
          Proceed to login
        </Link>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <form
        onSubmit={handleOtp}
        className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-sm text-slate-100"
      >
        <div>
          <h2 className="text-lg font-semibold text-white">
            Verify your identity
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Enter the 6-digit OTP codes sent to your email and phone.
            {debugOtp.email && (
              <span className="ml-2 rounded-full bg-slate-800 px-2 py-1 text-[11px] text-indigo-300">
                Dev email OTP: {debugOtp.email}
              </span>
            )}
            {debugOtp.phone && (
              <span className="ml-2 rounded-full bg-slate-800 px-2 py-1 text-[11px] text-indigo-300">
                Dev phone OTP: {debugOtp.phone}
              </span>
            )}
          </p>
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">
            Email OTP
          </label>
          <input
            required
            value={emailOtp}
            onChange={(event) => setEmailOtp(event.target.value)}
            maxLength={6}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-center text-lg font-semibold tracking-widest text-indigo-200 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-xs uppercase text-slate-400">
            Phone OTP
          </label>
          <input
            required
            value={phoneOtp}
            onChange={(event) => setPhoneOtp(event.target.value)}
            maxLength={6}
            className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-center text-lg font-semibold tracking-widest text-indigo-200 outline-none focus:border-indigo-500"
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
          {isPending ? "Verifying..." : "Confirm verification"}
        </button>
        <button
          type="button"
          onClick={async () => {
            if (!userId) return;
            await fetch("/api/users/send-otp", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId, type: OtpType.EMAIL }),
            });
            await fetch("/api/users/send-otp", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId, type: OtpType.PHONE }),
            });
          }}
          className="w-full rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
        >
          Resend OTPs
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSignup}
      className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-sm text-slate-100"
    >
      <h2 className="text-lg font-semibold text-white">Create an account</h2>
      <div>
        <label className="text-xs uppercase text-slate-400">Full name</label>
        <input
          required
          value={form.name}
          onChange={(event) => handleChange("name", event.target.value)}
          placeholder="Pro Seller"
          className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
        />
      </div>
      <div>
        <label className="text-xs uppercase text-slate-400">Email</label>
        <input
          required
          type="email"
          value={form.email}
          onChange={(event) => handleChange("email", event.target.value)}
          placeholder="seller@agency.com"
          className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
        />
      </div>
      <div>
        <label className="text-xs uppercase text-slate-400">Phone</label>
        <input
          required
          value={form.phone}
          onChange={(event) => handleChange("phone", event.target.value)}
          placeholder="+91 90000 00000"
          className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
        />
      </div>
      <div>
        <label className="text-xs uppercase text-slate-400">Password</label>
        <input
          required
          type="password"
          value={form.password}
          onChange={(event) => handleChange("password", event.target.value)}
          placeholder="8+ chars · Aa1!"
          className="mt-2 w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
        />
        <p className="mt-2 text-xs text-slate-500">
          Must contain uppercase, lowercase, number, and special character.
        </p>
      </div>
      <div>
        <label className="text-xs uppercase text-slate-400">Role</label>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {roles.map((role) => (
            <button
              type="button"
              key={role}
              onClick={() => handleChange("role", role)}
              className={`rounded-xl border px-4 py-3 text-xs font-semibold uppercase tracking-wide transition ${
                form.role === role
                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-100"
                  : "border-slate-700 bg-slate-900/80 text-slate-300 hover:border-indigo-500"
              }`}
            >
              {role === UserRole.SELLER ? "I'm a seller" : "I'm a buyer"}
            </button>
          ))}
        </div>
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
        {isPending ? "Creating account..." : "Create account & send OTP"}
      </button>
      <p className="text-center text-xs text-slate-400">
        Already verified?{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-300 hover:text-indigo-200"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
