/**
 * middleware.ts — Proteksi rute global
 * Sumber: docs/design/06-arsitektur.md, docs/design/07-peran-hak-akses.md
 *
 * Rute yang dilindungi: semua path kecuali /login dan /api/auth
 * Rute publik: /login, /api/auth/*, halaman error
 */

import { auth } from '@/auth'
import { NextResponse } from 'next/server'
import type { NextAuthRequest } from 'next-auth'

const PUBLIC_PATHS = ['/login', '/api/auth', '/api/access-requests']

export default auth(function middleware(req: NextAuthRequest) {
  const { pathname } = req.nextUrl

  // Biarkan rute publik lewat
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p))
  if (isPublic) return NextResponse.next()

  // Tolak jika belum login
  if (!req.auth?.user?.email) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Tolak akun yang ditangguhkan atau dihapus
  const status = req.auth.user.status
  if (status === 'suspended' || status === 'removed') {
    return NextResponse.redirect(new URL('/login?error=suspended', req.url))
  }

  // Arahkan ke onboarding jika belum selesai (kecuali sudah di /onboarding atau /api)
  const { onboardingDone } = req.auth.user
  if (!onboardingDone && !pathname.startsWith('/onboarding') && !pathname.startsWith('/api')) {
    return NextResponse.redirect(new URL('/onboarding', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
