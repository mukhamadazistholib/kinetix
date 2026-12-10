/**
 * app/api/settings/route.ts — GET dan PATCH pengaturan workspace
 * Sumber: docs/design/11-api.md
 *
 * GET  /api/settings          → semua setting (semua peran)
 * PATCH /api/settings         → ubah setting (Admin only), body: { key, value }
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'
import { can } from '@/lib/authz'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const res = await gasRequest('settings.get', {})
  return NextResponse.json(res, { status: res.ok ? 200 : 500 })
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role } = session.user
  if (!can(role, 'Settings', 'update', null, { email, role })) {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Hanya Admin yang bisa mengubah pengaturan.' } }, { status: 403 })
  }

  let body: { key?: string; value?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 })
  }

  if (!body.key) {
    return NextResponse.json({ ok: false, error: { code: 'MISSING_FIELD', message: 'key wajib diisi.' } }, { status: 400 })
  }

  const res = await gasRequest('settings.set', {
    requester_email: email,
    key: body.key,
    value: body.value ?? '',
  })

  return NextResponse.json(res, { status: res.ok ? 200 : 400 })
}
