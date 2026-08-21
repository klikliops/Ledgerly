import { notFound } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate } from '@/lib/format'
import { updateOrderStatus, deleteOrder } from '../actions'

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: order }, { data: items }, { data: profit }] = await Promise.all([
    supabase
      .from('orders')
      .select('id, customer_name, order_status, payment_mode, payment_status, total_amount, created_at')
      .eq('id', id)
      .single(),
    supabase
      .from('order_items')
      .select('id, quantity_sold, unit_price, subtotal, finished_products(name)')
      .eq('order_id', id),
    supabase
      .from('v_order_item_profit')
      .select('order_item_id, cost_of_goods, gross_profit')
      .eq('order_id', id),
  ])

  if (!order) notFound()

  const profitByItem = new Map((profit ?? []).map((p) => [p.order_item_id, p]))
  const totalProfit = (profit ?? []).reduce((sum, p) => sum + p.gross_profit, 0)

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{order.customer_name}</h1>
          <p className="text-sm text-slate-500">{formatDate(order.created_at)}</p>
        </div>
        <form action={deleteOrder}>
          <input type="hidden" name="id" value={order.id} />
          <button className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-red-500 transition-colors hover:bg-red-50 hover:text-red-700">
            <Trash2 size={15} strokeWidth={2} />
            Delete order
          </button>
        </form>
      </div>

      <form
        action={updateOrderStatus}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <input type="hidden" name="id" value={order.id} />
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Order status</label>
          <select
            name="order_status"
            defaultValue={order.order_status}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Payment status</label>
          <select
            name="payment_status"
            defaultValue={order.payment_status}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
          </select>
        </div>
        <p className="text-sm text-slate-500">
          Payment mode:{' '}
          <span className="font-medium capitalize text-slate-900">
            {order.payment_mode.replace('_', ' ')}
          </span>
        </p>
        <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Update
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Unit price</th>
              <th className="px-4 py-3">Subtotal</th>
              <th className="px-4 py-3">Profit</th>
            </tr>
          </thead>
          <tbody>
            {items?.map((item) => (
              <tr key={item.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {item.finished_products?.name}
                </td>
                <td className="px-4 py-3">{item.quantity_sold}</td>
                <td className="px-4 py-3">{formatCurrency(item.unit_price)}</td>
                <td className="px-4 py-3">{formatCurrency(item.subtotal)}</td>
                <td className="px-4 py-3 text-emerald-600">
                  {formatCurrency(profitByItem.get(item.id)?.gross_profit ?? 0)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 font-medium text-slate-900">
              <td className="px-4 py-3" colSpan={3}>
                Total
              </td>
              <td className="px-4 py-3">{formatCurrency(order.total_amount)}</td>
              <td className="px-4 py-3 text-emerald-600">{formatCurrency(totalProfit)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
