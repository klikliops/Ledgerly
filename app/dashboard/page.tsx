import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/format'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [{ count: materialsCount }, { count: productsCount }, { data: profitSummary }, { data: materials }] =
    await Promise.all([
      supabase.from('raw_materials').select('id', { count: 'exact', head: true }),
      supabase.from('finished_products').select('id', { count: 'exact', head: true }),
      supabase
        .from('v_user_profit_summary')
        .select('total_revenue, total_gross_profit, completed_orders')
        .eq('user_id', user!.id)
        .maybeSingle(),
      supabase
        .from('raw_materials')
        .select('id, name, stock_quantity, reorder_threshold')
        .order('name'),
    ])

  const lowStockItems = (materials ?? []).filter((m) => m.stock_quantity <= m.reorder_threshold)

  const stats = [
    { label: 'Raw materials', value: materialsCount ?? 0, href: '/dashboard/materials' },
    { label: 'Finished products', value: productsCount ?? 0, href: '/dashboard/products' },
    { label: 'Completed orders', value: profitSummary?.completed_orders ?? 0, href: '/dashboard/orders' },
    {
      label: 'Gross profit',
      value: formatCurrency(profitSummary?.total_gross_profit ?? 0),
      href: '/dashboard/orders',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500">Your business at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{stat.value}</p>
          </Link>
        ))}
      </div>

      {lowStockItems.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-sm font-medium text-amber-800">Low stock</h2>
          <ul className="mt-2 space-y-1 text-sm text-amber-700">
            {lowStockItems.map((item) => (
              <li key={item.id}>
                {item.name} — {item.stock_quantity} left (reorder at {item.reorder_threshold})
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard/materials"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          + Raw material
        </Link>
        <Link
          href="/dashboard/products"
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
        >
          + Finished product
        </Link>
        <Link
          href="/dashboard/orders/new"
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
        >
          + New order
        </Link>
      </div>
    </div>
  )
}
