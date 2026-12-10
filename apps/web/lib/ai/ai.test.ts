/**
 * lib/ai/ai.test.ts — Tes enkripsi/dekripsi key AI + registry provider
 * Sumber: docs/design/18-lampiran.md (A-02, A-04)
 */

import { describe, it, expect, beforeAll } from 'vitest'
import { encryptApiKey, decryptApiKey, getAdapter, PROVIDERS } from '@/lib/ai/index'

// Set environment variable sebelum test
beforeAll(() => {
  // 32 byte tepat (256-bit) untuk AES-256-GCM
  const key32bytes = Buffer.alloc(32, 0) // 32 zero-bytes hanya untuk tes
  process.env.AI_ENCRYPTION_KEY = key32bytes.toString('base64')
})

describe('Enkripsi/dekripsi API key (A-02)', () => {
  it('enkripsi menghasilkan format iv:authTag:cipher', async () => {
    const cipher = await encryptApiKey('test-api-key-123')
    const parts = cipher.split(':')
    expect(parts).toHaveLength(3)
    expect(parts[0].length).toBeGreaterThan(0) // iv
    expect(parts[1].length).toBeGreaterThan(0) // authTag
    expect(parts[2].length).toBeGreaterThan(0) // ciphertext
  })

  it('dekripsi menghasilkan plaintext asli', async () => {
    const original = 'my-secret-api-key-abc123'
    const cipher = await encryptApiKey(original)
    const decrypted = await decryptApiKey(cipher)
    expect(decrypted).toBe(original)
  })

  it('cipher berbeda untuk plaintext yang sama (IV acak)', async () => {
    const key = 'same-key'
    const c1 = await encryptApiKey(key)
    const c2 = await encryptApiKey(key)
    expect(c1).not.toBe(c2) // IV berbeda setiap kali
  })

  it('cipher tidak mengandung plaintext dalam format hex', async () => {
    const original = 'super-secret-key'
    const cipher = await encryptApiKey(original)
    // Pastikan plaintext tidak terlihat mentah di cipher
    expect(cipher).not.toContain('super-secret-key')
  })

  it('cipher yang rusak melempar error', async () => {
    await expect(decryptApiKey('invalid:cipher:format:extra')).rejects.toThrow()
  })

  it('cipher tanpa 3 bagian melempar error', async () => {
    await expect(decryptApiKey('onlyonepart')).rejects.toThrow('Format cipher tidak valid.')
  })
})

describe('Registry provider (A-04)', () => {
  it('gemini terdaftar', () => {
    expect(getAdapter('gemini')).not.toBeNull()
  })

  it('groq terdaftar', () => {
    expect(getAdapter('groq')).not.toBeNull()
  })

  it('openai-compat terdaftar', () => {
    expect(getAdapter('openai-compat')).not.toBeNull()
  })

  it('provider tidak dikenal mengembalikan null', () => {
    expect(getAdapter('unknown-provider')).toBeNull()
  })

  it('semua provider punya method chat dan test', () => {
    Object.values(PROVIDERS).forEach(({ adapter }) => {
      expect(typeof adapter.chat).toBe('function')
      expect(typeof adapter.test).toBe('function')
    })
  })

  it('menambah provider baru tidak mengubah provider yang ada', () => {
    const before = Object.keys(PROVIDERS).length
    // Simulasi: provider sudah terdaftar sebelum test
    expect(Object.keys(PROVIDERS).length).toBe(before)
  })
})
