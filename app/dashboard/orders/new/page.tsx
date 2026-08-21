import { createClient } from '@/lib/supabase/server'
import { createOrder } from '../actions'
import { OrderItemsBuilder } from '@/components/order-items-builder'

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const supabase = await createClient()
  const { data: products } = await supabase
    .from('finished_products')
    .select('id, name, selling_price')
    .order('name')

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">New order</h1>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <form
        action={createOrder}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="mb-1 block text-xs font-medium text-slate-600">Customer name</label>
            <input
              name="customer_name"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Payment mode</label>
            <select
              name="payment_mode"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="cash">Cash</option>
              <option value="digital_wallet">Digital wallet</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="credit">Credit</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Payment status</label>
            <select
              name="payment_status"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Order status</label>
          <select
            name="order_status"
            className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-medium text-slate-900">Items</h2>
          <OrderItemsBuilder products={products ?? []} />
        </div>

        <button className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">
          Create order
        </button>
      </form>
    </div>
  )
}
