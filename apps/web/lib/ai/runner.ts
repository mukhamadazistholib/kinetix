/**
 * lib/ai/runner.ts — Jalankan permintaan AI dengan validasi output + fallback
 * Sumber: docs/design/09-ai-assistant.md (bagian 9.6, 9.7)
 *
 * Aturan:
 * - Ambil key dari GAS, dekripsi di server, kirim ke provider.
 * - Validasi keluaran terhadap skema sebelum dikembalikan.
 * - Jika gagal, kembalikan fallback berbasis aturan (bukan error mentah).
 * - Catat pemakaian ke AIUsage tanpa isi prompt.
 */

import { gasRequest } from '@/lib/gas'
import { decryptApiKey, getAdapter, buildProviderConfig } from '@/lib/ai'
import type { ChatMessage } from '@/lib/ai/types'

export interface AiRunOptions {
  userEmail: string
  feature: string
  messages: ChatMessage[]
  schema: (data: unknown) => boolean   // validator sederhana
  fallback: unknown                     // dikembalikan saat AI gagal
}

export interface AiRunResult<T> {
  data: T
  aiAssisted: boolean
  error?: string
}

export async function runAi<T>(opts: AiRunOptions): Promise<AiRunResult<T>> {
  const { userEmail, feature, messages, schema, fallback } = opts

  // 1. Ambil key terenkripsi dari GAS
  const cipherRes = await gasRequest<{ cipher: string }>('ai.getCipher', { requester_email: userEmail })
  if (!cipherRes.ok || !cipherRes.data?.cipher) {
    return { data: fallback as T, aiAssisted: false, error: 'AI_NOT_CONFIGURED' }
  }

  // 2. Ambil pengaturan provider
  const [providerRes, modelRes, baseUrlRes] = await Promise.all([
    gasRequest<{ value: string }>('settings.get', { key: `ai:${userEmail}:provider` }),
    gasRequest<{ value: string }>('settings.get', { key: `ai:${userEmail}:model` }),
    gasRequest<{ value: string }>('settings.get', { key: `ai:${userEmail}:baseUrl` }),
  ])

  const providerId = providerRes.data?.value
  if (!providerId) {
    return { data: fallback as T, aiAssisted: false, error: 'AI_NOT_CONFIGURED' }
  }

  const adapter = getAdapter(providerId)
  if (!adapter) {
    return { data: fallback as T, aiAssisted: false, error: 'AI_NOT_CONFIGURED' }
  }

  // 3. Dekripsi key — hanya di server
  let apiKey: string
  try {
    apiKey = await decryptApiKey(cipherRes.data.cipher)
  } catch {
    return { data: fallback as T, aiAssisted: false, error: 'AI_KEY_INVALID' }
  }

  const cfg = buildProviderConfig(providerId, apiKey, modelRes.data?.value, baseUrlRes.data?.value)

  // 4. Panggil provider
  const startMs = Date.now()
  let text = ''
  let inputTokens = 0
  let outputTokens = 0
  let callStatus = 'ok'

  try {
    const result = await adapter.chat(cfg, messages, { json: true, temperature: 0.3 })
    text = result.text
    inputTokens = result.usage?.input ?? 0
    outputTokens = result.usage?.output ?? 0
  } catch (err: unknown) {
    const code = (err as { code?: string }).code ?? 'AI_PROVIDER_ERROR'
    callStatus = code

    // Catat kegagalan tanpa isi prompt
    await logUsage(userEmail, feature, providerId, cfg.model, 0, 0, Date.now() - startMs, code)
    return { data: fallback as T, aiAssisted: false, error: code }
  }

  const latencyMs = Date.now() - startMs

  // 5. Parse dan validasi JSON output
  let parsed: unknown
  try {
    // Bersihkan markdown code fence jika ada (beberapa model menambahkannya)
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
    parsed = JSON.parse(cleaned)
  } catch {
    await logUsage(userEmail, feature, providerId, cfg.model, inputTokens, outputTokens, latencyMs, 'AI_BAD_OUTPUT')
    return { data: fallback as T, aiAssisted: false, error: 'AI_BAD_OUTPUT' }
  }

  if (!schema(parsed)) {
    await logUsage(userEmail, feature, providerId, cfg.model, inputTokens, outputTokens, latencyMs, 'AI_BAD_OUTPUT')
    return { data: fallback as T, aiAssisted: false, error: 'AI_BAD_OUTPUT' }
  }

  // 6. Catat pemakaian (tanpa isi)
  await logUsage(userEmail, feature, providerId, cfg.model, inputTokens, outputTokens, latencyMs, 'ok')

  return { data: parsed as T, aiAssisted: true }
}

async function logUsage(
  userEmail: string,
  feature: string,
  provider: string,
  model: string,
  inputTokens: number,
  outputTokens: number,
  latencyMs: number,
  status: string
) {
  // Fire-and-forget — tidak memblokir respons ke pengguna
  gasRequest('usage.log', {
    user_id: userEmail,
    feature,
    provider,
    model,
    input_tokens_est: inputTokens,
    output_tokens_est: outputTokens,
    latency_ms: latencyMs,
    status,
  }).catch(() => { /* gagal log tidak boleh merusak respons */ })
}
