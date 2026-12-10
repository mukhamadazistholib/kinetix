/**
 * lib/ai/index.ts — Registry provider + enkripsi/dekripsi API key
 * Sumber: docs/design/09-ai-assistant.md
 *
 * Aturan keamanan:
 * - API key TIDAK PERNAH dikirim ke browser.
 * - Enkripsi AES-256-GCM dengan AI_ENCRYPTION_KEY (32 byte base64).
 * - Dekripsi hanya di server, tepat sebelum memanggil provider.
 * - JANGAN log apiKey atau cipher.
 */

import { geminiAdapter, GEMINI_BASE_URL, GEMINI_DEFAULT_MODEL } from './gemini'
import { groqAdapter, GROQ_BASE_URL, GROQ_DEFAULT_MODEL } from './groq'
import { openaiCompatAdapter } from './openai-compat'
import type { LLMProvider, ProviderConfig } from './types'

// ── Registry provider ─────────────────────────────────────────────────────────

export const PROVIDERS: Record<string, { adapter: LLMProvider; defaultBaseUrl: string; defaultModel: string; label: string }> = {
  gemini: {
    adapter: geminiAdapter,
    defaultBaseUrl: GEMINI_BASE_URL,
    defaultModel: GEMINI_DEFAULT_MODEL,
    label: 'Google Gemini',
  },
  groq: {
    adapter: groqAdapter,
    defaultBaseUrl: GROQ_BASE_URL,
    defaultModel: GROQ_DEFAULT_MODEL,
    label: 'Groq',
  },
  'openai-compat': {
    adapter: openaiCompatAdapter,
    defaultBaseUrl: '',
    defaultModel: '',
    label: 'Provider kompatibel OpenAI',
  },
}

export function getAdapter(providerId: string): LLMProvider | null {
  return PROVIDERS[providerId]?.adapter ?? null
}

// ── Enkripsi / dekripsi key AI ────────────────────────────────────────────────

/**
 * Enkripsi API key menggunakan AES-256-GCM.
 * @returns string "iv:authTag:ciphertext" dalam hex
 */
export async function encryptApiKey(plaintext: string): Promise<string> {
  const encKey = process.env.AI_ENCRYPTION_KEY
  if (!encKey) throw new Error('AI_ENCRYPTION_KEY belum diisi di environment.')

  const keyBytes = Buffer.from(encKey, 'base64')
  if (keyBytes.length !== 32) throw new Error('AI_ENCRYPTION_KEY harus tepat 32 byte (base64).')

  const { createCipheriv, randomBytes } = await import('crypto')
  const iv = randomBytes(12) // 96-bit IV untuk GCM
  const cipher = createCipheriv('aes-256-gcm', keyBytes, iv)

  const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${enc.toString('hex')}`
}

/**
 * Dekripsi cipher yang dihasilkan encryptApiKey.
 * Hanya boleh dipanggil di server, tepat sebelum memanggil provider.
 */
export async function decryptApiKey(cipher: string): Promise<string> {
  const encKey = process.env.AI_ENCRYPTION_KEY
  if (!encKey) throw new Error('AI_ENCRYPTION_KEY belum diisi di environment.')

  const keyBytes = Buffer.from(encKey, 'base64')
  const parts = cipher.split(':')
  if (parts.length !== 3) throw new Error('Format cipher tidak valid.')

  const [ivHex, authTagHex, ctHex] = parts
  const { createDecipheriv } = await import('crypto')
  const decipher = createDecipheriv('aes-256-gcm', keyBytes, Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'))

  const dec = Buffer.concat([decipher.update(Buffer.from(ctHex, 'hex')), decipher.final()])
  return dec.toString('utf8')
}

/**
 * Bangun ProviderConfig dari data yang sudah divalidasi.
 * apiKey harus sudah didekripsi oleh pemanggil.
 */
export function buildProviderConfig(
  providerId: string,
  apiKey: string,
  model?: string,
  baseUrl?: string
): ProviderConfig {
  const provider = PROVIDERS[providerId]
  return {
    id: providerId,
    label: provider?.label ?? providerId,
    baseUrl: baseUrl || provider?.defaultBaseUrl || '',
    model: model || provider?.defaultModel || '',
    apiKey,
  }
}
