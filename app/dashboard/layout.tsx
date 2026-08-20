import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { hasActiveAccess, trialDaysRemaining } from '@/lib/access'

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
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Ledgerly</span>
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
  )
}
