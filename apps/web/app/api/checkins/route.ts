/**
 * app/api/checkins/route.ts — GET check-in, POST buat check-in baru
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

  const { email, role } = session.user
  const isAll = can(role, 'Checkins', 'read', { owner_email: 'other@x.id' }, { email, role })

  const res = await gasRequest(
    isAll ? 'checkins.listAll' : 'checkins.list',
    isAll ? { requester_email: email } : { owner_email: email }
  )
  return NextResponse.json(res, { status: res.ok ? 200 : 500 })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  let body: { date?: string; plan?: string; blocker?: string; done?: string; shared?: boolean; ai_assisted?: boolean }
  try { body = await req.json() }
  catch { return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 }) }

  const today = new Date().toISOString().slice(0, 10)
  const res = await gasRequest('checkins.create', {
    owner_email: session.user.email,
    date: body.date ?? today,
    plan: body.plan ?? '',
    blocker: body.blocker ?? '',
    done: body.done ?? '',
    shared: body.shared ?? false,
    ai_assisted: body.ai_assisted ?? false,
  })

  return NextResponse.json(res, { status: res.ok ? 201 : 400 })
}
