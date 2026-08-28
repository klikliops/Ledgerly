import Link from 'next/link'
import { Hammer, Pencil, Trash2, Eye, EyeOff, Star, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/format'
import { deleteWork, togglePublished, toggleFeatured } from './actions'

const statusStyles: Record<string, string> = {
  shipped: 'bg-emerald-50 text-emerald-700',
  in_progress: 'bg-amber-50 text-amber-700',
  archived: 'bg-slate-100 text-slate-600',
}

export default async function WorksPage() {
  const supabase = await createClient()
  const { data: works } = await supabase
    .from('works')
    .select('id, title, slug, status, featured, published, created_at')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Works</h1>
          <p className="text-sm text-slate-500">{works?.length ?? 0} works</p>
        </div>
        <Link
          href="/dashboard/works/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          <Plus size={15} strokeWidth={2.5} />
          New work
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {works?.map((w) => (
              <tr key={w.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {w.published ? (
                    <Link href={`/works/${w.slug}`} target="_blank" className="hover:underline">
                      {w.title}
                    </Link>
                  ) : (
                    w.title
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[w.status]}`}
                  >
                    {w.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <form action={togglePublished}>
                    <input type="hidden" name="id" value={w.id} />
                    <input type="hidden" name="published" value={String(w.published)} />
                    <button
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        w.published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                      title={w.published ? 'Click to unpublish' : 'Click to publish'}
                    >
                      {w.published ? <Eye size={12} strokeWidth={2.5} /> : <EyeOff size={12} strokeWidth={2.5} />}
                      {w.published ? 'Published' : 'Draft'}
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3">
                  <form action={toggleFeatured}>
                    <input type="hidden" name="id" value={w.id} />
                    <input type="hidden" name="featured" value={String(w.featured)} />
                    <button
                      className={`rounded-md p-1.5 ${w.featured ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500'}`}
                      title={w.featured ? 'Unfeature' : 'Feature'}
                    >
                      <Star size={16} strokeWidth={2} fill={w.featured ? 'currentColor' : 'none'} />
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(w.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link
                      href={`/dashboard/works/${w.id}/edit`}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                      title="Edit"
                    >
                      <Pencil size={15} strokeWidth={2} />
                    </Link>
                    <form action={deleteWork}>
                      <input type="hidden" name="id" value={w.id} />
                      <button
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 size={15} strokeWidth={2} />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {works?.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <Hammer size={22} strokeWidth={1.5} className="text-slate-300" />
                    No works yet.
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
