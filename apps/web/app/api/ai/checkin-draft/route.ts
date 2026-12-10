/**
 * app/api/ai/checkin-draft/route.ts — Smart check-in AI
 * Sumber: docs/design/09-ai-assistant.md (A-05, bagian 9.8)
 *
 * POST /api/ai/checkin-draft
 * Input:  tidak ada (data diambil dari GAS sesuai hak akses pengguna)
 * Output: { done[], plan[], blockers[], sources[], aiAssisted }
 * Jika AI gagal atau belum dikonfigurasi: kembalikan fallback berbasis aturan.
 */

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'
import { runAi } from '@/lib/ai/runner'
import { buildCheckinDraftPrompt } from '@/lib/ai/prompts'
import type { TaskSummary, CheckinSummary } from '@/lib/ai/prompts'

interface CheckinDraftOutput {
  done: string[]
  plan: string[]
  blockers: string[]
  sources: Array<{ type: string; title: string }>
}

function isValidCheckinDraft(data: unknown): data is CheckinDraftOutput {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>
  return (
    Array.isArray(d.done) &&
    Array.isArray(d.plan) &&
    Array.isArray(d.blockers) &&
    Array.isArray(d.sources)
  )
}

export async function POST() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email } = session.user

  // Cek kebijakan AI workspace
  const policyRes = await gasRequest<{ value: string }>('settings.get', { key: 'ai_policy_enabled' })
  if (policyRes.ok && policyRes.data?.value === 'false') {
    return NextResponse.json({ ok: false, error: { code: 'AI_DISABLED_BY_POLICY', message: 'AI dinonaktifkan oleh admin workspace.' } }, { status: 403 })
  }

  // Ambil data tugas dan check-in milik pengguna (sudah disaring hak akses di GAS)
  const [tasksRes, checkinsRes] = await Promise.all([
    gasRequest<TaskSummary[]>('tasks.list', { owner_email: email }),
    gasRequest<CheckinSummary[]>('checkins.list', { owner_email: email }),
  ])

  const tasks = tasksRes.data ?? []
  const checkins = (checkinsRes.data ?? [])
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  const todayDate = new Date().toISOString().slice(0, 10)

  // Fallback: jika AI tidak tersedia, buat draf sederhana dari data
  const fallback: CheckinDraftOutput = {
    done: checkins[0]?.done ? [checkins[0].done] : [],
    plan: tasks
      .filter((t) => t.status === 'todo' || t.status === 'doing')
      .slice(0, 3)
      .map((t) => t.title),
    blockers: tasks
      .filter((t) => t.status === 'review' && t.priority === 'high')
      .slice(0, 2)
      .map((t) => t.title),
    sources: [],
  }

  const userMessages = [
    {
      role: 'user' as const,
      content: buildCheckinDraftPrompt(tasks, checkins, todayDate),
    },
  ]

  const result = await runAi<CheckinDraftOutput>({
    userEmail: email,
    feature: 'checkin-draft',
    messages: userMessages,
    schema: isValidCheckinDraft,
    fallback,
  })

  return NextResponse.json({ ok: true, data: result })
}
