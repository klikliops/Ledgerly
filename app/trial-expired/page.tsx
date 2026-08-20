export default function TrialExpiredPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Your trial has ended</h1>
      <p className="max-w-md text-slate-600">
        Upgrade to Ledgerly VIP to keep tracking your materials, products, and
        sales. Your data is safe and will be waiting for you.
      </p>
      <a
        href="mailto:support@ledgerly.app?subject=Upgrade%20to%20VIP"
        className="rounded-md bg-slate-900 px-5 py-2.5 text-white"
      >
        Contact us to upgrade
      </a>
    </div>
  )
}
