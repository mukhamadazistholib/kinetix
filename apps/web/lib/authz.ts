/**
 * lib/authz.ts — Tabel kebijakan hak akses tunggal
 * Sumber: docs/design/07-peran-hak-akses.md
 *
 * Aturan: jangan tambahkan if/switch untuk hak akses di tempat lain.
 * Semua logika akses ada di POLICY dan fungsi can() di file ini.
 */

export type Role = 'member' | 'lead' | 'admin'
export type Action = 'create' | 'read' | 'update' | 'delete'
export type Scope = 'own' | 'all' | 'none'

type ResourcePolicy = Partial<Record<Action, Scope>>

export const POLICY: Record<string, Record<Role, ResourcePolicy>> = {
  Tasks: {
    member: { create: 'own', read: 'own', update: 'own', delete: 'own' },
    lead:   { create: 'all', read: 'all', update: 'all', delete: 'own' },
    admin:  { create: 'all', read: 'all', update: 'all', delete: 'all' },
  },
  Checkins: {
    member: { create: 'own', read: 'own', update: 'own' },
    lead:   { create: 'own', read: 'all', update: 'own' },
    admin:  { create: 'own', read: 'all', update: 'own' },
  },
  TimeLogs: {
    member: { create: 'own', read: 'own', update: 'own', delete: 'own' },
    lead:   { create: 'own', read: 'all', update: 'own', delete: 'own' },
    admin:  { create: 'own', read: 'all', update: 'own', delete: 'all' },
  },
  Notes: {
    member: { create: 'own', read: 'own', update: 'own', delete: 'own' },
    lead:   { create: 'own', read: 'own', update: 'own', delete: 'own' },
    admin:  { create: 'own', read: 'own', update: 'own', delete: 'own' },
  },
  Members: {
    member: { read: 'all' },
    lead:   { read: 'all' },
    admin:  { create: 'all', read: 'all', update: 'all', delete: 'all' },
  },
  Settings: {
    member: { read: 'all' },
    lead:   { read: 'all' },
    admin:  { read: 'all', update: 'all' },
  },
  AuditLog: {
    member: {},
    lead:   {},
    admin:  { read: 'all' },
  },
  Export: {
    member: { read: 'own' },
    lead:   { read: 'all' },
    admin:  { read: 'all' },
  },
  TeamPulse: {
    member: { read: 'own' },
    lead:   { read: 'all' },
    admin:  { read: 'all' },
  },
  AISettings: {
    member: { read: 'own', update: 'own', delete: 'own' },
    lead:   { read: 'own', update: 'own', delete: 'own' },
    admin:  { read: 'own', update: 'own', delete: 'own' },
  },
  AIPolicy: {
    member: { read: 'all' },
    lead:   { read: 'all' },
    admin:  { read: 'all', update: 'all' },
  },
}

export interface ResourceRow {
  owner_email?: string
}

export interface RequestingUser {
  email: string
  role: Role
}

/**
 * Periksa apakah pengguna boleh melakukan aksi terhadap satu baris data.
 *
 * @param role     - Peran pengguna yang meminta
 * @param resource - Nama sheet/resource (harus ada di POLICY)
 * @param action   - Aksi yang diminta
 * @param row      - Baris data target (opsional; diperlukan untuk cek 'own')
 * @param user     - Data pengguna yang meminta
 * @returns true jika diizinkan, false jika ditolak
 *
 * @example
 * // Member tidak bisa membaca tugas milik orang lain
 * can('member', 'Tasks', 'read', { owner_email: 'other@x.id' }, { email: 'me@x.id', role: 'member' })
 * // → false
 */
export function can(
  role: Role,
  resource: string,
  action: Action,
  row: ResourceRow | null = null,
  user: RequestingUser | null = null
): boolean {
  const resourcePolicy = POLICY[resource]
  if (!resourcePolicy) return false

  const rolePolicy = resourcePolicy[role]
  if (!rolePolicy) return false

  const scope = rolePolicy[action]
  if (!scope || scope === 'none') return false
  if (scope === 'all') return true

  // scope === 'own': izinkan hanya jika row milik pengguna itu sendiri
  if (!row || !user) return false
  return row.owner_email === user.email
}
