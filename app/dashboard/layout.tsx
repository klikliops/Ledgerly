import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NavLink } from '@/components/nav-link'
import { signOut } from './actions'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('email')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 sm:flex">
        <Link href="/dashboard" className="mb-8 flex items-center gap-2 px-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-sm font-semibold text-white">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">Shipyard</span>
        </Link>
        <nav className="space-y-1">
          <NavLink href="/dashboard" icon="overview">
            Overview
          </NavLink>
          <NavLink href="/dashboard/works" icon="works">
            Works
          </NavLink>
        </nav>

        <div className="mt-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="truncate text-xs font-medium text-slate-700">{profile.email}</p>
          <form action={signOut} className="mt-2">
            <button className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900">
              <LogOut size={13} strokeWidth={2} />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 sm:hidden">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-white">
              S
            </span>
            <span className="text-sm font-semibold">Shipyard</span>
          </Link>
          <form action={signOut}>
            <button className="text-xs text-slate-500 hover:text-slate-900">Sign out</button>
          </form>
        </header>
        <main className="flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  )
}
