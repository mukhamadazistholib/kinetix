# Bagian 10 — Data (Skema Google Sheets)

> Sumber: `docs/SystemDesign.md` bagian 10. Gunakan file ini saat mengerjakan `Code.gs`, route handler, atau skema data.

Semua sheet punya baris judul kolom, `id` (UUID), `created_at`, dan `updated_at`. `owner_email` selalu diisi server.

## Sheet

| Sheet | Kolom utama | Catatan |
|---|---|---|
| **Users** | `id, email, name, role, status, language, timezone, invited_by, created_at, updated_at, last_login` | `role`: admin/lead/member. `status`: invited/active/suspended/removed |
| **Settings** | `key, value, updated_by, updated_at` | Nama workspace, bahasa utama, kebijakan AI |
| **Tasks** | `id, owner_email, assignee_email, created_by, title, description, status, priority, due_date, tags, created_at, updated_at` | `status`: todo/doing/review/done. `priority`: high/med/low |
| **Checkins** | `id, owner_email, date, plan, blocker, done, shared, ai_assisted, created_at, updated_at` | `ai_assisted` hanya penanda boolean, tanpa isi prompt |
| **TimeLogs** | `id, owner_email, task_id, start, end, minutes, created_at, updated_at` | |
| **Notes** | `id, owner_email, title, body, created_at, updated_at` | Pribadi — tidak terlihat oleh Lead atau Admin |
| **AccessRequests** | `id, email, name, message, status, decided_by, decided_at, created_at` | Untuk alur email belum terdaftar |
| **AuditLog** | `id, at, actor_email, action, target, detail` | Hanya Admin yang bisa membaca |
| **AIUsage** | `id, date, user_id, feature, provider, model, input_tokens_est, output_tokens_est, latency_ms, status` | Hanya data pemakaian, **tanpa isi prompt** |

## Di luar sheet

Key AI terenkripsi disimpan di **Script Properties** (`aikey:{user_id}`), bukan di sheet, karena sheet bisa dilihat seluruh tim.
