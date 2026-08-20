import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { hasActiveAccess } from '@/lib/access'

const DASHBOARD_PREFIX = '/dashboard'
const ADMIN_PREFIX = '/admin'
const LOGIN_PATH = '/login'
const TRIAL_EXPIRED_PATH = '/trial-expired'

export async function middleware(request: NextRequest) {
  const { supabaseResponse, supabase, user } = await updateSession(request)
  const { pathname } = request.nextUrl

  const isDashboardRoute = pathname.startsWith(DASHBOARD_PREFIX)
  const isAdminRoute = pathname.startsWith(ADMIN_PREFIX)

  if (!isDashboardRoute && !isAdminRoute) {
    return supabaseResponse
  }

  // Not signed in -> bounce to /login, remembering where they were headed.
  if (!user) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = LOGIN_PATH
    redirectUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, subscription_status, trial_ends_at')
    .eq('id', user.id)
    .single()

  // Profile row missing (e.g. trigger race right after signup) — fail closed
  // by sending them to login rather than letting them through unauthorized.
  if (!profile) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = LOGIN_PATH
    return NextResponse.redirect(redirectUrl)
  }

  // /admin/* — role gate only, no trial/subscription check.
  if (isAdminRoute && profile.role !== 'admin') {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = DASHBOARD_PREFIX
    return NextResponse.redirect(redirectUrl)
  }

  // /dashboard/* — trial/subscription gate. Admins are exempt (they manage
  // the platform from /admin, not the tenant workspace).
  if (isDashboardRoute && profile.role !== 'admin') {
    const access = hasActiveAccess(profile)
    if (!access && pathname !== TRIAL_EXPIRED_PATH) {
      const redirectUrl = request.nextUrl.clone()
      redirectUrl.pathname = TRIAL_EXPIRED_PATH
      return NextResponse.redirect(redirectUrl)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
