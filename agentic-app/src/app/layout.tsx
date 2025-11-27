import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";
import { cx } from "@/lib/utils";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Free Fire ID Marketplace | Agentic Escrow",
  description:
    "Secure Free Fire ID marketplace with escrow, verified sellers, and buyer protection.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="en">
      <body
        className={cx(
          geistSans.variable,
          geistMono.variable,
          "bg-slate-950 text-slate-100 min-h-screen antialiased",
        )}
      >
        <div className="flex min-h-screen flex-col">
          <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
              <Link href="/" className="flex items-center gap-2">
                <span className="rounded bg-indigo-500 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                  FreeFire Escrow
                </span>
                <span className="text-lg font-semibold">Agentic Vault</span>
              </Link>
              <nav className="flex items-center gap-4 text-sm">
                <Link
                  className="transition hover:text-indigo-400"
                  href="/listings"
                >
                  Browse IDs
                </Link>
                <Link
                  className="transition hover:text-indigo-400"
                  href="/buyer-requests"
                >
                  Buyer Requests
                </Link>
                {session?.user ? (
                  <>
                    <Link
                      className="transition hover:text-indigo-400"
                      href="/dashboard"
                    >
                      Dashboard
                    </Link>
                    <span className="hidden text-xs text-slate-400 sm:inline">
                      {session.user.email}
                    </span>
                    <LogoutButton action={async () => {
                      "use server";
                      await signOut({ redirectTo: "/" });
                    }}>
                      Sign out
                    </LogoutButton>
                  </>
                ) : (
                  <>
                    <Link
                      className="rounded border border-indigo-400 px-3 py-1 font-medium transition hover:bg-indigo-500 hover:text-white"
                      href="/login"
                    >
                      Log in
                    </Link>
                    <Link
                      className="rounded bg-indigo-500 px-3 py-1 font-medium text-white transition hover:bg-indigo-600"
                      href="/signup"
                    >
                      Start selling
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </header>
          <main className="flex-1 bg-slate-950">{children}</main>
          <footer className="border-t border-slate-800 bg-slate-950 py-6 text-center text-xs text-slate-500">
            Secure Free Fire marketplace • Escrow protected • UPI / Paytm / PhonePe / Razorpay
          </footer>
        </div>
      </body>
    </html>
  );
}
