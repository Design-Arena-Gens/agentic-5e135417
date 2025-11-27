import Link from "next/link";
import { SignUpForm } from "@/components/signup-form";

export default function SignUpPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-16 md:flex-row md:items-start">
      <div className="flex-1 space-y-6">
        <h1 className="text-3xl font-semibold text-white">
          Sell Free Fire IDs with escrow-level trust.
        </h1>
        <p className="text-sm text-slate-400">
          Complete KYC-grade verification to unlock instant payouts. OTP verification for email & phone
          keeps scammers out of the marketplace.
        </p>
        <ul className="space-y-3 text-sm text-slate-300">
          <li>• OTP verification on both email and mobile number.</li>
          <li>• Google login support with fallback credentials.</li>
          <li>• Ban & suspension system for fraud attempts.</li>
          <li>• Escrow release only after buyer confirmation.</li>
        </ul>
        <Link
          href="/trust-and-safety"
          className="inline-flex items-center text-sm font-semibold text-indigo-300 hover:text-indigo-200"
        >
          Learn about our scam prevention policy →
        </Link>
      </div>
      <div className="flex-1">
        <SignUpForm />
      </div>
    </div>
  );
}
