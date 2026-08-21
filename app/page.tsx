import Link from 'next/link'

const features = [
  {
    title: 'Raw materials & BOM',
    description:
      'Track every material, its cost, and exactly how much each product consumes.',
  },
  {
    title: 'Sales & payment channels',
    description:
      'Log orders across cash, digital wallet, bank transfer, or credit — paid or not.',
  },
  {
    title: 'Automatic profit',
    description:
      'Gross profit is computed for you from your bill of materials — no spreadsheets.',
  },
]

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">Ledgerly</span>
        <Link
          href="/login"
          className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400"
        >
          Sign in
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <span className="mb-4 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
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
        <div className="mt-8 flex gap-3">
          <Link
            href="/login"
            className="rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Start free trial
          </Link>
        </div>

        <div className="mt-20 grid w-full max-w-4xl gap-6 sm:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm"
            >
              <h3 className="font-medium text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.description}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="px-6 py-8 text-center text-xs text-slate-400">
        Ledgerly
      </footer>
    </div>
  )
}
