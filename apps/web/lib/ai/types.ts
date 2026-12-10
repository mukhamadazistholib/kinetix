/**
 * lib/ai/types.ts — Interface adapter AI provider
 * Sumber: docs/design/09-ai-assistant.md
 *
 * Semua provider AI diakses lewat interface ini sehingga provider bisa diganti
 * tanpa mengubah kode fitur (Smart check-in, Daily Brief, dsb.)
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ProviderConfig {
  id: string
  label: string
  baseUrl: string
  model: string
  apiKey: string
}

export interface LLMProvider {
  id: string
  /**
   * Kirim pesan ke model dan kembalikan teks jawaban.
   * @param opts.json  - Minta keluaran JSON (tambahkan instruksi ke prompt)
   * @param opts.temperature - 0–1, default 0.3 untuk tugas terstruktur
   * @param opts.timeoutMs   - batas waktu, default 25000
   */
  chat(
    cfg: ProviderConfig,
    messages: ChatMessage[],
    opts?: { json?: boolean; temperature?: number; timeoutMs?: number }
  ): Promise<{ text: string; usage?: { input?: number; output?: number } }>

  /** Uji koneksi dengan mengirim pesan kecil. */
  test(cfg: ProviderConfig): Promise<{ ok: boolean; error?: string }>
}

/** Kode galat AI yang dipakai di route handler dan UI */
export type AiErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'AI_DISABLED_BY_POLICY'
  | 'AI_KEY_INVALID'
  | 'AI_RATE_LIMITED'
  | 'AI_TIMEOUT'
  | 'AI_BAD_OUTPUT'
  | 'AI_PROVIDER_ERROR'
