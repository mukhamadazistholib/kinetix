/**
 * app/api/tasks/[id]/route.ts — PATCH update tugas, DELETE hapus tugas
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { id } = await params
  let body: Record<string, string>
  try { body = await req.json() }
  catch { return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 }) }

  const res = await gasRequest('tasks.update', {
    requester_email: session.user.email,
    id,
    updates: body,
  })

  return NextResponse.json(res, { status: res.ok ? 200 : 400 })
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { id } = await params
  const res = await gasRequest('tasks.delete', { requester_email: session.user.email, id })
  return NextResponse.json(res, { status: res.ok ? 200 : 400 })
}
