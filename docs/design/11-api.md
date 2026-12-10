# Bagian 11 — API

> Sumber: `docs/SystemDesign.md` bagian 11. Gunakan file ini saat mengerjakan route handler di `app/api/*`.

## Format jawaban seragam

```json
{ "ok": true, "data": { ... } }
{ "ok": false, "error": { "code": "...", "message": "..." } }
```

## Daftar endpoint

| Kelompok | Alamat | Peran |
|---|---|---|
| Sesi | `GET /api/me` | Semua (profil, peran, status, kemajuan onboarding) |
| Onboarding | `POST /api/onboarding/step` | Semua |
| Data umum | `GET, POST /api/[entity]` dan `GET, PATCH, DELETE /api/[entity]/[id]` untuk Tasks, Checkins, TimeLogs, Notes | Sesuai tabel hak akses |
| Anggota | `GET /api/members`, `POST /api/members/invite`, `PATCH /api/members/[id]`, `DELETE /api/members/[id]` | Lihat: Lead dan Admin. Ubah: Admin |
| Permintaan akses | `POST /api/access-requests`, `GET /api/access-requests`, `POST /api/access-requests/[id]/decide` | Buat: belum terdaftar. Putuskan: Admin |
| Pengaturan | `GET, PATCH /api/settings` | Lihat: semua. Ubah: Admin |
| AI pribadi | `GET, PUT, DELETE /api/ai/settings`, `POST /api/ai/test` | Semua |
| Kebijakan AI | `GET, PUT /api/ai/policy` | Lihat: semua. Ubah: Admin |
| Fitur AI | `POST /api/ai/checkin-draft`, `/api/ai/brief`, `/api/ai/quick-add`, `/api/ai/ask` | Semua |
| Fitur AI tim | `POST /api/ai/weekly-report`, `/api/ai/pulse` | Lead, Admin |
| Audit dan ekspor | `GET /api/audit`, `GET /api/export` | Admin (ekspor data pribadi: semua) |

## Aksi tambahan di Apps Script

`members.*`, `settings.*`, `ai.saveKey`, `ai.getCipher`, `ai.deleteKey`, `audit.append`, `usage.log`
