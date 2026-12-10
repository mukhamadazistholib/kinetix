/**
 * app/api/access-requests/route.ts — POST buat permintaan akses, GET daftar (Admin)
 * Sumber: docs/design/11-api.md, docs/design/07-peran-hak-akses.md (alur 3)
 *
 * POST /api/access-requests  → email belum terdaftar minta akses
 * GET  /api/access-requests  → Admin melihat daftar permintaan
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'

export async function POST(req: NextRequest) {
  let body: { email?: string; name?: string; message?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 })
  }

  if (!body.email) {
    return NextResponse.json({ ok: false, error: { code: 'MISSING_FIELD', message: 'email wajib diisi.' } }, { status: 400 })
  }

  // Pesan error tidak membocorkan siapa saja anggota workspace
  const res = await gasRequest('accessRequests.create', {
    email: body.email,
    name: body.name ?? '',
    message: body.message ?? '',
  })

  return NextResponse.json(res, { status: res.ok ? 201 : 400 })
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role } = session.user
  if (role !== 'admin') {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Hanya Admin.' } }, { status: 403 })
  }

  const res = await gasRequest('accessRequests.list', { requester_email: email })
  return NextResponse.json(res, { status: res.ok ? 200 : 500 })
}
