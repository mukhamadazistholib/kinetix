/**
 * app/api/ai/settings/route.ts — GET/PUT/DELETE pengaturan AI pribadi pengguna
 * Sumber: docs/design/09-ai-assistant.md, docs/design/11-api.md
 *
 * GET    /api/ai/settings → { provider, model, baseUrl, keyHint } (4 karakter terakhir key saja)
 * PUT    /api/ai/settings → simpan key baru (dienkripsi sebelum ke GAS)
 * DELETE /api/ai/settings → hapus key AI
 *
 * API key TIDAK PERNAH dikirim balik ke browser — hanya 4 karakter terakhir.
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'
import { encryptApiKey, PROVIDERS } from '@/lib/ai'

// Pengaturan AI disimpan di Settings sheet per pengguna
function settingKey(email: string, field: string) {
  return `ai:${email}:${field}`
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email } = session.user

  // Ambil metadata (provider, model, baseUrl) — bukan key
  const [providerRes, modelRes, baseUrlRes] = await Promise.all([
    gasRequest<{ value: string }>('settings.get', { key: settingKey(email, 'provider') }),
    gasRequest<{ value: string }>('settings.get', { key: settingKey(email, 'model') }),
    gasRequest<{ value: string }>('settings.get', { key: settingKey(email, 'baseUrl') }),
  ])

  // Cek apakah key sudah ada (hanya cek keberadaan, tidak ambil nilai)
  const cipherRes = await gasRequest<{ cipher: string }>('ai.getCipher', { requester_email: email })
  const hasKey = cipherRes.ok && !!cipherRes.data?.cipher

  // Ambil 4 karakter terakhir cipher sebagai hint (bukan plaintext key)
  let keyHint = ''
  if (hasKey && cipherRes.data?.cipher) {
    keyHint = '••••' + cipherRes.data.cipher.slice(-4)
  }

  return NextResponse.json({
    ok: true,
    data: {
      provider: providerRes.data?.value ?? '',
      model: modelRes.data?.value ?? '',
      baseUrl: baseUrlRes.data?.value ?? '',
      hasKey,
      keyHint,
    },
  })
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email, role } = session.user

  let body: { provider?: string; apiKey?: string; model?: string; baseUrl?: string }
  try { body = await req.json() }
  catch { return NextResponse.json({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } }, { status: 400 }) }

  // Validasi provider
  if (body.provider && !PROVIDERS[body.provider]) {
    return NextResponse.json({ ok: false, error: { code: 'INVALID_PROVIDER', message: 'Provider tidak dikenal.' } }, { status: 400 })
  }

  // Cek kebijakan workspace
  const policyRes = await gasRequest<{ value: string }>('settings.get', { key: 'ai_policy_enabled' })
  if (policyRes.ok && policyRes.data?.value === 'false') {
    return NextResponse.json({ ok: false, error: { code: 'AI_DISABLED_BY_POLICY', message: 'AI dinonaktifkan oleh admin workspace.' } }, { status: 403 })
  }

  // Enkripsi dan simpan key jika disediakan
  if (body.apiKey) {
    const cipher = await encryptApiKey(body.apiKey)
    const saveRes = await gasRequest('ai.saveKey', { requester_email: email, cipher })
    if (!saveRes.ok) {
      return NextResponse.json(saveRes, { status: 400 })
    }
  }

  // Simpan metadata
  const updates: Array<{ key: string; value: string }> = []
  if (body.provider !== undefined) updates.push({ key: settingKey(email, 'provider'), value: body.provider })
  if (body.model !== undefined) updates.push({ key: settingKey(email, 'model'), value: body.model })
  if (body.baseUrl !== undefined) updates.push({ key: settingKey(email, 'baseUrl'), value: body.baseUrl })

  for (const { key, value } of updates) {
    await gasRequest('settings.set', { requester_email: email, key, value })
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email } = session.user
  const res = await gasRequest('ai.deleteKey', { requester_email: email })
  return NextResponse.json(res, { status: res.ok ? 200 : 400 })
}
