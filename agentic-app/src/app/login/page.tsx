import Link from "next/link";
import { LoginForm } from "@/components/login-form";

type LoginPageProps = {
  searchParams: {
    redirect?: string;
  };
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-16 md:flex-row md:items-center">
      <div className="flex-1 space-y-6">
        <h1 className="text-3xl font-semibold text-white">
          Welcome back 👋
        </h1>
        <p className="text-sm text-slate-400">
          Log in with your verified credentials or Google account. Accounts with unresolved disputes will be suspended automatically.
        </p>
        <ul className="space-y-3 text-sm text-slate-300">
          <li>• OTP-verified email & phone required for escrow access.</li>
          <li>• 2FA enforced for high value transactions.</li>
          <li>• Multiple failed login attempts trigger a temporary lock.</li>
        </ul>
        <Link
          href="/signup"
          className="inline-flex items-center text-sm font-semibold text-indigo-300 hover:text-indigo-200"
        >
          Need an account? Create one →
        </Link>
      </div>
      <div className="flex-1">
        <LoginForm redirectTo={searchParams.redirect} />
      </div>
    </div>
  );
}
