/**
 * lib/authz.test.ts — Tes tabel kebijakan hak akses
 * Skenario dari docs/design/18-lampiran.md bagian 18.2
 */

import { describe, it, expect } from 'vitest'
import { can } from '@/lib/authz'

describe('can() — skenario hak akses (18.2)', () => {
  // ── Tasks ──────────────────────────────────────────────────────────────────

  it('Member membaca tugas milik sendiri → diizinkan', () => {
    expect(
      can('member', 'Tasks', 'read', { owner_email: 'me@x.id' }, { email: 'me@x.id', role: 'member' })
    ).toBe(true)
  })

  it('Member membaca tugas milik orang lain → ditolak (skenario 18.2)', () => {
    expect(
      can('member', 'Tasks', 'read', { owner_email: 'other@x.id' }, { email: 'me@x.id', role: 'member' })
    ).toBe(false)
  })

  it('Lead membaca tugas semua anggota → diizinkan', () => {
    expect(
      can('lead', 'Tasks', 'read', { owner_email: 'other@x.id' }, { email: 'lead@x.id', role: 'lead' })
    ).toBe(true)
  })

  it('Admin menghapus tugas milik orang lain → diizinkan', () => {
    expect(
      can('admin', 'Tasks', 'delete', { owner_email: 'other@x.id' }, { email: 'admin@x.id', role: 'admin' })
    ).toBe(true)
  })

  // ── Checkins ───────────────────────────────────────────────────────────────

  it('Lead membaca check-in semua anggota → diizinkan (skenario 18.2)', () => {
    expect(
      can('lead', 'Checkins', 'read', { owner_email: 'member@x.id' }, { email: 'lead@x.id', role: 'lead' })
    ).toBe(true)
  })

  it('Member membaca check-in orang lain → ditolak', () => {
    expect(
      can('member', 'Checkins', 'read', { owner_email: 'other@x.id' }, { email: 'me@x.id', role: 'member' })
    ).toBe(false)
  })

  // ── Notes (catatan pribadi) ────────────────────────────────────────────────

  it('Lead membaca catatan pribadi anggota → ditolak (skenario 18.2)', () => {
    expect(
      can('lead', 'Notes', 'read', { owner_email: 'member@x.id' }, { email: 'lead@x.id', role: 'lead' })
    ).toBe(false)
  })

  it('Admin membaca catatan pribadi anggota → ditolak', () => {
    expect(
      can('admin', 'Notes', 'read', { owner_email: 'member@x.id' }, { email: 'admin@x.id', role: 'admin' })
    ).toBe(false)
  })

  it('Member membaca catatan pribadi milik sendiri → diizinkan', () => {
    expect(
      can('member', 'Notes', 'read', { owner_email: 'me@x.id' }, { email: 'me@x.id', role: 'member' })
    ).toBe(true)
  })

  // ── Members (peran tidak bisa diubah sendiri — dicek di route handler, bukan di can()) ──

  it('Member membaca daftar anggota → diizinkan', () => {
    expect(can('member', 'Members', 'read', null, { email: 'me@x.id', role: 'member' })).toBe(true)
  })

  it('Member menghapus anggota → ditolak', () => {
    expect(can('member', 'Members', 'delete', null, { email: 'me@x.id', role: 'member' })).toBe(false)
  })

  it('Lead menghapus anggota → ditolak', () => {
    expect(can('lead', 'Members', 'delete', null, { email: 'lead@x.id', role: 'lead' })).toBe(false)
  })

  it('Admin menghapus anggota → diizinkan', () => {
    expect(can('admin', 'Members', 'delete', null, { email: 'admin@x.id', role: 'admin' })).toBe(true)
  })

  // ── AuditLog ───────────────────────────────────────────────────────────────

  it('Member membaca audit log → ditolak', () => {
    expect(can('member', 'AuditLog', 'read', null, { email: 'me@x.id', role: 'member' })).toBe(false)
  })

  it('Lead membaca audit log → ditolak', () => {
    expect(can('lead', 'AuditLog', 'read', null, { email: 'lead@x.id', role: 'lead' })).toBe(false)
  })

  it('Admin membaca audit log → diizinkan', () => {
    expect(can('admin', 'AuditLog', 'read', null, { email: 'admin@x.id', role: 'admin' })).toBe(true)
  })

  // ── TeamPulse ──────────────────────────────────────────────────────────────

  it('Member memanggil fitur AI tim (TeamPulse read all) → ditolak (skenario 18.2)', () => {
    // Member scope 'own' — tidak bisa baca milik orang lain
    expect(
      can('member', 'TeamPulse', 'read', { owner_email: 'other@x.id' }, { email: 'me@x.id', role: 'member' })
    ).toBe(false)
  })

  it('Lead membaca Team Pulse semua → diizinkan', () => {
    expect(
      can('lead', 'TeamPulse', 'read', { owner_email: 'other@x.id' }, { email: 'lead@x.id', role: 'lead' })
    ).toBe(true)
  })

  // ── AIPolicy ───────────────────────────────────────────────────────────────

  it('Member membaca kebijakan AI → diizinkan', () => {
    expect(can('member', 'AIPolicy', 'read', null, { email: 'me@x.id', role: 'member' })).toBe(true)
  })

  it('Member mengubah kebijakan AI → ditolak', () => {
    expect(can('member', 'AIPolicy', 'update', null, { email: 'me@x.id', role: 'member' })).toBe(false)
  })

  it('Admin mengubah kebijakan AI → diizinkan', () => {
    expect(can('admin', 'AIPolicy', 'update', null, { email: 'admin@x.id', role: 'admin' })).toBe(true)
  })

  // ── Edge cases ─────────────────────────────────────────────────────────────

  it('Resource tidak dikenal → ditolak', () => {
    expect(can('admin', 'Unknown', 'read', null, { email: 'admin@x.id', role: 'admin' })).toBe(false)
  })

  it('Scope own tanpa row → ditolak', () => {
    expect(can('member', 'Tasks', 'read', null, { email: 'me@x.id', role: 'member' })).toBe(false)
  })

  it('Scope own tanpa user → ditolak', () => {
    expect(can('member', 'Tasks', 'read', { owner_email: 'me@x.id' }, null)).toBe(false)
  })
})
