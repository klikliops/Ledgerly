import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [{ count: materialsCount }, { count: productsCount }, { data: profitSummary }] =
    await Promise.all([
      supabase.from('raw_materials').select('id', { count: 'exact', head: true }),
      supabase.from('finished_products').select('id', { count: 'exact', head: true }),
      supabase
        .from('v_user_profit_summary')
        .select('total_revenue, total_gross_profit, completed_orders')
        .eq('user_id', user!.id)
        .maybeSingle(),
    ])

  const stats = [
    { label: 'Raw materials', value: materialsCount ?? 0 },
    { label: 'Finished products', value: productsCount ?? 0 },
    { label: 'Completed orders', value: profitSummary?.completed_orders ?? 0 },
    {
      label: 'Gross profit',
      value: `$${(profitSummary?.total_gross_profit ?? 0).toFixed(2)}`,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">{stat.label}</p>
          <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
        </div>
      ))}
    </div>
  )
}
