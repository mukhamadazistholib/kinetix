# Bagian 3 — Keputusan yang Sudah Disepakati

> Sumber: `docs/SystemDesign.md` bagian 3. Semua keputusan di bawah sudah final — jangan diubah tanpa diskusi.

| # | Keputusan | Status |
|---|---|---|
| D1 | Nama **Kinetix**, tagline **Work in Motion** | ✅ Disepakati |
| D2 | Frontend memakai **Next.js** (App Router) | ✅ Disepakati |
| D3 | Data disimpan di **Google Sheets** lewat **Google Apps Script** sebagai API | ✅ Disepakati |
| D4 | Banyak pengguna, tim 10–15 orang, tiga peran: **Admin, Lead, Member** | ✅ Disepakati |
| D5 | Login **Google** (Auth.js) dengan daftar email yang diizinkan di sheet `Users` | 📦 Sudah ada |
| D6 | Browser tidak memanggil Apps Script langsung; semuanya lewat server Next.js | 📦 Sudah ada |
| D7 | Design system berbasis **Mirotone 5.3.2** (MIT), font **Open Sans** | ✅ Disepakati |
| D8 | Hemat dependensi | ✅ Disepakati |
| D9 | **AI Assistant** di board personal, memakai **API key milik pengguna** (Gemini, Groq, atau provider lain) | ✅ Disepakati |
| D10 | Hasil akhir: **aplikasi web Kinetix** dan **situs landing page dokumentasi** | ✅ Disepakati |
| D11 | Proposal hackathon IBM Bob (Advanced Track) berupa deck 7 slide | 📦 Sudah ada |
| D12 | Model harga: **Gratis** selamanya (pilot dan hackathon) | ✅ Disepakati |
| D13 | Tema hackathon: **Theme 2 — AI-Powered Business Transformation** | ✅ Disepakati |
| D14 | Hosting: **Vercel Hobby** untuk hackathon; naik paket jika komersial | ✅ Disepakati |
| D15 | Struktur repo: **monorepo** (`apps/web`, `apps/site`, `apps-script/`) dengan npm workspaces | ✅ Disepakati |
| D16 | Tugas bersifat **pribadi per pemilik** di MVP (papan tim bersama = fitur lanjutan) | ✅ Disepakati |
| D17 | Multi-workspace: **satu pemasangan per tim** untuk MVP | ✅ Disepakati |
| D18 | Tugaskan tugas ke orang lain: hanya **Lead dan Admin** | ✅ Disepakati |
| D19 | Email undangan otomatis: **tidak di MVP** — Admin membagikan URL secara manual | ✅ Disepakati |
| D20 | Provider AI default di UI: **tidak ada default** — tampilkan daftar dengan petunjuk singkat | ✅ Disepakati |
| D21 | Target fase hackathon: **Fase 1 (inti) + Fase 2 (AI Assistant)** + landing page berjalan bersamaan | ✅ Disepakati |
