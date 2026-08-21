import Link from 'next/link'
import { ArrowRight, Boxes, Wallet, TrendingUp, Sparkles } from 'lucide-react'

const features = [
  {
    icon: Boxes,
    tint: 'bg-indigo-50 text-indigo-600',
    title: 'Raw materials & BOM',
    description:
      'Track every material, its cost, and exactly how much each product consumes.',
  },
  {
    icon: Wallet,
    tint: 'bg-violet-50 text-violet-600',
    title: 'Sales & payment channels',
    description:
      'Log orders across cash, digital wallet, bank transfer, or credit — paid or not.',
  },
  {
    icon: TrendingUp,
    tint: 'bg-emerald-50 text-emerald-600',
    title: 'Automatic profit',
    description:
      'Gross profit is computed for you from your bill of materials — no spreadsheets.',
  },
]

const stats = [
  { value: '14 days', label: 'free trial, no card' },
  { value: '3 steps', label: 'material → product → order' },
  { value: '$0', label: 'spreadsheets required' },
]

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-[radial-gradient(60%_50%_at_50%_0%,theme(colors.indigo.100),transparent)]"
      />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-sm text-white">
            L
          </span>
          Ledgerly
        </span>
        <Link
          href="/login"
          className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400"
        >
          Sign in
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center px-6 py-16 text-center">
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
          <Sparkles size={13} strokeWidth={2} />
          14-day free trial, no card required
        </span>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Run your small-batch business on real numbers
        </h1>
        <p className="mt-4 max-w-xl text-slate-600">
          Ledgerly tracks raw materials, finished products, and sales for solo
          entrepreneurs and micro-manufacturers — and does the profit math for
          you.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Start free trial
            <ArrowRight size={16} strokeWidth={2} />
          </Link>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-x-10 gap-y-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-lg font-semibold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid w-full max-w-4xl gap-6 sm:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-shadow hover:shadow-md"
            >
              <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${f.tint}`}>
                <f.icon size={18} strokeWidth={2} />
              </span>
              <h3 className="mt-3 font-medium text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 w-full max-w-4xl rounded-2xl bg-slate-900 px-8 py-10 text-center">
          <h2 className="text-xl font-semibold text-white">Know your margins, not just your sales</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
            Every order shows exactly what it cost to make and what you made on it.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-100"
          >
            Get started free
            <ArrowRight size={16} strokeWidth={2} />
          </Link>
        </div>
      </main>

      <footer className="px-6 py-8 text-center text-xs text-slate-400">Ledgerly</footer>
    </div>
  )
}
