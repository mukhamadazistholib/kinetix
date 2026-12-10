/**
 * app/api/ai/policy/route.ts — GET/PUT kebijakan AI workspace (Admin only)
 * Sumber: docs/design/09-ai-assistant.md
 *
 * GET  /api/ai/policy → kebijakan AI workspace (semua peran bisa baca)
 * PUT  /api/ai/policy → ubah kebijakan (Admin only)
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'
import { can } from '@/lib/authz'

const POLICY_KEYS = ['ai_policy_enabled', 'ai_policy_allow_personal_key', 'ai_policy_allowed_providers', 'ai_policy_daily_limit']

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const results = await Promise.all(
    POLICY_KEYS.map((key) => gasRequest<{ value: string }>('settings.get', { key }))
  )

  const policy: Record<string, string> = {}
  POLICY_KEYS.forEach((key, i) => {
    policy[key] = results[i].data?.value ?? ''
  })

  return NextResponse.json({ ok: true, data: policy })
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role } = session.user
  if (!can(role, 'AIPolicy', 'update', null, { email, role })) {
    return NextResponse.json({ ok: false, error: { code: 'FORBIDDEN', message: 'Hanya Admin yang bisa mengubah kebijakan AI.' } }, { status: 403 })
  }

  let body: Record<string, string>
  try { body = await req.json() }
  catch { return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 }) }

  // Hanya izinkan field yang dikenal
  const updates = Object.entries(body).filter(([key]) => POLICY_KEYS.includes(key))
  if (updates.length === 0) {
    return NextResponse.json({ ok: false, error: { code: 'MISSING_FIELD', message: 'Tidak ada field yang dikenal.' } }, { status: 400 })
  }

  for (const [key, value] of updates) {
    await gasRequest('settings.set', { requester_email: email, key, value: String(value) })
  }

  return NextResponse.json({ ok: true })
}
