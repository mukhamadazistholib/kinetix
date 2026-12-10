/**
 * app/api/me/route.ts — Profil pengguna yang sedang login
 * Sumber: docs/design/11-api.md
 *
 * GET /api/me → { ok: true, data: { id, email, name, role, status, onboardingDone } }
 * Dipakai oleh semua halaman untuk mengetahui peran dan status pengguna.
 */

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getUser } from '@/lib/gas'

export async function GET() {
  const session = await auth()

  if (!session?.user?.email) {
    return NextResponse.json(
      { ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } },
      { status: 401 }
    )
  }

  // Ambil data segar dari GAS (bukan hanya dari JWT) untuk status terkini
  const user = await getUser(session.user.email)

  if (!user) {
    return NextResponse.json(
      { ok: false, error: { code: 'USER_NOT_FOUND', message: 'Akun tidak ditemukan.' } },
      { status: 404 }
    )
  }

  if (user.status === 'suspended' || user.status === 'removed') {
    return NextResponse.json(
      { ok: false, error: { code: 'ACCOUNT_INACTIVE', message: 'Akun tidak aktif.' } },
      { status: 403 }
    )
  }

  return NextResponse.json({
    ok: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      onboardingDone: user.onboardingDone,
    },
  })
}
