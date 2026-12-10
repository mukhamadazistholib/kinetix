/**
 * app/api/tasks/route.ts — GET daftar tugas, POST buat tugas baru
 * Sumber: docs/design/11-api.md, docs/design/07-peran-hak-akses.md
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

  // Lead dan Admin bisa lihat semua tugas, Member hanya milik sendiri
  const action = can(role, 'Tasks', 'read', { owner_email: 'other@x.id' }, { email, role })
    ? 'tasks.listAll'
    : 'tasks.list'

  const payload = action === 'tasks.listAll'
    ? { requester_email: email }
    : { owner_email: email }

  const res = await gasRequest(action, payload)
  return NextResponse.json(res, { status: res.ok ? 200 : 500 })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role } = session.user
  if (!can(role, 'Tasks', 'create', null, { email, role })) {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Tidak diizinkan.' } }, { status: 403 })
  }

  let body: { title?: string; status?: string; priority?: string; due_date?: string; tags?: string; assignee_email?: string }
  try { body = await req.json() }
  catch { return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 }) }

  if (!body.title?.trim()) {
    return NextResponse.json({ ok: false, error: { code: 'MISSING_FIELD', message: 'title wajib diisi.' } }, { status: 400 })
  }

  // owner_email selalu dari sesi — bukan dari input pengguna
  const res = await gasRequest('tasks.create', {
    owner_email: email,
    created_by: email,
    title: body.title.trim(),
    status: body.status ?? 'todo',
    priority: body.priority ?? 'med',
    due_date: body.due_date ?? '',
    tags: body.tags ?? '',
    assignee_email: body.assignee_email ?? '',
  })

  return NextResponse.json(res, { status: res.ok ? 201 : 400 })
}
