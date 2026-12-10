/**
 * app/api/onboarding/step/route.ts — Simpan progres onboarding
 * Sumber: docs/design/06-arsitektur.md (bagian 8)
 *
 * POST /api/onboarding/step  → { step: string, done: boolean }
 * Menyimpan flag onboarding_done ke GAS saat semua langkah selesai.
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'

const ADMIN_STEPS = ['workspace', 'invite', 'ai', 'task', 'checkin'] as const
const MEMBER_STEPS = ['profile', 'tour', 'ai'] as const
type AdminStep = typeof ADMIN_STEPS[number]
type MemberStep = typeof MEMBER_STEPS[number]

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role } = session.user

  let body: { step?: string; completed_steps?: string[] }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 })
  }

  const validSteps: readonly string[] = role === 'admin' ? ADMIN_STEPS : MEMBER_STEPS
  if (body.step && !validSteps.includes(body.step)) {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_STEP', message: 'Langkah tidak valid.' } }, { status: 400 })
  }

  const completedSteps = body.completed_steps ?? (body.step ? [body.step] : [])
  const allDone = validSteps.every((s) => completedSteps.includes(s))

  if (allDone) {
    // Tandai onboarding selesai di GAS
    await gasRequest('users.update', {
      requester_email: email,
      target_email: email,
      updates: { onboarding_done: 'true' },
    })
  }

  return NextResponse.json({ ok: true, data: { allDone } })
}
