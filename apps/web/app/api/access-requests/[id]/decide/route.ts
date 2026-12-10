/**
 * app/api/access-requests/[id]/decide/route.ts — Admin setujui/tolak permintaan akses
 * Sumber: docs/design/11-api.md
 *
 * POST /api/access-requests/[id]/decide  → { decision: 'approve'|'reject', role?: string }
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role } = session.user
  if (role !== 'admin') {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Hanya Admin.' } }, { status: 403 })
  }

  const { id } = await params

  let body: { decision?: string; role?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 })
  }

  if (!body.decision || !['approve', 'reject'].includes(body.decision)) {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_DECISION', message: 'decision harus approve atau reject.' } }, { status: 400 })
  }

  const res = await gasRequest('accessRequests.decide', {
    requester_email: email,
    request_id: id,
    decision: body.decision,
    role: body.role ?? 'member',
  })

  return NextResponse.json(res, { status: res.ok ? 200 : 400 })
}
