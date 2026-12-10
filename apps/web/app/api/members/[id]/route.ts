/**
 * app/api/members/[id]/route.ts — PATCH ubah anggota, DELETE hapus anggota
 * Sumber: docs/design/11-api.md, docs/design/07-peran-hak-akses.md
 *
 * PATCH  /api/members/[id]  → ubah role / status (Admin only)
 * DELETE /api/members/[id]  → hapus anggota (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'
import { can } from '@/lib/authz'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role, status } = session.user
  if (status === 'suspended' || status === 'removed') {
    return NextResponse.json({ ok: false, error: { code: 'ACCOUNT_INACTIVE', message: 'Akun tidak aktif.' } }, { status: 403 })
  }

  if (!can(role, 'Members', 'update', null, { email, role })) {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Hanya Admin yang bisa mengubah anggota.' } }, { status: 403 })
  }

  const { id: targetId } = await params

  let body: { role?: string; status?: string; name?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 })
  }

  // Validasi role jika diisi
  if (body.role && !['member', 'lead', 'admin'].includes(body.role)) {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_ROLE', message: 'role harus member, lead, atau admin.' } }, { status: 400 })
  }

  // Handle suspend / remove sebagai aksi terpisah sesuai semantiknya
  if (body.status === 'suspended') {
    const res = await gasRequest('users.suspend', { requester_email: email, target_email: targetId })
    return NextResponse.json(res, { status: res.ok ? 200 : 400 })
  }

  if (body.status === 'removed') {
    const res = await gasRequest('users.remove', { requester_email: email, target_email: targetId })
    return NextResponse.json(res, { status: res.ok ? 200 : 400 })
  }

  // Update umum (role, name, language, dsb.)
  const updates: Record<string, string> = {}
  if (body.role) updates.role = body.role
  if (body.name) updates.name = body.name

  const res = await gasRequest('users.update', {
    requester_email: email,
    target_email: targetId,
    updates,
  })

  return NextResponse.json(res, { status: res.ok ? 200 : 400 })
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role, status } = session.user
  if (status === 'suspended' || status === 'removed') {
    return NextResponse.json({ ok: false, error: { code: 'ACCOUNT_INACTIVE', message: 'Akun tidak aktif.' } }, { status: 403 })
  }

  if (!can(role, 'Members', 'delete', null, { email, role })) {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Hanya Admin yang bisa menghapus anggota.' } }, { status: 403 })
  }

  const { id: targetId } = await params

  const res = await gasRequest('users.remove', { requester_email: email, target_email: targetId })
  return NextResponse.json(res, { status: res.ok ? 200 : 400 })
}
