import Link from 'next/link'
import { GitFork, ExternalLink, Mail, Hammer } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

const statusStyles: Record<string, string> = {
  shipped: 'bg-emerald-50 text-emerald-700',
  in_progress: 'bg-amber-50 text-amber-700',
  archived: 'bg-slate-100 text-slate-600',
}

const CONTACT_EMAIL = 'dianefiles.15@gmail.com'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: works } = await supabase
    .from('works')
    .select('id, title, slug, summary, tech_stack, status, featured, repo_url, demo_url')
    .eq('published', true)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false })

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-[radial-gradient(60%_50%_at_50%_0%,theme(colors.indigo.100),transparent)]"
      />

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-sm text-white">
            S
          </span>
          Shipyard
        </span>
        <Link
          href="/login"
          className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400"
        >
          Sign in
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <div className="mx-auto max-w-xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            A collection of things I&apos;ve built
          </h1>
          <p className="mt-3 text-slate-600">
            Software and code projects, shipped and in progress.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {works?.map((work) => (
            <Link
              key={work.id}
              href={`/works/${work.slug}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[work.status]}`}
                >
                  {work.status.replace('_', ' ')}
                </span>
                {work.featured && (
                  <span className="text-xs font-medium text-amber-600">Featured</span>
                )}
              </div>
              <h2 className="mt-3 font-medium text-slate-900 group-hover:underline">
                {work.title}
              </h2>
              {work.summary && <p className="mt-1.5 text-sm text-slate-600">{work.summary}</p>}
              {work.tech_stack.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {work.tech_stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-auto flex gap-3 pt-4 text-slate-400">
                {work.repo_url && <GitFork size={15} strokeWidth={2} />}
                {work.demo_url && <ExternalLink size={15} strokeWidth={2} />}
              </div>
            </Link>
          ))}

          {works?.length === 0 && (
            <div className="col-span-2 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 py-16 text-slate-400">
              <Hammer size={22} strokeWidth={1.5} className="text-slate-300" />
              Nothing published yet — check back soon.
            </div>
          )}
        </div>
      </main>

      <footer className="px-6 py-10 text-center text-sm text-slate-400">
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-flex items-center gap-1.5 hover:text-slate-600"
        >
          <Mail size={14} strokeWidth={2} />
          {CONTACT_EMAIL}
        </a>
      </footer>
    </div>
  )
}
