import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  // Defense in depth — middleware already blocks this, but a layout should
  // never assume it was reached only through the expected route.
  if (profile?.role !== 'admin') redirect('/dashboard')

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
        <span className="font-semibold">Ledgerly Admin</span>
        <Link href="/admin" className="text-sm text-slate-300 hover:text-white">
          Entrepreneurs
        </Link>
      </header>
      <main className="flex-1 px-6 py-8">{children}</main>
    </div>
  )
}
