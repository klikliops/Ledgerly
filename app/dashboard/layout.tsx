import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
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
      <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white px-4 py-6 sm:block">
        <Link href="/dashboard" className="mb-8 block px-2 text-lg font-semibold tracking-tight">
          Ledgerly
        </Link>
        <nav className="space-y-1">
          <NavLink href="/dashboard">Overview</NavLink>
          <NavLink href="/dashboard/materials">Raw materials</NavLink>
          <NavLink href="/dashboard/products">Finished products</NavLink>
          <NavLink href="/dashboard/orders">Orders</NavLink>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="text-sm font-semibold text-slate-900 sm:hidden">
              Ledgerly
            </Link>
            <div />
            <span className="text-sm text-slate-500">{profile.email}</span>
          </div>
          {access && profile.subscription_status === 'trialing' && (
            <p className="mt-2 text-sm text-amber-600">
              {daysLeft} day{daysLeft === 1 ? '' : 's'} left in your free trial.
            </p>
          )}
        </header>
        <main className="flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  )
}
