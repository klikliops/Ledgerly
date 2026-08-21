'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, ShoppingBag, Receipt } from 'lucide-react'
import type { ReactNode } from 'react'

const icons = {
  overview: LayoutDashboard,
  materials: Package,
  products: ShoppingBag,
  orders: Receipt,
} as const

export function NavLink({
  href,
  icon,
  children,
}: {
  href: string
  icon: keyof typeof icons
  children: ReactNode
}) {
  const pathname = usePathname()
  const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href)
  const Icon = icons[icon]

  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon size={17} strokeWidth={2} className={active ? 'text-white' : 'text-slate-400'} />
      {children}
    </Link>
  )
}
