import Link from 'next/link'
import { Package, ShoppingBag, ClipboardCheck, TrendingUp, AlertTriangle, Plus } from 'lucide-react'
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
    {
      label: 'Raw materials',
      value: materialsCount ?? 0,
      href: '/dashboard/materials',
      icon: Package,
      tint: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Finished products',
      value: productsCount ?? 0,
      href: '/dashboard/products',
      icon: ShoppingBag,
      tint: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Completed orders',
      value: profitSummary?.completed_orders ?? 0,
      href: '/dashboard/orders',
      icon: ClipboardCheck,
      tint: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Gross profit',
      value: formatCurrency(profitSummary?.total_gross_profit ?? 0),
      href: '/dashboard/orders',
      icon: TrendingUp,
      tint: 'bg-emerald-50 text-emerald-600',
    },
  ]

  const quickLinks = [
    { href: '/dashboard/materials', label: 'Raw material' },
    { href: '/dashboard/products', label: 'Finished product' },
    { href: '/dashboard/orders/new', label: 'New order' },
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

      {lowStockItems.length > 0 && (
        <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" strokeWidth={2} />
          <div>
            <h2 className="text-sm font-medium text-amber-800">Low stock</h2>
            <ul className="mt-1.5 space-y-1 text-sm text-amber-700">
              {lowStockItems.map((item) => (
                <li key={item.id}>
                  {item.name} — {item.stock_quantity} left (reorder at {item.reorder_threshold})
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {quickLinks.map((link, i) => (
          <Link
            key={link.href + link.label}
            href={link.href}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              i === 0
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Plus size={15} strokeWidth={2.5} />
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
