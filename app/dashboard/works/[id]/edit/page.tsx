import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { updateWork } from '../../actions'
import { TagInput } from '@/components/tag-input'

export default async function EditWorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const supabase = await createClient()
  const { data: work } = await supabase.from('works').select('*').eq('id', id).single()

  if (!work) notFound()

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Edit {work.title}</h1>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <form
        action={updateWork}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <input type="hidden" name="id" value={work.id} />

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Title</label>
          <input
            name="title"
            defaultValue={work.title}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            URL slug <span className="text-slate-400">(changing this breaks old links)</span>
          </label>
          <input
            name="slug"
            defaultValue={work.slug}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Summary</label>
          <input
            name="summary"
            defaultValue={work.summary}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Description</label>
          <textarea
            name="description"
            rows={6}
            defaultValue={work.description}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Tech stack</label>
          <TagInput name="tech_stack" defaultValue={work.tech_stack} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Repo URL</label>
            <input
              name="repo_url"
              type="url"
              defaultValue={work.repo_url ?? ''}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Demo URL</label>
            <input
              name="demo_url"
              type="url"
              defaultValue={work.demo_url ?? ''}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Cover image URL</label>
          <input
            name="cover_image_url"
            type="url"
            defaultValue={work.cover_image_url ?? ''}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
            <select
              name="status"
              defaultValue={work.status}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="shipped">Shipped</option>
              <option value="in_progress">In progress</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={work.featured}
              className="h-4 w-4 rounded border-slate-300"
            />
            Featured
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name="published"
              defaultChecked={work.published}
              className="h-4 w-4 rounded border-slate-300"
            />
            Published
          </label>
        </div>

        <button className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800">
          Save changes
        </button>
      </form>
    </div>
  )
}
