import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LayoutDashboard, Package, ShoppingBag, Receipt } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { hasActiveAccess, trialDaysRemaining } from '@/lib/access'
import { NavLink } from '@/components/nav-link'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('email, subscription_status, trial_ends_at')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  const access = hasActiveAccess(profile)
  const daysLeft = trialDaysRemaining(profile)

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 sm:flex">
        <Link href="/dashboard" className="mb-8 flex items-center gap-2 px-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-sm font-semibold text-white">
            L
          </span>
          <span className="text-lg font-semibold tracking-tight">Ledgerly</span>
        </Link>
        <nav className="space-y-1">
          <NavLink href="/dashboard" icon={LayoutDashboard}>
            Overview
          </NavLink>
          <NavLink href="/dashboard/materials" icon={Package}>
            Raw materials
          </NavLink>
          <NavLink href="/dashboard/products" icon={ShoppingBag}>
            Finished products
          </NavLink>
          <NavLink href="/dashboard/orders" icon={Receipt}>
            Orders
          </NavLink>
        </nav>

        <div className="mt-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="truncate text-xs font-medium text-slate-700">{profile.email}</p>
          {access && profile.subscription_status === 'trialing' ? (
            <p className="mt-1 text-xs text-amber-600">
              {daysLeft} day{daysLeft === 1 ? '' : 's'} left in trial
            </p>
          ) : (
            <p className="mt-1 text-xs capitalize text-slate-400">{profile.subscription_status}</p>
          )}
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 sm:hidden">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-white">
              L
            </span>
            <span className="text-sm font-semibold">Ledgerly</span>
          </Link>
          <span className="text-xs text-slate-500">{profile.email}</span>
        </header>
        <main className="flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  )
}
