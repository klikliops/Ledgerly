import Link from 'next/link'
import { Package, Pencil, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createMaterial, deleteMaterial } from './actions'
import { formatCurrency } from '@/lib/format'

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const supabase = await createClient()
  const { data: materials } = await supabase
    .from('raw_materials')
    .select('id, name, unit_of_measure, unit_cost, stock_quantity, reorder_threshold')
    .order('name')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Raw materials</h1>
        <p className="text-sm text-slate-500">{materials?.length ?? 0} materials tracked</p>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <form
        action={createMaterial}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-6"
      >
        <input
          name="name"
          placeholder="Name"
          required
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          name="unit_of_measure"
          placeholder="Unit (e.g. grams)"
          required
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          name="unit_cost"
          type="number"
          step="0.01"
          min="0"
          placeholder="Unit cost"
          required
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          name="stock_quantity"
          type="number"
          step="0.0001"
          min="0"
          placeholder="Stock"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          name="reorder_threshold"
          type="number"
          step="0.0001"
          min="0"
          placeholder="Reorder at"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white sm:col-span-6">
          Add material
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Unit</th>
              <th className="px-4 py-3">Unit cost</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Reorder at</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {materials?.map((m) => {
              const low = m.stock_quantity <= m.reorder_threshold
              return (
                <tr key={m.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{m.name}</td>
                  <td className="px-4 py-3 text-slate-600">{m.unit_of_measure}</td>
                  <td className="px-4 py-3">{formatCurrency(m.unit_cost)}</td>
                  <td className={`px-4 py-3 ${low ? 'font-medium text-amber-600' : ''}`}>
                    {m.stock_quantity}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{m.reorder_threshold}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/dashboard/materials/${m.id}/edit`}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                        title="Edit"
                      >
                        <Pencil size={15} strokeWidth={2} />
                      </Link>
                      <form action={deleteMaterial}>
                        <input type="hidden" name="id" value={m.id} />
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
              )
            })}
            {materials?.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <Package size={22} strokeWidth={1.5} className="text-slate-300" />
                    No raw materials yet.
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
