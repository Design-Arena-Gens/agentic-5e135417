export default function TrustAndSafetyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-slate-200">
      <h1 className="text-3xl font-semibold text-white">Trust & Safety Blueprint</h1>
      <p className="mt-4 text-slate-300">
        Agentic Vault enforces a zero-scam marketplace. Every buyer and seller undergoes multi-factor verification:
        email OTP, phone OTP, and optional Google login. Payments flow through our escrow vault and are only released
        after the buyer confirms the Free Fire ID transfer.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-lg font-semibold text-white">Seller screening</h2>
          <ul className="mt-3 space-y-2 text-slate-300">
            <li>• OTP verification on email & phone</li>
            <li>• Device fingerprint monitoring</li>
            <li>• Automatic bans for chargebacks or disputes</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-lg font-semibold text-white">Escrow lifecycle</h2>
          <ul className="mt-3 space-y-2 text-slate-300">
            <li>• Payment locked via UPI/Paytm/PhonePe/Razorpay</li>
            <li>• Seller delivers ID credentials privately</li>
            <li>• Funds release after buyer confirmation</li>
            <li>• Disputes resolved within 24 hours</li>
          </ul>
        </div>
      </div>
      <p className="mt-6 text-xs text-slate-500">
        Violating the marketplace rules leads to instant suspension. Reach out to secure@agentic-vault.gg to report suspicious behavior.
      </p>
    </div>
  );
}
