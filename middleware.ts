import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

const DASHBOARD_PREFIX = '/dashboard'
const LOGIN_PATH = '/login'

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const { pathname } = request.nextUrl

  if (!pathname.startsWith(DASHBOARD_PREFIX)) {
    return supabaseResponse
  }

  // Not signed in -> bounce to /login, remembering where they were headed.
  // There's exactly one account (the owner's), created via the Supabase
  // dashboard — any authenticated session is by definition the owner, so no
  // role/subscription check is needed here.
  if (!user) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = LOGIN_PATH
    redirectUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
