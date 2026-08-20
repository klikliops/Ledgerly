import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-semibold">Ledgerly</h1>
      <p className="max-w-md text-slate-600">
        Track raw materials, finished products, sales, and profit — built for
        solo entrepreneurs and micro-manufacturers.
      </p>
      <Link href="/login" className="rounded-md bg-slate-900 px-5 py-2.5 text-white">
        Sign in
      </Link>
    </div>
  )
}
