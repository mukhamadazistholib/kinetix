# docs/design — Index

File-file ini adalah pecahan dari `docs/SystemDesign.md` untuk konteks yang lebih kecil dan terarah di IBM Bob.

**Panduan pemakaian:** rujuk file yang relevan saja di setiap sesi. Jangan muat semua sekaligus.

| File | Isi | Gunakan untuk tugas |
|---|---|---|
| [`01-ringkasan.md`](01-ringkasan.md) | Ringkasan satu halaman + aturan penting | Semua tugas — baca ini dulu |
| [`03-keputusan.md`](03-keputusan.md) | Semua keputusan yang sudah disepakati (D1–D21) | Verifikasi keputusan sebelum build |
| [`06-arsitektur.md`](06-arsitektur.md) | Arsitektur sistem, lapisan, struktur repo, env vars | Route handler, integrasi GAS, setup repo |
| [`07-peran-hak-akses.md`](07-peran-hak-akses.md) | Tabel hak akses, `lib/authz.ts`, aturan keamanan akun | `lib/authz.ts`, `Code.gs`, kelola anggota, tes hak akses |
| [`09-ai-assistant.md`](09-ai-assistant.md) | Prinsip AI, adapter, penyimpanan key, fitur, kode galat | `lib/ai/*`, `app/api/ai/*`, pengaturan AI |
| [`10-data.md`](10-data.md) | Skema semua sheet Google Sheets | `Code.gs`, migrasi data, validasi |
| [`11-api.md`](11-api.md) | Semua endpoint, format respons | Route handler baru, integrasi frontend |
| [`13-design-system.md`](13-design-system.md) | Token warna, tipografi, spacing, komponen, aksesibilitas | Semua tugas tampilan dan komponen |
| [`18-lampiran.md`](18-lampiran.md) | Daftar kebutuhan (U, A, W, S, Q) + skenario tes | Menulis tes, membuat rencana, verifikasi selesai |

**Catatan:** bagian 2 (panduan Bob), 4 (pengguna), 5 (hasil akhir), 8 (alur onboarding), 12 (fitur & prioritas), 14 (landing & docs), 15 (kualitas & biaya), 16 (roadmap), dan 17 (risiko) tetap di [`docs/SystemDesign.md`](../SystemDesign.md) karena lebih berguna dibaca dalam konteks penuh.
