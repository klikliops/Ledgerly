import Link from 'next/link'
import { Hammer, Eye, EyeOff, Star, Plus, ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: works } = await supabase
    .from('works')
    .select('id, published, featured')

  const total = works?.length ?? 0
  const published = works?.filter((w) => w.published).length ?? 0
  const drafts = total - published
  const featured = works?.filter((w) => w.featured).length ?? 0

  const stats = [
    {
      label: 'Total works',
      value: total,
      icon: Hammer,
      tint: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Published',
      value: published,
      icon: Eye,
      tint: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Drafts',
      value: drafts,
      icon: EyeOff,
      tint: 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Featured',
      value: featured,
      icon: Star,
      tint: 'bg-amber-50 text-amber-600',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500">What&apos;s currently on display.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href="/dashboard/works"
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${stat.tint}`}>
              <stat.icon size={18} strokeWidth={2} />
            </span>
            <p className="mt-3 text-sm text-slate-500">{stat.label}</p>
            <p className="mt-0.5 text-2xl font-semibold text-slate-900">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard/works/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          <Plus size={15} strokeWidth={2.5} />
          New work
        </Link>
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
        >
          <ExternalLink size={15} strokeWidth={2} />
          View live site
        </Link>
      </div>
    </div>
  )
}
