import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, GitFork, ExternalLink, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

const statusLabel: Record<string, string> = {
  shipped: 'Shipped',
  in_progress: 'In progress',
  archived: 'Archived',
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  // No `published` filter here on purpose — RLS decides what comes back:
  // anonymous visitors only ever get a published row, while the signed-in
  // owner can preview her own drafts at this same URL.
  const { data: work } = await supabase.from('works').select('*').eq('slug', slug).single()

  if (!work) notFound()

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-6 py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={15} strokeWidth={2} />
        Back to all works
      </Link>

      {!work.published && (
        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
          <EyeOff size={12} strokeWidth={2.5} />
          Draft — only visible to you
        </div>
      )}

      {work.cover_image_url && (
        <img
          src={work.cover_image_url}
          alt=""
          className="mt-6 w-full rounded-2xl border border-slate-200 object-cover"
        />
      )}

      <div className="mt-6 flex items-center gap-2 text-xs font-medium text-slate-400">
        <span className="uppercase tracking-wide">{statusLabel[work.status]}</span>
      </div>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">{work.title}</h1>
      {work.summary && <p className="mt-2 text-slate-600">{work.summary}</p>}

      {work.tech_stack.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {work.tech_stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      {(work.repo_url || work.demo_url) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {work.repo_url && (
            <a
              href={work.repo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              <GitFork size={15} strokeWidth={2} />
              View source
            </a>
          )}
          {work.demo_url && (
            <a
              href={work.demo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              <ExternalLink size={15} strokeWidth={2} />
              Live demo
            </a>
          )}
        </div>
      )}

      {work.description && (
        <p className="mt-8 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {work.description}
        </p>
      )}
    </div>
  )
}
