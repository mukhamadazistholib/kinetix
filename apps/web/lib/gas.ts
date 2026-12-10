/**
 * lib/gas.ts — Satu-satunya klien ke Google Apps Script
 * Sumber: docs/design/06-arsitektur.md
 *
 * Aturan keamanan:
 * - GAS_URL dan GAS_KEY hanya ada di server (process.env).
 * - Semua panggilan ke Apps Script lewat fungsi ini — tidak pernah langsung dari komponen.
 * - Format respons GAS: { ok: true, data: ... } atau { ok: false, error: { code, message } }
 */

export interface GasResponse<T = unknown> {
  ok: boolean
  data?: T
  error?: { code: string; message: string }
}

export interface GasUser {
  id: string
  email: string
  name: string
  role: 'member' | 'lead' | 'admin'
  status: 'invited' | 'active' | 'suspended' | 'removed'
  language: string
  timezone: string
  onboardingDone: boolean
  lastLogin?: string
}

/**
 * Kirim aksi ke Apps Script Web App.
 * Semua operasi data melewati fungsi ini.
 */
export async function gasRequest<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<GasResponse<T>> {
  const url = process.env.GAS_URL
  const key = process.env.GAS_KEY

  if (!url || !key) {
    return { ok: false, error: { code: 'GAS_NOT_CONFIGURED', message: 'GAS_URL atau GAS_KEY belum diisi.' } }
  }

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': key,
      },
      body: JSON.stringify({ action, ...payload }),
      // Timeout 10 detik — Apps Script bisa lambat
      signal: AbortSignal.timeout(10_000),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error'
    return { ok: false, error: { code: 'GAS_NETWORK_ERROR', message } }
  }

  if (!res.ok) {
    return {
      ok: false,
      error: { code: 'GAS_HTTP_ERROR', message: `HTTP ${res.status}` },
    }
  }

  try {
    return (await res.json()) as GasResponse<T>
  } catch {
    return { ok: false, error: { code: 'GAS_PARSE_ERROR', message: 'Respons bukan JSON valid.' } }
  }
}

// ── Shortcut helpers ─────────────────────────────────────────────────────────

/**
 * Ambil data satu pengguna berdasarkan email.
 * Dipakai di auth.ts saat login dan penyegaran peran.
 */
export async function getUser(email: string): Promise<GasUser | null> {
  const res = await gasRequest<GasUser>('users.getByEmail', { email })
  if (!res.ok || !res.data) return null
  return res.data
}

/**
 * Aktifkan akun yang berstatus 'invited' menjadi 'active' dan catat login terakhir.
 * Dipanggil saat login pertama anggota yang diundang.
 */
export async function activateUser(email: string): Promise<boolean> {
  const res = await gasRequest('users.activate', { email })
  return res.ok
}
