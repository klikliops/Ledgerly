import Link from 'next/link'
import { ShoppingBag, Pencil, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createProduct, deleteProduct } from './actions'
import { formatCurrency } from '@/lib/format'

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const supabase = await createClient()

  const [{ data: products }, { data: costs }] = await Promise.all([
    supabase
      .from('finished_products')
      .select('id, name, selling_price, stock_quantity')
      .order('name'),
    supabase.from('v_finished_product_unit_cost').select('finished_product_id, unit_cost'),
  ])

  const costByProduct = new Map((costs ?? []).map((c) => [c.finished_product_id, c.unit_cost]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Finished products</h1>
        <p className="text-sm text-slate-500">{products?.length ?? 0} products</p>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <form
        action={createProduct}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4"
      >
        <input
          name="name"
          placeholder="Name"
          required
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          name="selling_price"
          type="number"
          step="0.01"
          min="0"
          placeholder="Selling price"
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
        <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white sm:col-span-4">
          Add product
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Selling price</th>
              <th className="px-4 py-3">Unit cost (BOM)</th>
              <th className="px-4 py-3">Margin</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {products?.map((p) => {
              const cost = costByProduct.get(p.id) ?? 0
              const margin = p.selling_price - cost
              return (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                  <td className="px-4 py-3">{formatCurrency(p.selling_price)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatCurrency(cost)}</td>
                  <td className={`px-4 py-3 ${margin < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {formatCurrency(margin)}
                  </td>
                  <td className="px-4 py-3">{p.stock_quantity}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/dashboard/products/${p.id}/edit`}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                        title="Edit"
                      >
                        <Pencil size={15} strokeWidth={2} />
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={p.id} />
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
            {products?.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <ShoppingBag size={22} strokeWidth={1.5} className="text-slate-300" />
                    No finished products yet.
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
