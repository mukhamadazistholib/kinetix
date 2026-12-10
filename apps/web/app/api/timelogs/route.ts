/**
 * app/api/timelogs/route.ts — GET catatan waktu, POST mulai/simpan sesi waktu
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const res = await gasRequest('timelogs.list', { owner_email: session.user.email })
  return NextResponse.json(res, { status: res.ok ? 200 : 500 })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  let body: { task_id?: string; start?: string; end?: string; minutes?: number }
  try { body = await req.json() }
  catch { return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 }) }

  if (!body.start) {
    return NextResponse.json({ ok: false, error: { code: 'MISSING_FIELD', message: 'start wajib diisi.' } }, { status: 400 })
  }

  const res = await gasRequest('timelogs.create', {
    owner_email: session.user.email,
    task_id: body.task_id ?? '',
    start: body.start,
    end: body.end ?? '',
    minutes: body.minutes ?? 0,
  })

  return NextResponse.json(res, { status: res.ok ? 201 : 400 })
}
