/**
 * lib/ai/openai-compat.ts — Adapter untuk provider kompatibel OpenAI
 * Mendukung: Groq, OpenRouter, dan provider lain yang pakai format chat/completions
 * Sumber: docs/design/09-ai-assistant.md
 *
 * JANGAN simpan apiKey di log atau variabel global.
 */

import type { LLMProvider, ProviderConfig, ChatMessage } from './types'

export const openaiCompatAdapter: LLMProvider = {
  id: 'openai-compat',

  async chat(cfg: ProviderConfig, messages: ChatMessage[], opts = {}) {
    const { json = false, temperature = 0.3, timeoutMs = 25_000 } = opts

    const systemInstructions = json
      ? 'Respond ONLY with valid JSON matching the requested schema. No markdown, no prose.'
      : undefined

    const finalMessages: ChatMessage[] = systemInstructions
      ? [{ role: 'system', content: systemInstructions }, ...messages]
      : messages

    let res: Response
    try {
      res = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: finalMessages,
          temperature,
          ...(json ? { response_format: { type: 'json_object' } } : {}),
        }),
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error'
      if (message.includes('timeout') || message.includes('abort')) {
        throw Object.assign(new Error('Request timed out'), { code: 'AI_TIMEOUT' })
      }
      throw Object.assign(new Error(message), { code: 'AI_PROVIDER_ERROR' })
    }

    if (res.status === 401 || res.status === 403) {
      throw Object.assign(new Error('API key tidak valid atau tidak punya akses.'), { code: 'AI_KEY_INVALID' })
    }
    if (res.status === 429) {
      throw Object.assign(new Error('Batas pemakaian tercapai. Coba lagi nanti.'), { code: 'AI_RATE_LIMITED' })
    }
    if (!res.ok) {
      throw Object.assign(new Error(`Provider error: HTTP ${res.status}`), { code: 'AI_PROVIDER_ERROR' })
    }

    let data: { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } }
    try {
      data = await res.json()
    } catch {
      throw Object.assign(new Error('Respons bukan JSON valid.'), { code: 'AI_BAD_OUTPUT' })
    }

    const text = data.choices?.[0]?.message?.content ?? ''
    if (!text) {
      throw Object.assign(new Error('Model mengembalikan teks kosong.'), { code: 'AI_BAD_OUTPUT' })
    }

    return {
      text,
      usage: {
        input: data.usage?.prompt_tokens,
        output: data.usage?.completion_tokens,
      },
    }
  },

  async test(cfg: ProviderConfig) {
    try {
      await openaiCompatAdapter.chat(
        cfg,
        [{ role: 'user', content: 'Reply with the word "ok" only.' }],
        { timeoutMs: 10_000, temperature: 0 }
      )
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Koneksi gagal.' }
    }
  },
}
