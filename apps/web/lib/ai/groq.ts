/**
 * lib/ai/groq.ts — Adapter Groq
 * Groq kompatibel dengan format OpenAI.
 * Sumber: docs/design/09-ai-assistant.md
 *
 * CATATAN: Kebijakan data Groq belum diverifikasi secara resmi (Desember 2026).
 * Periksa https://groq.com/privacy sebelum rilis produksi.
 */

import { openaiCompatAdapter } from './openai-compat'
import type { LLMProvider, ProviderConfig, ChatMessage } from './types'

export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1'
export const GROQ_DEFAULT_MODEL = 'llama-3.3-70b-versatile'

export const groqAdapter: LLMProvider = {
  id: 'groq',

  async chat(cfg: ProviderConfig, messages: ChatMessage[], opts = {}) {
    return openaiCompatAdapter.chat(
      { ...cfg, baseUrl: cfg.baseUrl || GROQ_BASE_URL },
      messages,
      opts
    )
  },

  async test(cfg: ProviderConfig) {
    return openaiCompatAdapter.test({ ...cfg, baseUrl: cfg.baseUrl || GROQ_BASE_URL })
  },
}
