/**
 * app/api/ai/brief/route.ts — Daily Brief AI
 * Sumber: docs/design/09-ai-assistant.md (A-06, bagian 9.8)
 *
 * POST /api/ai/brief
 * Output: { priorities[3]{title, reason}, warnings[], aiAssisted }
 * Jika AI gagal: fallback berdasarkan prioritas dan tenggat.
 */

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'
import { runAi } from '@/lib/ai/runner'
import { buildDailyBriefPrompt } from '@/lib/ai/prompts'
import type { TaskSummary } from '@/lib/ai/prompts'

interface DailyBriefOutput {
  priorities: Array<{ title: string; reason: string }>
  warnings: string[]
}

function isValidDailyBrief(data: unknown): data is DailyBriefOutput {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>
  return (
    Array.isArray(d.priorities) &&
    d.priorities.every(
      (p) => typeof p === 'object' && p !== null &&
        typeof (p as Record<string, unknown>).title === 'string' &&
        typeof (p as Record<string, unknown>).reason === 'string'
    ) &&
    Array.isArray(d.warnings)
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

  const tasksRes = await gasRequest<TaskSummary[]>('tasks.list', { owner_email: email })
  const tasks = tasksRes.data ?? []
  const todayDate = new Date().toISOString().slice(0, 10)
  const today = new Date(todayDate)

  // Fallback: 3 tugas prioritas tinggi atau mendekati tenggat
  const sorted = [...tasks]
    .filter((t) => t.status !== 'done')
    .sort((a, b) => {
      const priorityScore = { high: 0, med: 1, low: 2 }
      const pa = priorityScore[a.priority] ?? 2
      const pb = priorityScore[b.priority] ?? 2
      if (pa !== pb) return pa - pb
      if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date)
      if (a.due_date) return -1
      if (b.due_date) return 1
      return 0
    })
    .slice(0, 3)

  const fallback: DailyBriefOutput = {
    priorities: sorted.map((t) => ({
      title: t.title,
      reason: t.priority === 'high' ? 'Prioritas tinggi' : t.due_date ? `Tenggat: ${t.due_date}` : 'Belum dimulai',
    })),
    warnings: tasks
      .filter((t) => {
        if (!t.due_date || t.status === 'done') return false
        const diff = (new Date(t.due_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        return diff < 0
      })
      .map((t) => `"${t.title}" sudah melewati tenggat`),
  }

  const userMessages = [
    { role: 'user' as const, content: buildDailyBriefPrompt(tasks, todayDate) },
  ]

  const result = await runAi<DailyBriefOutput>({
    userEmail: email,
    feature: 'daily-brief',
    messages: userMessages,
    schema: isValidDailyBrief,
    fallback,
  })

  return NextResponse.json({ ok: true, data: result })
}
