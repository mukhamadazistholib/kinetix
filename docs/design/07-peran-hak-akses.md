# Bagian 7 — Peran dan Hak Akses

> Sumber: `docs/SystemDesign.md` bagian 7. Gunakan file ini untuk tugas `lib/authz.ts`, `Code.gs`, kelola anggota, dan tes hak akses.

## Konsep dasar

- **Workspace** = satu tim = satu Google Spreadsheet = satu pemasangan aplikasi (MVP).
- **Identitas** = akun Google. Email dipakai untuk mencocokkan dengan baris di sheet `Users`.
- **Peran:** `admin`, `lead`, `member`.
- **Status akun:** `invited` → `active` → `suspended` / `removed`.

## Tabel hak akses

Singkatan: **B** buat, **L** lihat, **U** ubah, **H** hapus, **–** tidak boleh. "Milik sendiri" = `owner_email` sama dengan pengguna.

| Sumber daya | Member | Lead | Admin |
|---|---|---|---|
| **Tugas** | B, L, U, H milik sendiri | L semua; B untuk anggota (menugaskan); U status dan prioritas; H milik sendiri | B, L, U, H semua (tercatat di audit) |
| **Check-in** | B, L, U milik sendiri (ubah hanya di hari yang sama) | L semua | L semua |
| **Catatan waktu** | B, L, U, H milik sendiri | L semua | L semua, H semua |
| **Catatan pribadi** | B, L, U, H milik sendiri (pribadi) | – | – |
| **Daftar anggota** | L nama dan peran | L nama, peran, status | Semua |
| **Undang/ubah peran/tangguhkan/hapus** | – | – | Ya |
| **Setujui permintaan akses** | – | – | Ya |
| **Team Pulse dan laporan tim** | L ringkasan diri sendiri | L semua | L semua |
| **Pengaturan workspace** | – | – | Semua |
| **Kebijakan AI workspace** | – | – | Semua |
| **Pengaturan AI pribadi** | Semua, milik sendiri (jika kebijakan mengizinkan) | Semua, milik sendiri | Semua, milik sendiri |
| **Catatan audit** | – | – | L |
| **Ekspor data** | Data milik sendiri | Data tim (baca saja) | Semua data |

## Aturan tambahan

1. Selalu ada **minimal satu Admin aktif**. Admin terakhir tidak bisa diturunkan, ditangguhkan, atau dihapus.
2. Pengguna **tidak bisa mengubah perannya sendiri**.
3. `owner_email` selalu diisi server dari sesi login.
4. Lead **tidak bisa** membaca catatan pribadi maupun API key siapa pun.
5. Perubahan anggota, peran, kebijakan AI, ekspor, dan penghapusan oleh Admin dicatat di `AuditLog`.
6. Akun `suspended` atau `removed` ditolak di Next.js **dan** di Apps Script.

## Tabel kebijakan di kode (`lib/authz.ts`)

```ts
type Role = 'member' | 'lead' | 'admin';
type Action = 'create' | 'read' | 'update' | 'delete';
type Scope = 'own' | 'all' | 'none';

export const POLICY: Record<string, Record<Role, Partial<Record<Action, Scope>>>> = {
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
  Notes: {
    member: { create: 'own', read: 'own', update: 'own', delete: 'own' },
    lead:   { create: 'own', read: 'own', update: 'own', delete: 'own' },
    admin:  { create: 'own', read: 'own', update: 'own', delete: 'own' },
  },
  // ... Users, TimeLogs, Settings, AuditLog
};
```

- **Next.js** menolak lebih awal (HTTP 401 atau 403) dan menyaring field.
- **Apps Script** adalah pertahanan terakhir: memuat pengguna dari `Users`, memeriksa `status`, lalu menerapkan kebijakan yang sama.
- Peran disegarkan tiap ~5 menit atau saat menerima 403.
