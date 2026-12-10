# Bagian 1 — Ringkasan Satu Halaman

> Sumber: `docs/SystemDesign.md` bagian 1. Kalau Bob hanya boleh membaca satu file, baca file ini.

| Hal | Isi |
|---|---|
| **Produk** | Kinetix, aplikasi web produktivitas untuk tim kecil (10–15 orang, bisa tumbuh sampai ~50) |
| **Tagline** | Work in Motion |
| **Masalah** | Tim kecil mengatur kerja lewat chat dan spreadsheet. Status tidak terlihat, hambatan telat diketahui, waktu tidak tercatat |
| **Solusi** | Satu ruang kerja untuk tugas, check-in harian, pencatatan waktu, dan ringkasan tim — plus asisten AI yang memakai API key pengguna sendiri |
| **Teknologi** | Next.js (App Router), TypeScript, Google Sheets lewat Google Apps Script, login Google (Auth.js), Mirotone CSS, Open Sans |
| **Peran** | Admin, Lead, Member |
| **Data** | Disimpan di Google Sheets milik tim. Tanpa database tambahan |
| **AI** | Panel asisten di board personal. Mendukung Gemini, Groq, dan provider lain yang kompatibel dengan OpenAI. AI hanya membuat draf |
| **Hasil akhir** | (A) aplikasi web Kinetix, (B) situs landing page dan dokumentasi |
| **Harga** | **Gratis** (D12) |
| **Hosting** | **Vercel Hobby** (D14) |
| **Tema hackathon** | **Theme 2 — AI-Powered Business Transformation** (D13) |
| **Target fase hackathon** | Fase 1 (inti) + Fase 2 (AI Assistant) + landing page (D21) |
| **Prinsip** | Sederhana, aman, dan hemat dependensi |

## Aturan penting

1. **Rahasia tidak boleh ada di browser.** `GAS_URL`, `GAS_KEY`, dan API key AI hanya ada di server.
2. **Hak akses dicek dua kali:** di Next.js dan di Apps Script.
3. **`owner_email` selalu diisi server** dari sesi login.
4. **AI tidak boleh menjalankan aksi sendiri.** Hasil AI selalu berupa draf yang pengguna konfirmasi.
5. **Jangan menambah library baru** tanpa alasan tertulis dan persetujuan.
6. **Kalau kebutuhan tidak jelas, tanya.** Jangan menebak.
