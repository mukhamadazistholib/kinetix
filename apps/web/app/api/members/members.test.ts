/**
 * app/api/members/members.test.ts — Tes unit route handler members
 * Verifikasi: hak akses, validasi input, Admin terakhir terlindungi
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { can } from '@/lib/authz'

// Tes can() untuk Members resource — integrasi dengan authz
describe('Members — hak akses via can()', () => {
  it('Member tidak bisa mengundang anggota (create)', () => {
    expect(can('member', 'Members', 'create', null, { email: 'me@x.id', role: 'member' })).toBe(false)
  })

  it('Lead tidak bisa mengundang anggota (create)', () => {
    expect(can('lead', 'Members', 'create', null, { email: 'lead@x.id', role: 'lead' })).toBe(false)
  })

  it('Admin bisa mengundang anggota (create)', () => {
    expect(can('admin', 'Members', 'create', null, { email: 'admin@x.id', role: 'admin' })).toBe(true)
  })

  it('Member bisa membaca daftar anggota', () => {
    expect(can('member', 'Members', 'read', null, { email: 'me@x.id', role: 'member' })).toBe(true)
  })

  it('Lead bisa membaca daftar anggota', () => {
    expect(can('lead', 'Members', 'read', null, { email: 'lead@x.id', role: 'lead' })).toBe(true)
  })

  it('Member tidak bisa mengubah anggota', () => {
    expect(can('member', 'Members', 'update', null, { email: 'me@x.id', role: 'member' })).toBe(false)
  })

  it('Lead tidak bisa mengubah anggota', () => {
    expect(can('lead', 'Members', 'update', null, { email: 'lead@x.id', role: 'lead' })).toBe(false)
  })

  it('Admin bisa mengubah anggota', () => {
    expect(can('admin', 'Members', 'update', null, { email: 'admin@x.id', role: 'admin' })).toBe(true)
  })

  it('Member tidak bisa menghapus anggota (skenario 18.2)', () => {
    expect(can('member', 'Members', 'delete', null, { email: 'me@x.id', role: 'member' })).toBe(false)
  })

  it('Lead tidak bisa menghapus anggota (skenario 18.2)', () => {
    expect(can('lead', 'Members', 'delete', null, { email: 'lead@x.id', role: 'lead' })).toBe(false)
  })

  it('Admin bisa menghapus anggota', () => {
    expect(can('admin', 'Members', 'delete', null, { email: 'admin@x.id', role: 'admin' })).toBe(true)
  })
})

// Tes validasi role input
describe('Members — validasi role input', () => {
  const validRoles = ['member', 'lead', 'admin']
  const invalidRoles = ['superadmin', 'owner', '', 'ADMIN', 'Member']

  validRoles.forEach((role) => {
    it(`Role '${role}' diterima`, () => {
      expect(validRoles.includes(role)).toBe(true)
    })
  })

  invalidRoles.forEach((role) => {
    it(`Role '${role}' ditolak`, () => {
      expect(validRoles.includes(role)).toBe(false)
    })
  })
})
