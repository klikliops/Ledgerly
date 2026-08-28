import Link from 'next/link'
import { Boxes, GitFork, CheckCircle2 } from 'lucide-react'
import { signIn } from './actions'

const highlights = [
  { icon: Boxes, text: 'A running showcase of shipped and in-progress projects' },
  { icon: GitFork, text: 'Source, live demos, and the stack behind each one' },
  { icon: CheckCircle2, text: 'Kept current — one place, always up to date' },
]

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; message?: string }>
}) {
  const { next, error, message } = await searchParams

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-[42%] flex-col justify-between overflow-hidden bg-slate-900 px-10 py-10 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,theme(colors.indigo.900),transparent)]"
        />
        <Link href="/" className="relative flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm text-slate-900">
            S
          </span>
          Shipyard
        </Link>

        <div className="relative">
          <h2 className="text-2xl font-semibold leading-snug">
            Sign in to manage what&apos;s on display.
          </h2>
          <ul className="mt-8 space-y-4">
            {highlights.map((h) => (
              <li key={h.text} className="flex items-start gap-3 text-sm text-slate-300">
                <h.icon size={18} className="mt-0.5 shrink-0 text-indigo-400" strokeWidth={2} />
                {h.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">Owner sign-in only.</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-sm text-white">
                S
              </span>
              Shipyard
            </Link>
          </div>

          <div className="mb-8 text-center">
            <h1 className="text-xl font-semibold text-slate-900">Sign in</h1>
            <p className="mt-1 text-sm text-slate-500">Owner access to the Shipyard dashboard.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {error && (
              <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
            )}
            {message && (
              <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {message}
              </p>
            )}

            <form action={signIn} className="space-y-3">
              <input type="hidden" name="next" value={next ?? '/dashboard'} />
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Password</label>
                <input
                  name="password"
                  type="password"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                Sign in
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            <Link href="/" className="hover:text-slate-600">
              &larr; Back to the site
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
