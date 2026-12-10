# Kinetix: Aturan untuk AI

> Dokumen ini dimuat otomatis oleh IBM Bob. Ikuti semua aturan di bawah sebelum mengubah file apapun.

## Stack dan arsitektur

- **Frontend:** Next.js (App Router), TypeScript strict, Mirotone 5.3.2 CSS, Open Sans via `next/font`
- **Auth:** Auth.js dengan Google OAuth
- **Backend/DB:** Google Apps Script (`apps-script/Code.gs`) + Google Sheets
- **AI:** Adapter per provider (`lib/ai/*`) — Gemini, Groq, OpenAI-compatible
- **Hosting:** Vercel Hobby (hackathon); situs docs statis di Cloudflare Pages
- **Monorepo:** `apps/web` (aplikasi), `apps/site` (landing + docs), `apps-script/`, `packages/tokens/`

## Sebelum mengubah kode

1. Baca bagian yang dirujuk di `docs/SystemDesign.md` (atau file di `docs/design/`) sebelum memulai.
2. Pastikan ada rencana di `docs/plans/<id-tugas>.md` (dari mode Plan) sebelum mengubah kode di mode Agent.
3. Kalau kebutuhan tidak jelas, **tanya** — jangan menebak endpoint, kolom, atau perilaku yang tidak ada di dokumen.

## Aturan keamanan (tidak boleh dilanggar)

- **Rahasia tidak boleh ada di browser.** `GAS_URL`, `GAS_KEY`, `AI_ENCRYPTION_KEY`, dan API key AI hanya ada di server (`process.env.*`).
- **Hak akses dicek dua kali:** di Next.js (route handler) dan di Apps Script. Aturan ada di satu tabel (`lib/authz.ts` dan padanannya di `Code.gs`).
- **`owner_email` selalu diisi server** dari sesi login — tidak pernah dari input pengguna.
- **AI tidak boleh menjalankan aksi sendiri.** Semua hasil AI adalah draf yang dikonfirmasi pengguna.
- **Jangan mencatat (log)** API key, header `Authorization`, atau isi prompt pengguna.

## Dependensi

- **Jangan menambah library baru** tanpa alasan tertulis di rencana dan persetujuan eksplisit.
- Library yang sudah diizinkan: Next.js, React, TypeScript, Auth.js, Mirotone, `next/font`.

## Gaya kode

- TypeScript dengan strict mode. Nama variabel `camelCase`, komponen `PascalCase`, file komponen `PascalCase.tsx`.
- Fungsi pendek dan satu tujuan. Komentar hanya untuk alasan ("kenapa"), bukan untuk apa yang kode lakukan.
- Tangani galat dengan pesan yang jelas; jangan menelan galat tanpa log.

## Design system

- Pakai kelas Mirotone lebih dulu (`button`, `input`, `form-group`, `app-card`, `tag`, `label`, `table`, `tabs`) sebelum menulis CSS baru.
- Pakai token CSS (`var(--blue700)`, `var(--space-small)`), jangan nilai hex atau px mentah.
- Satu tombol utama per layar. Selalu sediakan state: loading, kosong, galat, dan sukses.
- Ikuti WCAG 2.2 AA: label terlihat, fokus terlihat, target sentuh minimal 44px.

## Teks antarmuka

- Tersedia dalam Bahasa Indonesia dan Inggris; kalimat sentence case; tombol diawali kata kerja.
- Contoh: "Tambah tugas" ✅ — "OK" ❌ — "TAMBAH TUGAS" ❌

## Commit

Gunakan conventional commits. Contoh:
- `feat(auth): add member invite`
- `fix(ai): handle key timeout`
- `docs(design): split system design into sections`

## Kerjakan satu tugas kecil per sesi

Jangan mengerjakan lebih dari satu tugas sekaligus. Setelah satu tugas selesai dan dicommit, mulai sesi baru.
