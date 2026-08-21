import { notFound } from 'next/navigation'
import { Trash2, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { updateProduct, addBomItem, removeBomItem } from '../../actions'
import { formatCurrency } from '@/lib/format'

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const supabase = await createClient()

  const [{ data: product }, { data: bom }, { data: materials }] = await Promise.all([
    supabase
      .from('finished_products')
      .select('id, name, selling_price, stock_quantity')
      .eq('id', id)
      .single(),
    supabase
      .from('bill_of_materials')
      .select('id, quantity_required, raw_material_id, raw_materials(name, unit_of_measure, unit_cost)')
      .eq('finished_product_id', id),
    supabase.from('raw_materials').select('id, name, unit_of_measure').order('name'),
  ])

  if (!product) notFound()

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Edit {product.name}</h1>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <form
        action={updateProduct}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <input type="hidden" name="id" value={product.id} />
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Name</label>
          <input
            name="name"
            defaultValue={product.name}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Selling price</label>
            <input
              name="selling_price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={product.selling_price}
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
              defaultValue={product.stock_quantity}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          Save changes
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-1 text-sm font-medium text-slate-900">Bill of materials</h2>
        <p className="mb-4 text-sm text-slate-500">
          What one unit of {product.name} consumes. Drives the automatic profit calculation.
        </p>

        <ul className="mb-4 divide-y divide-slate-100">
          {bom?.map((row) => (
            <li key={row.id} className="flex items-center justify-between py-2 text-sm">
              <span>
                {row.quantity_required} {row.raw_materials?.unit_of_measure} of{' '}
                <span className="font-medium text-slate-900">{row.raw_materials?.name}</span>{' '}
                <span className="text-slate-400">
                  ({formatCurrency(row.quantity_required * (row.raw_materials?.unit_cost ?? 0))})
                </span>
              </span>
              <form action={removeBomItem}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="finished_product_id" value={product.id} />
                <button
                  className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  title="Remove"
                >
                  <Trash2 size={15} strokeWidth={2} />
                </button>
              </form>
            </li>
          ))}
          {bom?.length === 0 && (
            <li className="py-2 text-sm text-slate-400">No materials linked yet.</li>
          )}
        </ul>

        <form action={addBomItem} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="finished_product_id" value={product.id} />
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Raw material</label>
            <select
              name="raw_material_id"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {materials?.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Quantity required
            </label>
            <input
              name="quantity_required"
              type="number"
              step="0.0001"
              min="0.0001"
              required
              className="w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
            <Plus size={15} strokeWidth={2} />
            Add
          </button>
        </form>
      </div>
    </div>
  )
}
