/**
 * app/api/members/route.ts — GET semua anggota, POST undang anggota baru
 * Sumber: docs/design/11-api.md, docs/design/07-peran-hak-akses.md
 *
 * GET  /api/members          → daftar anggota (Lead: lihat. Admin: lihat semua field)
 * POST /api/members/invite   → undang anggota baru (Admin only)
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

  const { email, role, status } = session.user
  if (status === 'suspended' || status === 'removed') {
    return NextResponse.json({ ok: false, error: { code: 'ACCOUNT_INACTIVE', message: 'Akun tidak aktif.' } }, { status: 403 })
  }

  if (!can(role, 'Members', 'read', null, { email, role })) {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Tidak diizinkan.' } }, { status: 403 })
  }

  const res = await gasRequest('users.list', { requester_email: email })
  return NextResponse.json(res, { status: res.ok ? 200 : 500 })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role, status } = session.user
  if (status === 'suspended' || status === 'removed') {
    return NextResponse.json({ ok: false, error: { code: 'ACCOUNT_INACTIVE', message: 'Akun tidak aktif.' } }, { status: 403 })
  }

  if (!can(role, 'Members', 'create', null, { email, role })) {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Hanya Admin yang bisa mengundang anggota.' } }, { status: 403 })
  }

  let body: { email?: string; name?: string; role?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 })
  }

  if (!body.email || !body.role) {
    return NextResponse.json({ ok: false, error: { code: 'MISSING_FIELD', message: 'email dan role wajib diisi.' } }, { status: 400 })
  }

  if (!['member', 'lead', 'admin'].includes(body.role)) {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_ROLE', message: 'role harus member, lead, atau admin.' } }, { status: 400 })
  }

  const res = await gasRequest('users.invite', {
    requester_email: email,
    email: body.email,
    name: body.name ?? '',
    role: body.role,
  })

  return NextResponse.json(res, { status: res.ok ? 201 : 400 })
}
