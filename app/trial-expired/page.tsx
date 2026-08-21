import Link from 'next/link'
import { Clock } from 'lucide-react'

export default function TrialExpiredPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <Clock size={22} strokeWidth={2} />
      </span>
      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
        Trial ended
      </span>
      <h1 className="text-2xl font-semibold text-slate-900">Your free trial has ended</h1>
      <p className="max-w-md text-slate-600">
        Upgrade to Ledgerly VIP to keep tracking your materials, products, and
        sales. Your data is safe and will be waiting for you.
      </p>
      <a
        href="mailto:support@ledgerly.app?subject=Upgrade%20to%20VIP"
        className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
      >
        Contact us to upgrade
      </a>
      <Link href="/login" className="text-sm text-slate-500 underline">
        Back to sign in
      </Link>
    </div>
  )
}
