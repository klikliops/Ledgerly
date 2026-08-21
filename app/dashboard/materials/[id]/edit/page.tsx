import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { updateMaterial } from '../../actions'

export default async function EditMaterialPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const supabase = await createClient()
  const { data: material } = await supabase
    .from('raw_materials')
    .select('id, name, unit_of_measure, unit_cost, stock_quantity, reorder_threshold')
    .eq('id', id)
    .single()

  if (!material) notFound()

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Edit {material.name}</h1>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <form
        action={updateMaterial}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <input type="hidden" name="id" value={material.id} />
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Name</label>
          <input
            name="name"
            defaultValue={material.name}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Unit of measure</label>
          <input
            name="unit_of_measure"
            defaultValue={material.unit_of_measure}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Unit cost</label>
            <input
              name="unit_cost"
              type="number"
              step="0.01"
              min="0"
              defaultValue={material.unit_cost}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Stock</label>
            <input
              name="stock_quantity"
              type="number"
              step="0.0001"
              min="0"
              defaultValue={material.stock_quantity}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Reorder at</label>
            <input
              name="reorder_threshold"
              type="number"
              step="0.0001"
              min="0"
              defaultValue={material.reorder_threshold}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          Save changes
        </button>
      </form>
    </div>
  )
}
