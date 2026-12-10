/**
 * lib/ai/gemini.ts — Adapter Google Gemini (endpoint kompatibel OpenAI)
 * Sumber: docs/design/09-ai-assistant.md
 *
 * Gemini menyediakan endpoint kompatibel OpenAI di:
 * https://generativelanguage.googleapis.com/v1beta/openai/
 * sehingga kita bisa memakai adapter openai-compat dengan baseUrl khusus.
 *
 * CATATAN PRIVASI: Tier gratis Gemini bisa dipakai Google untuk melatih model.
 * Wajib ada pemberitahuan ke pengguna di UI (lihat docs/design/09-ai-assistant.md).
 */

import { openaiCompatAdapter } from './openai-compat'
import type { LLMProvider, ProviderConfig, ChatMessage } from './types'

export const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai'
export const GEMINI_DEFAULT_MODEL = 'gemini-2.0-flash'

export const geminiAdapter: LLMProvider = {
  id: 'gemini',

  async chat(cfg: ProviderConfig, messages: ChatMessage[], opts = {}) {
    return openaiCompatAdapter.chat(
      { ...cfg, baseUrl: cfg.baseUrl || GEMINI_BASE_URL },
      messages,
      opts
    )
  },

  async test(cfg: ProviderConfig) {
    return openaiCompatAdapter.test({ ...cfg, baseUrl: cfg.baseUrl || GEMINI_BASE_URL })
  },
}
