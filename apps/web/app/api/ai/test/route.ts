/**
 * app/api/ai/test/route.ts — Uji koneksi provider AI
 * Sumber: docs/design/09-ai-assistant.md
 *
 * POST /api/ai/test → { ok: true } atau { ok: false, error: { code, message } }
 * Mengirim pesan kecil ke provider untuk memverifikasi koneksi.
 */

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { gasRequest } from '@/lib/gas'
import { decryptApiKey, getAdapter, buildProviderConfig, PROVIDERS } from '@/lib/ai'

export async function POST() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Belum login.' } }, { status: 401 })
  }

  const { email } = session.user

  // Ambil pengaturan
  const [providerRes, modelRes, baseUrlRes, cipherRes] = await Promise.all([
    gasRequest<{ value: string }>('settings.get', { key: `ai:${email}:provider` }),
    gasRequest<{ value: string }>('settings.get', { key: `ai:${email}:model` }),
    gasRequest<{ value: string }>('settings.get', { key: `ai:${email}:baseUrl` }),
    gasRequest<{ cipher: string }>('ai.getCipher', { requester_email: email }),
  ])

  if (!cipherRes.ok || !cipherRes.data?.cipher) {
    return NextResponse.json({ ok: false, error: { code: 'AI_NOT_CONFIGURED', message: 'API key belum diatur.' } }, { status: 400 })
  }

  const providerId = providerRes.data?.value
  if (!providerId || !PROVIDERS[providerId]) {
    return NextResponse.json({ ok: false, error: { code: 'AI_NOT_CONFIGURED', message: 'Provider belum dipilih.' } }, { status: 400 })
  }

  // Dekripsi key — hanya di server, tidak pernah ke browser
  let apiKey: string
  try {
    apiKey = await decryptApiKey(cipherRes.data.cipher)
  } catch {
    return NextResponse.json({ ok: false, error: { code: 'AI_KEY_INVALID', message: 'Gagal membaca key. Coba simpan ulang.' } }, { status: 400 })
  }

  const adapter = getAdapter(providerId)
  if (!adapter) {
    return NextResponse.json({ ok: false, error: { code: 'AI_PROVIDER_ERROR', message: 'Adapter provider tidak ditemukan.' } }, { status: 400 })
  }

  const cfg = buildProviderConfig(
    providerId,
    apiKey,
    modelRes.data?.value,
    baseUrlRes.data?.value
  )

  const result = await adapter.test(cfg)

  if (result.ok) {
    return NextResponse.json({ ok: true, data: { message: 'Tersambung.' } })
  } else {
    return NextResponse.json({ ok: false, error: { code: 'AI_KEY_INVALID', message: result.error ?? 'Koneksi gagal.' } }, { status: 400 })
  }
}
