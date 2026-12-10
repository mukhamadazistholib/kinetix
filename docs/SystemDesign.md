# Kinetix: Work in Motion. System Design

**Versi:** 2.1 · **Tanggal:** Desember 2026 · **Pemilik:** Tim Kinetix
**Untuk siapa:** manusia (tim, juri, calon pengguna) **dan** IBM Bob (asisten coding yang membaca dokumen ini).

Dokumen ini menyatukan semua hasil brainstorming: ide produk, arsitektur, hak akses pengguna, AI Assistant, design system, dan situs landing page dokumentasi. Versi 2.0 dibuat lebih mudah dibaca dan lebih mudah dipakai di IBM Bob.

---

## Cara membaca dokumen ini

**Penanda status.** Setiap keputusan diberi satu penanda supaya jelas mana yang sudah pasti.

| Penanda | Artinya |
|---|---|
| ✅ **Disepakati** | Sudah kita sepakati. Jangan diubah tanpa bertanya |
| 📦 **Sudah ada** | Sudah dibuat (kode, deck, atau dokumen) |
| 💡 **Usulan** | Rekomendasi baru yang belum kamu setujui |
| ❓ **Belum diputuskan** | Masih harus dipilih (lihat bagian 17) |

**Istilah yang sering muncul**

| Istilah | Artinya dalam bahasa sederhana |
|---|---|
| **Workspace** | Satu tim, satu Google Spreadsheet, satu pemasangan aplikasi |
| **Board personal** | Halaman pribadi tiap orang, berisi tugas dan asisten AI |
| **Check-in** | Laporan harian singkat: rencana, hambatan, yang sudah selesai |
| **Hambatan (blocker)** | Sesuatu yang menghalangi pekerjaan |
| **Team Pulse** | Ringkasan kondisi tim, hanya untuk Lead dan Admin |
| **Pakai API key sendiri** | Pengguna memasukkan key AI miliknya sendiri. Kinetix tidak menjual kuota AI |
| **Draf AI** | Hasil AI yang masih berupa usulan. Pengguna bisa mengubah sebelum dipakai |
| **Cadangan (fallback)** | Cara kerja sederhana yang dipakai saat AI gagal |
| **Hak akses** | Apa yang boleh dilihat dan diubah oleh tiap peran |

---

## Daftar isi

1. [Ringkasan satu halaman](#1-ringkasan-satu-halaman)
2. [Panduan memakai dokumen ini di IBM Bob](#2-panduan-memakai-dokumen-ini-di-ibm-bob)
3. [Keputusan yang sudah disepakati](#3-keputusan-yang-sudah-disepakati)
4. [Pengguna dan kebutuhan](#4-pengguna-dan-kebutuhan)
5. [Hasil akhir yang dibuat](#5-hasil-akhir-yang-dibuat)
6. [Arsitektur sistem](#6-arsitektur-sistem)
7. [Peran dan hak akses](#7-peran-dan-hak-akses)
8. [Alur pertama kali memakai aplikasi](#8-alur-pertama-kali-memakai-aplikasi)
9. [AI Assistant di board personal](#9-ai-assistant-di-board-personal)
10. [Data](#10-data)
11. [API](#11-api)
12. [Fitur dan prioritas](#12-fitur-dan-prioritas)
13. [Design system](#13-design-system)
14. [Landing page dan situs dokumentasi](#14-landing-page-dan-situs-dokumentasi)
15. [Syarat kualitas dan biaya](#15-syarat-kualitas-dan-biaya)
16. [Roadmap dan rencana tugas untuk Bob](#16-roadmap-dan-rencana-tugas-untuk-bob)
17. [Risiko dan keputusan yang belum diambil](#17-risiko-dan-keputusan-yang-belum-diambil)
18. [Lampiran](#18-lampiran)

---

## 1. Ringkasan satu halaman

> Bagian ini sengaja pendek. Kalau Bob hanya boleh membaca satu bagian, bacalah bagian ini.

| Hal | Isi |
|---|---|
| **Produk** | Kinetix, aplikasi web produktivitas untuk tim kecil (10 sampai 15 orang, bisa tumbuh sampai sekitar 50) |
| **Tagline** | Work in Motion |
| **Masalah** | Tim kecil mengatur kerja lewat chat dan spreadsheet. Status tidak terlihat, hambatan telat diketahui, waktu tidak tercatat |
| **Solusi** | Satu ruang kerja untuk tugas, check-in harian, pencatatan waktu, dan ringkasan tim, plus asisten AI yang memakai API key pengguna sendiri |
| **Teknologi** | Next.js (App Router), TypeScript, Google Sheets lewat Google Apps Script, login Google (Auth.js), Mirotone CSS, Open Sans |
| **Peran** | Admin, Lead, Member |
| **Data** | Disimpan di Google Sheets milik tim. Tanpa database tambahan |
| **AI** | Panel asisten di board personal. Mendukung Gemini, Groq, dan provider lain yang kompatibel dengan OpenAI. AI hanya membuat draf |
| **Hasil akhir** | (A) aplikasi web Kinetix, (B) situs landing page dan dokumentasi |
| **Prinsip** | Sederhana, aman, dan hemat dependensi (library tambahan seminimal mungkin) |

### Aturan penting untuk siapa pun yang membangun (manusia atau AI)

1. **Rahasia tidak boleh ada di browser.** `GAS_URL`, `GAS_KEY`, dan API key AI hanya ada di server.
2. **Hak akses dicek dua kali:** di Next.js dan di Apps Script. Aturannya ditulis di satu tabel saja.
3. **`owner_email` selalu diisi server** dari sesi login, bukan dari input pengguna.
4. **AI tidak boleh menjalankan aksi sendiri.** Hasil AI selalu berupa draf yang pengguna konfirmasi.
5. **Jangan menambah library baru** tanpa alasan yang ditulis dan persetujuan.
6. **Kalau kebutuhan tidak jelas, tanya.** Jangan menebak endpoint, kolom, atau perilaku yang tidak ada di dokumen ini.

---

## 2. Panduan memakai dokumen ini di IBM Bob

Bagian ini mengikuti [best practices IBM Bob](https://bob.ibm.com/docs/ide/getting-started/best-practices). Tujuannya: Bob bekerja dengan rencana yang jelas, konteks yang kecil dan tepat, dan batas keamanan yang tegas.

### 2.1 Pilih mode yang tepat

Bob punya tiga mode bawaan.

| Mode | Fungsi | Dipakai untuk Kinetix |
|---|---|---|
| **Plan** | Merencanakan dan merancang | Awal setiap fitur: membuat rencana langkah demi langkah, daftar file yang berubah, dan risikonya |
| **Agent** | Menulis dan mengubah kode | Mengerjakan rencana: kode, tes, refaktor, dokumentasi |
| **Ask** | Bertanya tanpa mengubah file | Memahami kode, bertanya "kenapa begini", memeriksa hasil |

**Urutan kerja yang disarankan untuk setiap tugas:**

1. **Plan**: minta rencana. Baca dengan teliti dan pastikan sesuai tujuan sebelum lanjut.
2. **Agent**: minta Bob mengerjakan rencana itu, satu langkah kecil dalam satu waktu.
3. **Ask**: minta Bob menjelaskan atau memeriksa hasilnya.
4. **Commit** hasil yang sudah benar (lihat 2.6).

Alasannya: merencanakan dulu mencegah perubahan yang merusak dan memberi arah yang jelas.

### 2.2 Berikan konteks yang kecil dan tepat

Bob punya batas konteks 270.000 token. Isinya mencakup riwayat percakapan, isi file, dan hasil perintah. Karena itu:

- **Mulai tugas baru secara berkala.** Satu fitur kecil per sesi.
- **Jangan memberikan seluruh proyek sekaligus.**
- **Rujuk file langsung dengan `@`.** Contoh: `@/docs/SystemDesign.md`, `@/apps/web/lib/authz.ts`, `@/apps-script/Code.gs`.
- **Pecah tugas besar** menjadi subtugas kecil.

Dokumen ini panjang. Untuk menghemat konteks, **sebut bagian yang dibutuhkan** di prompt, misalnya "baca bagian 7 (Peran dan hak akses) di `@/docs/SystemDesign.md`". Setiap bagian diberi nomor tetap supaya mudah dirujuk.

**Peta: tugas apa membaca bagian apa**

| Jenis tugas | Baca bagian | File kode yang biasanya di-`@` |
|---|---|---|
| Hak akses dan manajemen pengguna | 1, 7, 8, 10, 11 | `Code.gs`, `lib/authz.ts`, `auth.ts` |
| AI Assistant | 1, 9, 10, 11 | `lib/ai/*`, `app/api/ai/*` |
| Tampilan dan komponen | 1, 13 | `components/ui/*`, `styles/*` |
| Situs landing dan docs | 1, 14, 13 | `apps/site/*` |
| Tes dan kualitas | 1, 15, 18.2 | folder `tests/` |

💡 **Usulan:** setelah repositori jadi, minta Bob memecah dokumen ini menjadi file kecil per bagian di `docs/design/` (misalnya `07-peran-hak-akses.md`). Dengan begitu satu tugas hanya memuat satu file kecil.

### 2.3 Persiapan proyek untuk Bob

Buat struktur ini di akar repositori. Semua file ini ikut disimpan di git supaya perilaku Bob sama untuk semua anggota tim.

```
kinetix/
  AGENTS.md                      # aturan tim; dimuat otomatis oleh Bob
  .bobignore                     # file yang tidak boleh disentuh Bob
  .bob/
    custom_modes.yaml            # mode khusus Kinetix
    rules/                       # aturan untuk semua mode
      01-gaya-kode.md
      02-keamanan.md
      03-design-system.md
    rules-plan/01-perencanaan.md # aturan khusus mode Plan
    rules-agent/01-pengujian.md  # aturan khusus mode Agent
  docs/
    SystemDesign.md              # dokumen ini
    plans/                       # rencana dari mode Plan (bukti kerja)
    bob-log.md                   # catatan pemakaian Bob
```

#### `AGENTS.md` (aturan tim)

```markdown
# Kinetix: aturan untuk AI
- Baca bagian yang dirujuk di docs/SystemDesign.md sebelum mengubah kode.
- Stack: Next.js (App Router), TypeScript, Mirotone CSS, Auth.js, Google Apps Script + Google Sheets.
- Dependensi baru hanya dengan persetujuan tertulis di rencana.
- Jangan menaruh rahasia (GAS_KEY, API key AI, kunci enkripsi) di kode, log, atau browser.
- Perubahan hak akses harus mengubah tabel kebijakan tunggal (lib/authz.ts dan Code.gs) beserta tesnya.
- Teks antarmuka tersedia dalam Bahasa Indonesia dan Inggris; kalimat sentence case; tombol diawali kata kerja.
- Commit memakai conventional commits, contoh: feat(auth): add member invite, fix(ai): handle key timeout.
- Kerjakan satu tugas kecil per sesi. Jika kebutuhan tidak jelas, tanya. Jangan menebak.
```

#### `.bob/rules/` (aturan umum)

```markdown
<!-- 01-gaya-kode.md -->
# Gaya kode
- Gunakan TypeScript dengan strict mode.
- Nama variabel camelCase, komponen PascalCase, file komponen PascalCase.tsx.
- Fungsi pendek dan satu tujuan. Tambahkan komentar hanya untuk alasan, bukan untuk apa yang kode lakukan.
- Tangani galat dengan pesan yang jelas; jangan menelan galat tanpa log.
```

```markdown
<!-- 02-keamanan.md -->
# Keamanan
- Jangan pernah mencatat (log) API key, header Authorization, atau isi prompt pengguna.
- Semua panggilan ke Apps Script dan ke provider AI dilakukan dari server.
- Validasi semua input di route handler. Tolak field yang tidak dikenal.
- Hak akses diperiksa di Next.js dan di Apps Script dengan tabel kebijakan yang sama.
- Keluaran AI harus divalidasi terhadap skema JSON sebelum ditampilkan.
```

```markdown
<!-- 03-design-system.md -->
# Design system
- Pakai kelas Mirotone lebih dulu (button, input, form-group, app-card, tag, label, table, tabs) sebelum menulis CSS baru.
- Pakai token (var(--blue700), var(--space-small)), jangan nilai hex atau px mentah.
- Satu tombol utama per layar. Selalu sediakan state loading, kosong, galat, dan sukses.
- Ikuti WCAG 2.2 AA: label terlihat, fokus terlihat, target sentuh minimal 44px.
```

#### Aturan per mode

```markdown
<!-- .bob/rules-plan/01-perencanaan.md -->
# Aturan mode Plan
- Tulis rencana ke docs/plans/<id-tugas>.md.
- Rencana wajib berisi: tujuan, kebutuhan yang dirujuk (misalnya U-03), daftar file yang berubah, langkah kecil berurutan, risiko, dan kriteria selesai.
- Jangan mengubah kode di mode ini.
```

```markdown
<!-- .bob/rules-agent/01-pengujian.md -->
# Aturan mode Agent
- Setiap fungsi baru punya tes unit.
- Setiap perubahan hak akses punya tes untuk skenario di bagian 18.2.
- Jalankan lint dan tes sebelum menyatakan tugas selesai.
```

#### `.bobignore` (lindungi file sensitif)

Memakai sintaks yang sama dengan `.gitignore`.

```gitignore
.env
.env.*
!.env.example
secrets/
node_modules/
.next/
out/
dist/
coverage/
public/brand/
```

#### `.bob/custom_modes.yaml` (mode khusus)

Mode khusus membatasi apa yang boleh dilakukan Bob, sehingga lebih aman. Slug hanya boleh berisi huruf, angka, dan tanda hubung, dan harus unik.

```yaml
customModes:
  - slug: kinetix-docs-writer
    name: 📝 Kinetix Docs Writer
    description: Menulis dokumentasi dan konten situs dalam Markdown dan MDX.
    roleDefinition: You are a technical writer for the Kinetix product. You write short, clear docs in Indonesian and English.
    whenToUse: Use this mode to write or edit docs and landing site content.
    customInstructions: Follow the voice and tone rules in SystemDesign.md section 14. Never edit code files.
    groups:
      - read
      - - edit
        - fileRegex: "^(docs|apps/site/content)/.*\\.(md|mdx)$"
          description: Docs and site content only

  - slug: kinetix-security-review
    name: 🔒 Kinetix Security Review
    description: Memeriksa kode terkait hak akses, sesi, dan penyimpanan key.
    roleDefinition: You are a careful application security reviewer for a Next.js and Google Apps Script app.
    whenToUse: Use this mode to review authentication, authorization and secret handling before merging.
    customInstructions: Check against SystemDesign.md sections 7 and 9. Report findings in docs/reviews/. Do not change application code.
    groups:
      - read
      - - edit
        - fileRegex: "^docs/reviews/.*\\.md$"
          description: Review notes only

  - slug: kinetix-test-engineer
    name: 🧪 Kinetix Test Engineer
    description: Menulis dan menjalankan tes untuk hak akses, API, dan keluaran AI.
    roleDefinition: You are a test engineer who writes small, readable tests and runs them.
    whenToUse: Use this mode to add or fix tests.
    customInstructions: Cover the scenarios in SystemDesign.md section 18.2. Do not change production code; report bugs instead.
    groups:
      - read
      - - edit
        - fileRegex: "(^|/)(tests?|__tests__)/.*|.*\\.(test|spec)\\.(ts|tsx)$"
          description: Test files only
      - execute
```

### 2.4 Atur persetujuan (auto-approval)

Bob bisa meminta persetujuan untuk setiap aksi, atau menjalankan aksi tertentu otomatis. Pendekatan campuran (hybrid) paling cocok.

| Jenis aksi | Pengaturan yang disarankan | Alasan |
|---|---|---|
| Membaca file | Otomatis | Aman |
| Mengubah file biasa (UI, docs) | Otomatis pada tugas kecil yang sudah direncanakan | Hemat waktu |
| Mengubah `auth.ts`, `lib/authz.ts`, `Code.gs`, `lib/ai/*` | **Manual**, periksa setiap perubahan | Ini bagian keamanan |
| Menjalankan perintah | Manual, kecuali daftar perintah tepercaya | Mencegah perintah berbahaya |
| Perintah tepercaya (boleh otomatis) | `npm test`, `npm run lint`, `npm run typecheck` | Aman dan sering dipakai |
| Perintah yang **tidak boleh** otomatis | `rm`, `git push`, `curl` ke alamat luar, perintah yang membaca `.env` | Berisiko |

Perintah yang Bob usulkan bisa diedit dulu sebelum dijalankan. Pengaturan persetujuan juga bisa diatur per tugas, tidak harus global.

### 2.5 Tulis prompt yang spesifik

Prompt yang samar menghasilkan jawaban yang samar. Pakai pola ini:

```
Mode: Plan (lalu Agent)
Tujuan: <satu kalimat>
Konteks: @/docs/SystemDesign.md (bagian 7), @/apps-script/Code.gs
Kebutuhan: U-02, U-06
Lakukan: <langkah yang diinginkan>
Jangan: <hal yang dilarang>
Contoh hasil: <contoh format atau perilaku>
Selesai jika: <kriteria yang bisa diuji>
```

Contoh lengkap ada di bagian 16.3.

### 2.6 Commit, rollback, dan pantau pemakaian

| Kebiasaan | Cara |
|---|---|
| **Commit kecil dan sering** | Satu commit per langkah yang berhasil. Pesan memakai conventional commits |
| **Cabang per fitur** | Contoh `feat/members-invite`. Gabungkan lewat pull request yang diperiksa manusia |
| **Rollback saat Bob melenceng** | Arahkan kursor ke prompt di chat, klik **Rollback**. Ini lebih efektif daripada memperbaiki hasil buruk dengan instruksi baru |
| **Push berkala** | Git adalah jaring pengaman agar kode tidak hilang |
| **Pantau Bobalytics** | Lihat konsumsi Bobcoin dan pola pemakaian untuk menghemat biaya dan sebagai bukti kerja (bagian 16.5) |

### 2.7 Konteks tambahan yang berguna di Bob

- `@problems` memasukkan temuan diagnostik. `@terminal` memasukkan keluaran terminal terbaru.
- File `.docx`, `.pdf`, dan `.xlsx` bisa dilampirkan langsung sebagai konteks, jadi `Kinetix-Design-System-v2.pdf` dan `Kinetix-Assistant-Fitur.xlsx` bisa dirujuk tanpa disalin.
- Sorot teks lalu tekan `⌘` + `L` untuk menambahkannya ke chat.

Sumber: IBM Bob docs ([Best practices](https://bob.ibm.com/docs/ide/getting-started/best-practices), [Custom modes](https://bob.ibm.com/docs/ide/configuration/custom-modes), [Custom rules](https://bob.ibm.com/docs/ide/configuration/rules)), dibaca Desember 2026. Fitur dan nama menu bisa berubah, jadi cek halaman aslinya saat menyiapkan proyek.

---

## 3. Keputusan yang sudah disepakati

| # | Keputusan | Status |
|---|---|---|
| D1 | Nama **Kinetix**, tagline **Work in Motion** | ✅ Disepakati |
| D2 | Frontend memakai **Next.js** (App Router) | ✅ Disepakati |
| D3 | Data disimpan di **Google Sheets** lewat **Google Apps Script** sebagai API | ✅ Disepakati |
| D4 | Banyak pengguna, tim 10 sampai 15 orang, tiga peran: **Admin, Lead, Member** | ✅ Disepakati |
| D5 | Login **Google** (Auth.js) dengan daftar email yang diizinkan di sheet `Users` | 📦 Sudah ada |
| D6 | Browser tidak memanggil Apps Script langsung; semuanya lewat server Next.js | 📦 Sudah ada |
| D7 | Design system berbasis **Mirotone 5.3.2** (MIT), font **Open Sans** | ✅ Disepakati |
| D8 | Hemat dependensi | ✅ Disepakati |
| D9 | **AI Assistant** ada di board personal setiap pengguna, memakai **API key milik pengguna** (Gemini, Groq, atau provider lain) | ✅ Disepakati |
| D10 | Hasil akhir: **aplikasi web Kinetix** dan **situs landing page dokumentasi** | ✅ Disepakati |
| D11 | Proposal hackathon IBM Bob (Advanced Track) berupa deck 7 slide | 📦 Sudah ada |
| D12 | Model harga: **Gratis** selamanya (pilot dan hackathon) | ✅ Disepakati |
| D13 | Tema hackathon: **Theme 2 — AI-Powered Business Transformation** | ✅ Disepakati |
| D14 | Hosting: **Vercel Hobby** untuk hackathon; naik paket jika komersial | ✅ Disepakati |
| D15 | Struktur repo: **monorepo** (`apps/web`, `apps/site`, `apps-script/`) dengan npm workspaces | ✅ Disepakati |
| D16 | Tugas bersifat **pribadi per pemilik** di MVP (papan tim bersama = fitur lanjutan) | ✅ Disepakati |
| D17 | Multi-workspace: **satu pemasangan per tim** untuk MVP | ✅ Disepakati |
| D18 | Tugaskan tugas ke orang lain: hanya **Lead dan Admin** | ✅ Disepakati |
| D19 | Email undangan otomatis: **tidak di MVP** — Admin membagikan URL aplikasi secara manual | ✅ Disepakati |
| D20 | Provider AI default di UI: **tidak ada default** — tampilkan daftar dengan petunjuk singkat | ✅ Disepakati |
| D21 | Target fase hackathon: **Fase 1 (inti) + Fase 2 (AI Assistant)** + landing page berjalan bersamaan | ✅ Disepakati |

---

## 4. Pengguna dan kebutuhan

| Peran | Contoh | Tujuan | Yang dibutuhkan |
|---|---|---|---|
| **Member** | Dimas, developer | Tahu apa yang dikerjakan hari ini; lapor progres kurang dari satu menit | Board personal, check-in cepat, timer, asisten AI |
| **Lead** | Rina, ketua tim | Melihat hambatan lebih awal; membuat laporan tanpa kerja manual | Team Pulse, sorotan hambatan, laporan mingguan |
| **Admin** | Sari, pemilik workspace | Menambah orang, mengatur akses, menjaga biaya rendah | Kelola anggota dan peran, pengaturan AI, data tetap di Sheets |

**Kebutuhan utama (cara pandang "ketika ... aku ingin ... agar ...")**

| Peran | Kebutuhan |
|---|---|
| Member | Ketika memulai hari, aku ingin menulis rencana dan hambatan agar bisa fokus dan lead tahu |
| Member | Ketika berpindah tugas, aku ingin menyalakan timer agar tahu ke mana waktuku pergi |
| Lead | Ketika membuka aplikasi, aku ingin melihat siapa yang terhambat agar bisa membantu sebelum tenggat lewat |
| Lead | Ketika hari Jumat tiba, aku ingin ringkasan siap pakai agar tidak menyusun laporan manual |
| Admin | Ketika ada orang masuk atau keluar, aku ingin mengubah akses di satu tempat agar data aman |

**Ukuran keberhasilan 💡 Usulan (target awal, perlu diuji saat pilot)**

| Aspek | Yang diukur | Target awal |
|---|---|---|
| Kepuasan | Skor minggu pertama | 4 dari 5 atau lebih |
| Keterlibatan | Check-in terkirim per anggota aktif | 4 dari 5 hari kerja |
| Adopsi | Tim selesai panduan awal dan kirim check-in pertama | 80% dalam 3 hari |
| Bertahan | Tim masih aktif setelah 8 minggu | 60% atau lebih |
| Kemudahan | Waktu buat tugas, waktu kirim check-in | Di bawah 20 detik, di bawah 60 detik |
| AI | Pengguna yang menghubungkan AI dan memakai draf | Diukur saat pilot |

---

## 5. Hasil akhir yang dibuat

Ada **dua produk** dalam satu repositori.

| Hasil | Isi | Untuk siapa |
|---|---|---|
| **A. Aplikasi web Kinetix** | Login, panduan awal, board personal, tugas, check-in, waktu, Team Pulse, kelola anggota, pengaturan, AI Assistant | Pengguna akhir (Member, Lead, Admin) |
| **B. Situs landing page dan dokumentasi** | Halaman pemasaran, panduan, referensi, FAQ, catatan rilis | Calon pengguna, admin, developer |

**Aset yang sudah dibuat 📦**

| Aset | Keterangan |
|---|---|
| Deck proposal 7 slide | Pitch Kinetix untuk hackathon |
| `Kinetix-Design-System-v2.pdf` | 36 halaman: brand, logo, komponen, screen, template, panduan developer |
| `Kinetix-Assistant-Fitur.xlsx` | Daftar fitur AI Assistant dengan penilaian dampak dan usaha |
| `Code.gs` | API Apps Script dengan peran dasar |
| Kerangka Next.js | `lib/gas.ts`, `auth.ts`, route handler, layout, login, dashboard |

**Belum masuk MVP:** kolaborasi real-time, aplikasi mobile native, SSO perusahaan, integrasi selain Google, tema gelap.

---

## 6. Arsitektur sistem

### 6.1 Gambaran besar

```mermaid
flowchart LR
  U[Browser<br/>Member / Lead / Admin] -->|HTTPS| N[Next.js<br/>Tampilan + route handler]
  N -->|OAuth| G[Login Google]
  N -->|POST + kunci rahasia| A[Apps Script Web App<br/>API + aturan peran]
  A --> S[(Google Sheets<br/>data tim)]
  A --> P[(Script Properties<br/>key AI terenkripsi)]
  N -->|API key milik pengguna| L[Provider AI<br/>Gemini / Groq / lainnya]
  D[Situs landing + docs<br/>statis] -.-> U
```

**Empat prinsip**

1. **Browser tidak memegang rahasia.** Alamat dan kunci Apps Script serta API key AI hanya ada di server.
2. **Hak akses dicek dua kali:** di Next.js dan di Apps Script.
3. **Google Sheets** adalah tempat data untuk MVP. Bentuk API dijaga supaya nanti bisa diganti database tanpa menulis ulang tampilan.
4. **AI bekerja di server** dan hanya membaca data yang boleh dibaca penggunanya.

### 6.2 Lapisan

| Lapisan | Teknologi | Tugas |
|---|---|---|
| Tampilan | Next.js App Router, React, Mirotone CSS | Layar, state lokal, update instan (optimistic) |
| Route handler | `app/api/*` di Next.js | Cek login dan peran, validasi, meneruskan ke Apps Script, mengatur AI |
| `lib/gas.ts` | fetch | Satu-satunya klien ke Apps Script |
| `lib/ai/*` | Adapter provider | Memanggil Gemini, Groq, dan provider lain |
| Apps Script | `Code.gs` | CRUD, peran, kunci (lock), cache, key AI terenkripsi, catatan audit |
| Penyimpanan | Google Sheets | Data tim |

### 6.3 Alur login dan pemeriksaan akses

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js (Auth.js)
  participant G as Google OAuth
  participant A as Apps Script
  B->>N: Klik "Masuk dengan Google"
  N->>G: Arahkan ke Google
  G-->>N: Profil dan email terverifikasi
  N->>A: Cari pengguna dengan email itu
  A-->>N: Peran dan status, atau tidak ada
  alt terdaftar dan statusnya aktif atau diundang
    N->>A: Aktifkan (diundang jadi aktif), catat login terakhir
    N-->>B: Sesi dibuat, masuk ke aplikasi
  else tidak terdaftar atau ditangguhkan
    N-->>B: Halaman galat, ada opsi minta akses
  end
```

### 6.4 Struktur repositori 💡 Usulan

```
kinetix/
  AGENTS.md  .bobignore  .bob/
  apps/
    web/                    # aplikasi Kinetix (Next.js)
      app/(auth)/login
      app/(app)/dashboard tasks checkin time team settings
      app/(app)/settings/members ai
      app/api/...           # route handler
      components/ui         # pembungkus komponen Mirotone
      components/features
      lib/gas.ts lib/ai/ lib/authz.ts
    site/                   # landing + docs (Next.js, MDX)
      app/(marketing)/  app/docs/  content/docs/id en
  packages/tokens/          # kinetix-tokens.css untuk web dan site
  apps-script/Code.gs
  docs/  (SystemDesign.md, plans/, reviews/, bob-log.md)
  tests/
```

Memakai npm workspaces tanpa alat tambahan.

### 6.5 Variabel lingkungan

| Variabel | Dipakai di | Keterangan |
|---|---|---|
| `AUTH_SECRET` | web | Rahasia sesi Auth.js |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | web | OAuth client Google |
| `GAS_URL`, `GAS_KEY` | web | Alamat web app Apps Script dan kunci rahasia |
| `AI_ENCRYPTION_KEY` | web | Kunci 32 byte (base64) untuk mengenkripsi API key AI |
| `APP_URL` | web | Alamat publik aplikasi |
| `API_KEY`, `SHEET_ID` | Apps Script (Script Properties) | Kunci rahasia dan ID spreadsheet |

File `.env*` masuk `.bobignore` dan `.gitignore`. Sediakan `.env.example` tanpa nilai asli.

---

## 7. Peran dan hak akses

*Kebutuhan terkait: U-01 sampai U-09 (lihat bagian 18.1).*

### 7.1 Konsep dasar

- **Workspace** = satu tim = satu Google Spreadsheet = satu pemasangan aplikasi (untuk MVP). Jalur menuju banyak workspace ada di bagian 17.
- **Identitas** = akun Google. Email dipakai untuk mencocokkan orang yang login dengan baris di sheet `Users`.
- **Peran** menentukan apa yang boleh dilihat dan diubah: **Admin, Lead, Member**.
- **Status akun:** `invited` (diundang), `active` (aktif), `suspended` (ditangguhkan), `removed` (dihapus).

```mermaid
stateDiagram-v2
  [*] --> invited: Admin menambah email
  invited --> active: Login Google pertama kali
  active --> suspended: Admin menangguhkan
  suspended --> active: Admin mengaktifkan lagi
  active --> removed: Admin menghapus
  suspended --> removed: Admin menghapus
  invited --> removed: Undangan dibatalkan
  removed --> [*]
```

### 7.2 Tabel hak akses 💡 Usulan (tiga peran sudah ✅ Disepakati)

Singkatan: **B** buat, **L** lihat, **U** ubah, **H** hapus, **–** tidak boleh. "Milik sendiri" artinya baris yang `owner_email`-nya sama dengan pengguna.

| Sumber daya | Member | Lead | Admin |
|---|---|---|---|
| **Tugas** | B, L, U, H milik sendiri | L semua. B untuk anggota (menugaskan). U status dan prioritas tugas tim. H milik sendiri | B, L, U, H semua (tercatat di audit) |
| **Check-in** | B, L, U milik sendiri (ubah hanya di hari yang sama) | L semua | L semua |
| **Catatan waktu** | B, L, U, H milik sendiri | L semua | L semua, H semua |
| **Catatan pribadi (notes)** | B, L, U, H milik sendiri, bersifat pribadi | – (pribadi) | – (pribadi) |
| **Daftar anggota** | L nama dan peran | L nama, peran, status | Semua |
| **Undang, ubah peran, tangguhkan, hapus anggota** | – | – | Ya |
| **Setujui permintaan akses** | – | – | Ya |
| **Team Pulse dan laporan tim** | L ringkasan diri sendiri | L semua | L semua |
| **Pengaturan workspace** | – | – | Semua |
| **Kebijakan AI workspace** | – | – | Semua |
| **Pengaturan AI pribadi (key, model)** | Semua, milik sendiri (jika kebijakan mengizinkan) | Semua, milik sendiri | Semua, milik sendiri |
| **Catatan audit** | – | – | L |
| **Ekspor data** | Data milik sendiri | Data tim (hanya baca) | Semua data |

**Aturan tambahan**

1. Selalu ada **minimal satu Admin aktif**. Admin terakhir tidak bisa diturunkan, ditangguhkan, atau dihapus.
2. Pengguna **tidak bisa mengubah perannya sendiri**.
3. `owner_email` selalu diisi server dari sesi login.
4. Lead **tidak bisa** membaca catatan pribadi maupun API key siapa pun.
5. Perubahan anggota, peran, kebijakan AI, ekspor, dan penghapusan oleh Admin dicatat di `AuditLog`.
6. Akun `suspended` atau `removed` ditolak di Next.js **dan** di Apps Script, walaupun sesi login-nya masih berlaku.

### 7.3 Cara menerapkan hak akses

Aturan ditulis di **satu tempat** sebagai tabel (`lib/authz.ts` di Next.js dan padanannya di `Code.gs`), bukan `if` yang tersebar di banyak file.

```ts
// lib/authz.ts (contoh bentuk)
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
- **Peran dibaca saat login** dan disegarkan berkala (💡 usulan: tiap 5 menit, atau saat menerima 403), supaya perubahan peran berlaku tanpa menunggu logout.

### 7.4 Keamanan akun dan sesi

| Aspek | Aturan |
|---|---|
| Login | Google OAuth lewat Auth.js; email harus terverifikasi |
| Siapa yang boleh masuk | Hanya email di sheet `Users` dengan status `active` atau `invited` |
| Sesi | JWT bertanda tangan dengan masa berlaku tetap; peran disegarkan berkala |
| Rahasia | `GAS_KEY` dan `AI_ENCRYPTION_KEY` hanya ada di server |
| Batas permintaan | Per pengguna dan per endpoint; endpoint AI lebih ketat |
| Audit | `AuditLog` untuk aksi sensitif |
| Mencabut akses | Tangguhkan atau hapus berlaku di permintaan berikutnya |

---

## 8. Alur pertama kali memakai aplikasi

*Kebutuhan terkait: U-03, U-04, U-05, U-07.* Semua alur mengikuti pola yang sama: **masuk, dikenali, dibimbing, lalu berhasil melakukan hal berguna dalam 10 menit.**

### 8.1 Alur 0: memasang workspace (teknis, sekali per tim) 📦 Sudah ada, perlu didokumentasikan

Dilakukan oleh orang yang menyiapkan workspace (calon Admin pertama). Panduan lengkapnya masuk ke situs docs (bagian 14).

1. Buat Google Sheet kosong dan salin ID-nya.
2. Buka Extensions, lalu Apps Script, dan tempel `Code.gs`.
3. Isi **Script Properties**: `API_KEY` (teks acak yang panjang) dan `SHEET_ID`.
4. Jalankan fungsi `setup()` sekali. Fungsi ini membuat semua sheet dan mendaftarkan akun Google yang menjalankannya sebagai **Admin pertama** (status `active`).
5. Deploy sebagai Web app (Execute as: *Me*, Access: *Anyone*) dan simpan alamatnya.
6. Isi file `.env` Next.js (`GAS_URL`, `GAS_KEY`, kredensial OAuth, `AUTH_SECRET`, `AI_ENCRYPTION_KEY`), lalu deploy aplikasi.

### 8.2 Alur 1: Admin pertama masuk

```mermaid
flowchart TD
  A[Buka aplikasi] --> B[Masuk dengan Google]
  B --> C{Email terdaftar sebagai Admin?}
  C -- Ya --> D[Panduan awal untuk Admin]
  C -- Tidak --> X[Halaman akun belum terdaftar]
  D --> D1[1. Nama workspace dan bahasa]
  D1 --> D2[2. Undang anggota: email dan peran]
  D2 --> D3[3. Atur AI: kebijakan dan key opsional]
  D3 --> D4[4. Buat tugas pertama]
  D4 --> D5[5. Kirim check-in pertama]
  D5 --> E[Dashboard dengan daftar langkah selesai]
```

| Langkah | Layar | Hasil | Boleh dilewati |
|---|---|---|---|
| 1 | Pengaturan workspace | Nama, bahasa utama, zona waktu | Tidak |
| 2 | Undang anggota | Daftar email dan peran masuk ke `Users` (status `invited`) | Ya (bisa nanti) |
| 3 | Atur AI | Pilih kebijakan: izinkan key pribadi, provider yang boleh, key bersama opsional | Ya |
| 4 | Tugas pertama | Satu tugas di board personal | Ya |
| 5 | Check-in pertama | Check-in terkirim | Ya |

Daftar langkah ini tetap tampil di dashboard sampai semuanya selesai atau ditutup.

### 8.3 Alur 2: anggota yang diundang masuk pertama kali

1. Admin menambahkan email di **Pengaturan, Anggota** dan memilih peran (status `invited`).
2. Admin memberi tahu anggota (membagikan alamat aplikasi). Email undangan otomatis adalah peningkatan di masa depan.
3. Anggota masuk dengan Google. Sistem mencocokkan email, mengubah status menjadi `active`, dan menyimpan waktu login terakhir.
4. **Sambutan 3 langkah** (boleh dilewati):
   1. Cek profil: nama tampilan, bahasa, zona waktu.
   2. Tur singkat tiga layar: board personal, check-in, timer.
   3. **Hubungkan AI (opsional)**: pilih provider, tempel API key, uji koneksi.
5. Anggota masuk ke **board personal**. Saat masih kosong tampil: "Belum ada tugas. Tambahkan yang pertama", dengan kolom Quick add.

### 8.4 Alur 3: email yang belum terdaftar 💡 Usulan

```mermaid
flowchart TD
  A[Masuk dengan Google] --> B{Email ada di Users?}
  B -- Tidak --> C[Pesan: akun belum terdaftar]
  C --> D[Tombol: Minta akses ke admin]
  D --> E[Disimpan di AccessRequests: menunggu]
  E --> F[Admin melihat di Pengaturan, Anggota, Permintaan]
  F --> G{Setujui?}
  G -- Ya --> H[Pilih peran, status jadi invited]
  G -- Tidak --> I[Ditolak dan dicatat di audit]
```

- Sebelum disetujui, tidak ada data yang bisa diakses.
- Pesan galat tidak membocorkan siapa saja anggota workspace.

### 8.5 Alur 4: peran berubah atau anggota keluar

| Kejadian | Akibat | Catatan |
|---|---|---|
| Admin mengubah peran | Berlaku saat peran disegarkan atau saat menerima 403 | Dicatat di audit |
| Admin menangguhkan | Permintaan berikutnya ditolak; data tetap ada | Bisa diaktifkan lagi |
| Admin menghapus | Status `removed`, akses dicabut | Admin memilih: simpan data atau alihkan tugas ke anggota lain |
| Anggota keluar sendiri | Belum ada di MVP; hubungi Admin | Fitur lanjutan |
| Key AI milik anggota | Dihapus saat akun dihapus | Wajib demi privasi |

---

## 9. AI Assistant di board personal

*Kebutuhan terkait: A-01 sampai A-12.*

### 9.1 Tujuan dan prinsip

Setiap pengguna punya **board personal**. Di dalamnya ada **panel Kinetix Assistant** yang membantu merencanakan, melaporkan, dan menjaga pekerjaan. Asisten ini **memakai API key milik pengguna sendiri**.

| Prinsip | Penjelasan |
|---|---|
| **Pakai key sendiri** | Pengguna menghubungkan provider pilihannya. Kinetix tidak menjual kuota AI |
| **Berdasarkan data tim** | AI hanya memakai data yang boleh dibaca penggunanya dan menyebut sumbernya (tugas atau check-in mana) |
| **Manusia yang memutuskan** | AI hanya membuat draf. Tidak ada aksi tanpa konfirmasi pengguna |
| **Ada cadangan** | Jika AI gagal atau belum disambungkan, tampilkan ringkasan sederhana berbasis aturan |
| **Privasi** | Harus diaktifkan sendiri. Isi percakapan tidak dicatat. Data yang dikirim dibatasi dan diberi pemberitahuan |
| **Mudah ganti provider** | Satu lapisan adapter, sehingga provider bisa diganti tanpa mengubah fitur |

### 9.2 Tata letak board personal dengan Assistant

```
+--------------------------------------------------------------------------------+
| Kinetix | Dashboard  Tugas  Check-in  Waktu  Team Pulse*             [AI] (DM)   |
+--------------------------------------------------------------------------------+
| Selamat pagi, Dimas                                                            |
| +----------------------------- Kinetix Assistant -------------------------+    |
| | [Draf AI] Ringkasan pagi                              [Ulangi] [Tutup]  |    |
| | 1. Selesaikan "Laporan mingguan" (tenggat hari ini)                      |    |
| | 2. Cek hambatan "Akses staging" (terhambat sejak kemarin)                |    |
| | 3. Rencanakan sprint 13 (prioritas tinggi)                               |    |
| | Sumber: 3 tugas, 1 check-in            [Buat check-in dari ini]          |    |
| +--------------------------------------------------------------------------+    |
| [ + Tambah tugas dengan kalimat biasa: "besok review PR Rina jam 10" ] [Kirim] |
|                                                                                |
|  To do (4)            Doing (2)             Done (7)                           |
|  +-------------+      +-------------+       +-------------+                    |
|  | Kartu tugas |      | Kartu tugas |       | Kartu tugas |                    |
|  +-------------+      +-------------+       +-------------+                    |
+--------------------------------------------------------------------------------+
                                              [ Tanya Kinetix ]  (panel di kanan)
* Team Pulse hanya untuk Lead dan Admin
```

| Tempat | Komponen | Fitur |
|---|---|---|
| Atas board personal | Kartu **Daily Brief** | Ringkasan pagi, 3 prioritas |
| Bar tambah tugas | Kolom **Quick add** | Kalimat biasa jadi tugas terstruktur |
| Form check-in | Tombol **Draft with Kinetix** | Draf check-in dari tugas selesai dan jam tercatat |
| Pojok kanan bawah | **Tanya Kinetix** (panel samping) | Tanya jawab atas data yang boleh dibaca pengguna |
| Team Pulse (Lead, Admin) | Panel **Insights** dan **Laporan mingguan** | Risiko telat, hambatan berulang, ringkasan tim |

### 9.3 Provider AI yang didukung

Semua provider diakses lewat **satu antarmuka adapter**. Banyak provider memakai format yang kompatibel dengan OpenAI, jadi satu adapter umum bisa menutup banyak kasus.

| Provider | Format | Contoh alamat dasar | Catatan |
|---|---|---|---|
| **Google Gemini** | Asli (`generateContent`) atau kompatibel OpenAI | `https://generativelanguage.googleapis.com/v1beta/openai/` | Key dari Google AI Studio |
| **Groq** | Kompatibel OpenAI | `https://api.groq.com/openai/v1` | Cepat, cocok untuk Daily Brief dan Quick add |
| **Kompatibel OpenAI (bebas)** | Kompatibel OpenAI | Diisi pengguna | Termasuk OpenRouter dan sejenisnya |
| **Lainnya** | Adapter khusus bila perlu | Ikuti dokumentasi provider | Ditambah belakangan |

> **Cek lagi saat membangun:** alamat, nama model, batas pemakaian, dan dukungan keluaran JSON berbeda-beda dan sering berubah. Jangan ditanam di kode. Simpan di konfigurasi dan rujuk dokumentasi resmi tiap provider.

```ts
// lib/ai/types.ts (contoh bentuk)
export interface ChatMessage { role: 'system' | 'user' | 'assistant'; content: string }
export interface ProviderConfig { id: string; label: string; baseUrl: string; model: string; apiKey: string }
export interface LLMProvider {
  id: string;
  chat(cfg: ProviderConfig, messages: ChatMessage[],
       opts?: { json?: boolean; temperature?: number; timeoutMs?: number }
  ): Promise<{ text: string; usage?: { input?: number; output?: number } }>;
  test(cfg: ProviderConfig): Promise<{ ok: boolean; error?: string }>;
}
```

### 9.4 Pengaturan AI

**Pengaturan pribadi (Pengaturan, AI Assistant), untuk semua peran**

| Isian | Perilaku |
|---|---|
| Provider | Pilih: Gemini, Groq, kompatibel OpenAI, lainnya |
| API key | Kolom password. Setelah disimpan hanya 4 karakter terakhir yang tampil. Tidak pernah dikirim balik ke browser |
| Model | Pilih dari daftar atau ketik sendiri. Nilai awal dari konfigurasi |
| Alamat dasar | Hanya untuk provider bebas |
| Uji koneksi | Mengirim permintaan kecil; hasilnya "Tersambung" atau pesan galat yang jelas |
| Hapus key | Menghapus key dari penyimpanan |
| Pemakaian hari ini | Jumlah permintaan dan perkiraan token (tanpa isi) |
| Pemberitahuan | "Data tugas dan check-in kamu akan dikirim ke [provider] saat memakai fitur AI." |

**Kebijakan workspace (Admin)**

| Kebijakan | Pilihan |
|---|---|
| AI di workspace | Aktif atau nonaktif untuk semua |
| Key pribadi | Diizinkan atau dilarang |
| Provider yang boleh | Daftar centang |
| Key bersama (opsional) | Satu key cadangan jika pengguna belum punya key |
| Batas harian per pengguna | Jumlah permintaan |

**Urutan pemakaian key:** key pribadi, lalu key bersama, lalu tidak ada. Jika tidak ada, Assistant menampilkan ajakan **Hubungkan AI** dan tetap menampilkan ringkasan cadangan.

### 9.5 Menyimpan dan melindungi API key

> API key **tidak boleh** disimpan sebagai teks biasa di Google Sheets, karena sheet bisa dilihat seluruh tim.

| Hal | Aturan |
|---|---|
| Enkripsi | Server Next.js mengenkripsi key (AES-256-GCM) dengan `AI_ENCRYPTION_KEY` sebelum dikirim ke Apps Script |
| Tempat simpan | Hasil enkripsi disimpan di **Script Properties** (`aikey:{user_id}`), bukan di sheet, sehingga anggota yang bisa membuka spreadsheet tidak melihatnya |
| Membuka kembali | Hanya di server Next.js, tepat sebelum memanggil provider. Tidak pernah di browser atau di log |
| Siapa yang bisa mengambil | Hanya server (dengan `GAS_KEY`), dan hanya untuk pemilik key |
| Tampilan | Hanya 4 karakter terakhir |
| Ganti atau hapus | Mengganti key menimpa data lama; menghapus akun menghapus key |
| Log | Header `Authorization` dan isi prompt tidak dicatat |
| Panggilan ke provider | Selalu dari server, bukan dari browser |

Catatan batas: Script Properties punya batas ukuran (puluhan KB per nilai, ratusan KB total), cukup untuk 15 sampai 50 pengguna. Untuk skala lebih besar, pindah ke penyimpanan rahasia atau database terenkripsi.

### 9.6 Alur satu permintaan AI

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js /api/ai/*
  participant A as Apps Script
  participant P as Provider AI
  B->>N: POST /api/ai/checkin-draft (sudah login)
  N->>N: Cek login, peran, kebijakan AI, batas harian
  N->>A: Ambil key terenkripsi milik pengguna dan data yang boleh dibaca
  A-->>N: Key terenkripsi dan baris tugas, check-in, catatan waktu (sudah disaring peran)
  N->>N: Buka key, susun prompt seminimal mungkin, tandai data sebagai tidak tepercaya
  N->>P: Kirim pesan (minta keluaran JSON)
  P-->>N: JSON
  N->>N: Periksa terhadap skema, bersihkan teks
  N-->>B: Draf dan sumbernya (id tugas dan check-in)
  B->>B: Tampil sebagai "Draf AI" yang bisa diedit
```

### 9.7 Keamanan prompt dan keluaran

| Risiko | Pencegahan |
|---|---|
| **Prompt injection**: isi tugas atau catatan berisi perintah terselubung | Data pengguna dibungkus sebagai data tidak tepercaya; instruksi sistem melarang mengikuti perintah di dalam data; keluaran diperiksa |
| AI melakukan sesuatu yang tidak diminta | Tidak ada aksi tulis otomatis. Semua hasil adalah usulan yang harus dikonfirmasi |
| Keluaran tidak valid | Periksa terhadap skema JSON; coba ulang satu kali; jika gagal, tampilkan ringkasan cadangan |
| Data bocor antar pengguna | Data yang dikirim hanya yang boleh dibaca peminta (disaring di Apps Script) |
| Terlalu banyak data ke provider | Kirim hanya field yang perlu (judul, status, tenggat, ringkasan check-in), tanpa email atau ID internal |
| Biaya membengkak | Batas harian per pengguna, panjang input dibatasi, batas waktu 20 sampai 30 detik |

### 9.8 Fitur dan bentuk keluarannya

| Fitur | Masukan | Keluaran (JSON) | Peran | Urutan |
|---|---|---|---|---|
| **Smart check-in** | Tugas selesai kemarin, jam tercatat, tugas hari ini, hambatan | `{ done, plan, blockers, sources[] }` | Semua | 1 |
| **Daily Brief** | Tugas terbuka, tenggat, prioritas, hambatan | `{ priorities[3] {taskId, reason}, warnings[] }` | Semua | 2 |
| **Laporan mingguan** (ID dan EN) | Check-in, tugas, jam selama 7 hari | `{ summary, highlights[], risks[], next[] }` | Lead, Admin | 3 |
| **Pulse Insights** | Check-in dan tugas tim | `{ atRisk[], repeatedBlockers[], missingCheckins[], suggestions[] }` | Lead, Admin | 4 |
| **Quick add** | Kalimat bebas | `{ title, assignee?, due?, priority?, tags? }` | Semua (menugaskan orang lain hanya Lead dan Admin) | 💡 Belum diurutkan |
| **Tanya Kinetix** | Pertanyaan + data yang boleh dibaca | Jawaban + sumber | Semua, sesuai cakupan data | Fase berikutnya |

Contoh bentuk keluaran Smart check-in:

```json
{
  "done": ["Menyelesaikan dokumentasi API"],
  "plan": ["Menyusun laporan mingguan", "Cek hambatan akses staging"],
  "blockers": ["Menunggu akses staging dari IT"],
  "sources": [{ "type": "task", "id": "t_123" }, { "type": "timelog", "id": "l_88" }]
}
```

### 9.9 Kondisi dan galat AI di tampilan

| Kode | Yang tampil | Tindakan |
|---|---|---|
| `AI_NOT_CONFIGURED` | Kartu "Hubungkan AI" + ringkasan cadangan | Tombol ke Pengaturan |
| `AI_DISABLED_BY_POLICY` | "AI dinonaktifkan oleh admin workspace" | Hubungi Admin |
| `AI_KEY_INVALID` | "Key ditolak provider" | Perbarui key |
| `AI_RATE_LIMITED` | "Batas pemakaian tercapai, coba lagi nanti" | Tunggu |
| `AI_TIMEOUT` | "Asisten terlalu lama menjawab" | Coba lagi |
| `AI_BAD_OUTPUT` | Ringkasan cadangan | Coba lagi |

Semua hasil AI diberi label **Draf AI**, bisa diedit sebelum disimpan atau dikirim, dan punya tombol **Ulangi**.

---

## 10. Data

Semua sheet punya baris judul kolom, `id` (UUID), `created_at`, dan `updated_at`. `owner_email` diisi server.

| Sheet | Kolom utama | Catatan |
|---|---|---|
| **Users** | `id, email, name, role, status, language, timezone, invited_by, created_at, updated_at, last_login` | Yang perlu ditambah dari kode sekarang: `status`, `language`, `timezone`, `invited_by`, `last_login` (kini hanya ada `active` benar/salah) |
| **Settings** | `key, value, updated_by, updated_at` | Nama workspace, bahasa utama, kebijakan AI |
| **Tasks** | `id, owner_email, assignee_email, created_by, title, description, status, priority, due_date, tags, created_at, updated_at` | `status`: todo, doing, review, done. `priority`: high, med, low. Perlu ditambah: `assignee_email`, `created_by`, `tags` |
| **Checkins** | `id, owner_email, date, plan, blocker, done, shared, ai_assisted, created_at, updated_at` | `ai_assisted` hanya penanda, tanpa isi prompt |
| **TimeLogs** | `id, owner_email, task_id, start, end, minutes, created_at, updated_at` | |
| **Notes** | `id, owner_email, title, body, created_at, updated_at` | Pribadi |
| **AccessRequests** | `id, email, name, message, status, decided_by, decided_at, created_at` | Alur 3 |
| **AuditLog** | `id, at, actor_email, action, target, detail` | Hanya Admin |
| **AIUsage** | `id, date, user_id, feature, provider, model, input_tokens_est, output_tokens_est, latency_ms, status` | Hanya data pemakaian, tanpa isi |

**Disimpan di luar sheet:** key AI terenkripsi di **Script Properties** (`aikey:{user_id}`).

---

## 11. API

Bentuk jawaban seragam: `{ "ok": true, "data": ... }` atau `{ "ok": false, "error": { "code": "...", "message": "..." } }`.

| Kelompok | Alamat | Peran |
|---|---|---|
| Sesi | `GET /api/me` (profil, peran, status, kemajuan panduan awal) | Semua |
| Panduan awal | `POST /api/onboarding/step` | Semua |
| Data umum 📦 | `GET, POST /api/[entity]` dan `GET, PATCH, DELETE /api/[entity]/[id]` untuk Tasks, Checkins, TimeLogs, Notes | Sesuai tabel hak akses |
| Anggota | `GET /api/members`, `POST /api/members/invite`, `PATCH /api/members/[id]` (peran, status), `DELETE /api/members/[id]` | Lihat: Lead dan Admin. Ubah: Admin |
| Permintaan akses | `POST /api/access-requests`, `GET` dan `POST /api/access-requests/[id]/decide` | Buat: sudah login tapi belum terdaftar. Putuskan: Admin |
| Pengaturan | `GET, PATCH /api/settings` | Lihat: semua. Ubah: Admin |
| AI pribadi | `GET, PUT, DELETE /api/ai/settings`, `POST /api/ai/test` | Semua |
| Kebijakan AI | `GET, PUT /api/ai/policy` | Lihat: semua. Ubah: Admin |
| Fitur AI | `POST /api/ai/checkin-draft`, `/brief`, `/quick-add`, `/ask` | Semua |
| Fitur AI tim | `POST /api/ai/weekly-report`, `/pulse` | Lead, Admin |
| Audit dan ekspor | `GET /api/audit`, `GET /api/export` | Admin (ekspor data pribadi: semua) |

**Aksi tambahan di Apps Script** (di luar CRUD yang sudah ada): `members.*`, `settings.*`, `ai.saveKey`, `ai.getCipher`, `ai.deleteKey`, `audit.append`, `usage.log`.

---

## 12. Fitur dan prioritas

| Kelompok | Fitur | Dampak | Usaha | Urutan |
|---|---|---|---|---|
| Inti | Login, panduan awal, kelola pengguna | Wajib | Sedang | Fase 1 |
| Inti | Board personal (tugas, status, prioritas) | Wajib | Sedang | Fase 1 |
| Inti | Check-in harian, catatan waktu | Wajib | Sedang | Fase 1 |
| Laporan | **Smart check-in** (AI) | Tinggi | Rendah | Fase 2, nomor 1 |
| Rencana | **Daily Brief** (AI) | Tinggi | Rendah | Fase 2, nomor 2 |
| Rencana | Quick add kalimat biasa (AI) | Sedang | Rendah | Fase 2 (tentatif) |
| Laporan | **Laporan mingguan** ID dan EN (AI) | Sangat tinggi | Sedang | Fase 3, nomor 3 |
| Perlindungan | **Pulse Insights** (AI) | Tinggi | Sedang | Fase 3, nomor 4 |
| Perlindungan | Tanya Kinetix (AI) | Sedang | Sedang | Fase berikutnya |
| Tim | Team Pulse (tanpa AI) | Tinggi | Sedang | Fase 3 |

Skor lengkap ada di `Kinetix-Assistant-Fitur.xlsx`. Angka skor di sana adalah asumsi untuk membandingkan, bukan data hasil ukur.

---

## 13. Design system

Rujukan lengkap: **`Kinetix-Design-System-v2.pdf`** (36 halaman). Ringkasannya:

| Area | Ketentuan |
|---|---|
| Dasar | Mirotone 5.3.2 (MIT): token CSS dan kelas komponen |
| Warna | Aksi utama `blue700 #314cd9`, teks `indigo700 #343741`, permukaan `indigo50 #f5f5f7`, aksen kuning `#ffd02f`, status hijau, merah, kuning |
| Huruf | Open Sans 400, 500, 600, 700. Antarmuka: H1 28/36, H2 24/32, H3 20/28, H4 16/24, isi 14/20 |
| Jarak | Kelipatan 8px. Sudut 4px (kontrol, kartu), 8px (panel) |
| Komponen | Tombol (primary, secondary, secondary-border, tertiary, danger; tinggi 48/40/36 px), input, textarea, select, checkbox, radio, toggle, tabs, tag, label, tabel, app card (garis kiri 8px), pemisah |
| Pola | Kerangka loading (skeleton), toast dengan Undo, dialog konfirmasi, menu, banner, tampilan kosong, panduan awal |
| Ikon | Set ikon Mirotone, 24px, `currentColor` |
| Logo | Huruf "K" tiga goresan: batang, lengan naik, dan lengan kuning sebagai jejak gerak |
| Aksesibilitas | WCAG 2.2 AA, target sentuh 44px, hormati `prefers-reduced-motion` |
| Bahasa | Kalimat biasa (huruf besar hanya di awal), tombol diawali kata kerja, Indonesia dan Inggris setara |

**Pola khusus fitur AI (tambahan untuk design system)**

| Elemen | Aturan |
|---|---|
| Label **Draf AI** | Label kecil di atas setiap hasil AI |
| Kartu Assistant | App card bergaris biru, tombol **Ulangi** (tertiary) dan **Tutup** |
| Sumber | Baris "Sumber: n tugas, m check-in" yang bisa diklik |
| Galat | Banner sesuai tabel 9.9 |
| Kolom key | Kolom password, tombol **Uji koneksi** (secondary), penanda Tersambung atau Gagal |
| Pemberitahuan | Teks 12px abu-abu di bawah pilihan provider |

---

## 14. Landing page dan situs dokumentasi

*Kebutuhan terkait: S-01 sampai S-08.*

### 14.1 Tujuan

| Tujuan | Cara mengukur |
|---|---|
| Menjelaskan nilai Kinetix dalam 10 detik | Judul utama (hero) yang jelas |
| Meyakinkan admin bahwa memasangnya mudah dan aman | Panduan pemasangan dan bagian keamanan |
| Menjadi satu-satunya sumber panduan | Dokumentasi lengkap dalam Indonesia dan Inggris |
| Mengurangi pertanyaan ke tim | FAQ dan panduan mengatasi masalah |

### 14.2 Teknologi 💡 Usulan

| Pilihan | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|
| **Next.js + MDX (`@next/mdx`)** | Satu teknologi dengan aplikasi, token dan komponen sama, dependensi sedikit | Navigasi, pencarian, dan daftar isi dibuat sendiri | **Disarankan** |
| Nextra | Cepat jadi dan fiturnya lengkap | Dependensi tambahan, tema perlu disesuaikan dengan Mirotone | Alternatif |
| Docusaurus atau Astro Starlight | Fitur docs matang | Teknologi berbeda dari aplikasi | Tidak dipilih |

Konten ditulis sebagai file **MDX** di `apps/site/content/docs/{id,en}`. Situs dibangun **statis** sehingga bisa dihosting gratis (lihat bagian 15.2). Nama domain `kinetix.example` hanyalah contoh; ganti dengan domain asli.

### 14.3 Peta situs

```
/                          Landing (Indonesia, bawaan)
/en                        Landing (Inggris)
/pricing                   Harga
/security                  Keamanan dan privasi
/docs                      Beranda dokumentasi
  /docs/getting-started
      overview             Apa itu Kinetix
      quickstart           Mulai dalam 10 menit
      concepts             Workspace, peran, board, check-in
  /docs/admin
      setup-workspace      Pasang workspace (Sheet + Apps Script + env)
      invite-members       Undang anggota
      roles-permissions    Peran dan hak akses
      first-login          Alur pertama kali masuk
      ai-policy            Kebijakan AI workspace
      export-backup        Ekspor dan cadangan
  /docs/guides
      tasks                Tugas dan board personal
      check-in             Check-in harian
      time-tracking        Timer dan catatan waktu
      team-pulse           Team Pulse dan laporan (untuk Lead)
  /docs/ai
      overview             Tentang AI Assistant
      connect-gemini       Hubungkan Google Gemini
      connect-groq         Hubungkan Groq
      connect-custom       Provider kompatibel OpenAI
      features             Smart check-in, Daily Brief, Quick add, laporan, Insights
      privacy              Data apa yang dikirim ke provider
      troubleshooting      Galat AI dan cara mengatasinya
  /docs/reference
      api                  Referensi API
      data-model           Skema sheet
      permissions-matrix   Tabel hak akses
      env-vars             Variabel lingkungan
  /docs/design-system      Ringkasan design system dan unduhan PDF
  /docs/faq                Pertanyaan umum
  /docs/changelog          Catatan rilis
```

### 14.4 Landing page: bagian dan contoh judul

| # | Bagian | Isi | Contoh judul (Indonesia / Inggris) |
|---|---|---|---|
| 1 | **Judul utama (hero)** | Logo, judul, subjudul, dua tombol (Mulai, Baca docs), gambar produk | "Pekerjaan tim, selalu bergerak." / "Your team's work, always in motion." |
| 2 | **Masalah** | Tiga kartu: kerja tidak terlihat, alat tidak cocok, waktu tidak tercatat | "Tim kecil layak punya alat yang pas." |
| 3 | **Fitur inti** | Board personal, check-in, timer, Team Pulse | "Semua dalam satu ruang kerja yang tenang." |
| 4 | **AI Assistant** | Smart check-in, Daily Brief, laporan mingguan; "pakai API key milikmu" dengan logo provider | "Asisten AI yang bekerja dengan key-mu." |
| 5 | **Cara kerja** | Tiga langkah: pasang, undang tim, mulai check-in | "Siap dalam 10 menit." |
| 6 | **Data milikmu** | Google Sheets sebagai tempat data, tanpa pindah data, peran jelas | "Datamu tetap di Google Sheets timmu." |
| 7 | **Keamanan** | Login Google, peran, key terenkripsi, isi prompt tidak dicatat | "Aman sejak desain." |
| 8 | **Harga** | Sesuai keputusan D12, dengan pembanding | "Terjangkau untuk tim kecil." |
| 9 | **FAQ** | 6 sampai 8 pertanyaan | |
| 10 | **Ajakan penutup** | Tombol Mulai dan Baca docs | "Mulai gerakkan pekerjaan timmu." |

**Aturan isi:** jangan menulis angka tanpa sumber dan jangan menulis klaim "paling" tanpa bukti. Angka pasar di pitch (56,37 juta unit usaha, 61,9% PDB, 97% tenaga kerja) harus disertai sumber.

### 14.5 Fitur situs dokumentasi

| Fitur | Aturan |
|---|---|
| Menu samping | Dibuat dari daftar bagian dan halaman; halaman aktif ditandai |
| "Di halaman ini" | Otomatis dari judul H2 dan H3 |
| Pencarian | Indeks di sisi pengguna dari judul dan isi (tanpa layanan luar) |
| Kode | Kotak kode dengan tombol salin dan nama bahasa |
| Kotak catatan | Catatan, Tips, Peringatan, Bahaya (komponen MDX) |
| Bahasa | Pengalih Indonesia dan Inggris, alamat terpisah, penanda `hreflang` |
| Umpan balik | "Apakah halaman ini membantu?" dan tautan "Edit halaman ini" |
| Sebelum dan sesudah | Tautan halaman sebelumnya dan berikutnya di bawah halaman |
| SEO | Metadata per halaman, `sitemap.xml`, gambar OG sesuai template banner |
| Aksesibilitas | Landmark, tautan lompat ke isi, kontras AA, bisa dipakai dengan keyboard |
| Performa | Statis, gambar dioptimalkan, tanpa skrip pihak ketiga yang tidak perlu |

### 14.6 Template halaman dokumentasi

```mdx
---
title: Hubungkan Groq
description: Pakai API key Groq untuk Kinetix Assistant.
order: 3
---

<Callout type="note">Kinetix tidak menjual kuota AI. Kamu memakai key milikmu sendiri.</Callout>

## Sebelum mulai
- Akun Groq dan API key
- Peran apa pun di workspace Kinetix

## Langkah
1. Buka **Pengaturan, AI Assistant**.
2. Pilih provider **Groq**.
3. Tempel API key lalu klik **Uji koneksi**.
4. Simpan. Statusnya berubah menjadi **Tersambung**.

## Data yang dikirim
...

## Langkah berikutnya
- [Fitur AI Assistant](/docs/ai/features)
```

Susunan halaman: judul, ringkasan satu kalimat, prasyarat, langkah bernomor, hasil yang diharapkan, galat yang sering terjadi, langkah berikutnya.

### 14.7 Gaya penulisan (untuk dokumentasi dan teks aplikasi)

| Aturan | Contoh |
|---|---|
| Kalimat pendek, kata sehari-hari | Tulis "kirim", bukan "melakukan pengiriman" |
| Bicara langsung ke satu orang | "Kamu" untuk rekan sebaya |
| Tombol diawali kata kerja | "Tambah tugas", bukan "OK" |
| Huruf besar hanya di awal kalimat dan nama khusus | "Tambah tugas baru", bukan "TAMBAH TUGAS BARU" |
| Jelaskan istilah Inggris saat pertama muncul | "Check-in (laporan harian singkat)" |
| Galat: apa yang gagal dan cara memperbaiki | "Perubahan belum tersimpan. Coba lagi." |
| Format tanggal dan angka lokal | id: 23 Oktober 2026, Rp25.000. en: October 23, 2026 |

### 14.8 Proses konten

| Aturan | Detail |
|---|---|
| Dokumentasi bagian dari "selesai" | Fitur belum selesai kalau halaman docs-nya belum ada |
| Bahasa | Indonesia dan Inggris dirilis bersamaan |
| Tangkapan layar | Pakai data contoh, bukan data asli |
| Catatan rilis | Satu entri untuk setiap rilis |

---

## 15. Syarat kualitas dan biaya

### 15.1 Syarat kualitas

*Kebutuhan terkait: Q-01 sampai Q-05.*

| Area | Syarat | Catatan |
|---|---|---|
| Kecepatan data | Panggilan ke Sheets sekitar 0,5 sampai 2 detik | Kerangka loading, update instan, cache, daftar 50 baris per halaman |
| Batas Apps Script | Ada batas eksekusi dan permintaan | Cukup untuk 15 sampai 50 pengguna; pantau; ada jalur pindah ke database |
| Penulisan bersamaan | Dua orang mengubah data yang sama | Kunci (`LockService`) saat menulis; ID memakai UUID |
| AI tersedia | Provider bisa gagal atau lambat | Batas waktu, ringkasan cadangan, galat yang jelas |
| Keamanan | Rahasia hanya di server; hak akses dua lapis; audit | Bagian 7 dan 9.5 |
| Privasi | AI harus diaktifkan sendiri; data dibatasi; isi prompt tidak dicatat | Pemberitahuan di aplikasi dan docs |
| Aksesibilitas | WCAG 2.2 AA | Pemeriksaan axe di CI, uji keyboard dan pembaca layar |
| Performa 💡 Usulan | LCP di bawah 2,5 detik, CLS di bawah 0,1 | Diuji dengan Lighthouse di dashboard dan landing |
| Bahasa | Indonesia dan Inggris | Pakai `Intl`, atribut `lang` di `<html>` |
| Pengamatan | Data pemakaian tanpa isi | Sheet `AIUsage` dan event bernama |

**Event analitik:** `task_created`, `checkin_sent`, `timer_started`, `report_opened`, `ai_connected`, `ai_draft_accepted`, `ai_draft_discarded`.

### 15.2 Bisa dibangun dengan sumber daya gratis?

**Jawaban singkat:** untuk hackathon, prototipe, dan pilot kecil, **ya, biayanya Rp0**. Model harga Kinetix adalah **gratis** (D12). Untuk pemakaian komersial di masa depan ada beberapa batas infrastruktur. Isi tabel ini dicek Desember 2026. **Syarat dan kuota sering berubah, jadi cek lagi sebelum rilis.**

| Komponen | Gratis? | Yang perlu diketahui |
|---|---|---|
| Hosting Next.js: **Vercel Hobby** | Ya, untuk pemakaian pribadi | Paket Hobby hanya untuk pemakaian pribadi non-komersial. Pemakaian komersial butuh paket Pro. [Sumber](https://vercel.com/docs/limits/fair-use-guidelines) |
| Hosting alternatif: **Cloudflare Workers** | Ya, ada paket gratis | Paket gratis: 100.000 permintaan per hari, waktu CPU 10 ms per permintaan, 50 subrequest per permintaan. Paket berbayar mulai $5 per bulan. Next.js bisa dijalankan lewat adapter OpenNext. [Sumber](https://developers.cloudflare.com/workers/platform/limits/) |
| Data dan API: **Google Sheets + Apps Script** | Ya, dengan akun Gmail | Untuk akun konsumer: 6 menit per eksekusi, 30 eksekusi bersamaan per pengguna, 50.000 baca/tulis Properties per hari, nilai Properties maksimal 9 KB dan total 500 KB. Kuota dihitung per akun pemilik script. [Sumber](https://developers.google.com/apps-script/guides/services/quotas) |
| Login Google (Auth.js) | Ya | Syarat layar persetujuan OAuth belum dicek. Periksa status publikasinya sebelum dipakai tim |
| AI dengan key sendiri | Biaya AI untuk Kinetix = Rp0 | Biaya dan kuota ditanggung key milik pengguna (lihat dua catatan di bawah) |
| Landing dan docs (statis) | Ya | Di Cloudflare, permintaan ke aset statis gratis tanpa batas |
| Font, CSS, library | Ya | Mirotone (MIT), Open Sans (OFL), Next.js, Auth.js |
| Domain sendiri | **Tidak gratis** | Pakai subdomain bawaan hosting selama pilot |

**Catatan AI gratis**

1. **Gemini:** tier gratis menandai data sebagai "dipakai untuk meningkatkan produk Google", sedangkan tier berbayar tidak. [Sumber](https://ai.google.dev/gemini-api/docs/pricing) Aplikasi dan docs wajib memberi tahu pengguna, dan data sensitif sebaiknya memakai key berbayar.
2. **Groq:** tier gratis tanpa kartu kredit dan dibatasi *rate limit*. Melewati batas menghasilkan galat 429, bukan tagihan. Batas berlaku per organisasi, jadi key milik masing-masing pengguna menyebarkan beban. Kebijakan data Groq belum dicek. [Sumber](https://console.groq.com/docs/rate-limits)

**Kapan tidak lagi gratis**

1. Kinetix mulai menarik bayaran atau dipakai sebagai produk komersial (batas Vercel Hobby).
2. Lalu lintas atau kebutuhan CPU melewati batas gratis Cloudflare.
3. Kuota Apps Script mulai terasa saat banyak tim.
4. Butuh domain sendiri.

Karena D12 sudah diputuskan **gratis**, biaya infrastruktur tetap hampir nol selama pilot dan hackathon.

---

## 16. Roadmap dan rencana tugas untuk Bob

### 16.1 Fase pengembangan 💡 Usulan

| Fase | Isi | Selesai jika |
|---|---|---|
| **0. Proposal** | Deck 7 slide, design system, dokumen ini | Submission hackathon |
| **1. Inti** | Login, kelola pengguna (peran, undangan, panduan awal), board personal, tugas, check-in, waktu | Satu tim bisa memakai semuanya tanpa AI |
| **2. AI Assistant** | Pengaturan AI, adapter Gemini dan Groq, Smart check-in, Daily Brief | Pengguna menghubungkan key dan memakai draf dengan aman |
| **3. Tim dan laporan** | Team Pulse, laporan mingguan, Pulse Insights, kebijakan AI workspace, audit | Lead mendapat laporan tanpa kerja manual |
| **4. Landing dan docs** | Landing, dokumentasi Indonesia dan Inggris, FAQ, catatan rilis | Calon admin bisa memasang sendiri |
| **5. Pilot** | Pilot dengan 3 tim, ukur target di bagian 4 | Evaluasi dan prioritas berikutnya |

Fase 4 bisa berjalan bersamaan dengan Fase 2 dan 3.

### 16.2 Daftar tugas siap pakai untuk Bob

Setiap tugas **kecil dan berdiri sendiri**, sesuai saran best practice. Kerjakan berurutan. Untuk tiap tugas: mulai di **Plan**, baca rencananya, lalu pindah ke **Agent**. Di akhir, commit dan catat di `docs/bob-log.md`.

| ID | Tugas | Mode awal | Konteks (`@`) | Kebutuhan | Selesai jika |
|---|---|---|---|---|---|
| T0 | Siapkan repositori untuk Bob (`AGENTS.md`, `.bobignore`, aturan, mode khusus) | Agent | Bagian 2.3 | – | File ada dan Bob memuat mode khusus |
| T1 | Pecah dokumen ini menjadi file kecil di `docs/design/` | Agent | `docs/SystemDesign.md` | – | Satu file per bagian, tautan tetap valid |
| T2 | Perluas skema data dan `Code.gs` (Users, Settings, AuditLog, AccessRequests, AIUsage) | Plan | Bagian 10, `Code.gs` | U-03, U-04, U-08 | `setup()` membuat semua sheet; Admin pertama terdaftar |
| T3 | Tabel kebijakan hak akses di Next.js dan Apps Script, beserta tes | Plan | Bagian 7, `lib/authz.ts`, `Code.gs` | U-02, U-09 | Semua skenario bagian 18.2 lulus |
| T4 | `/api/me`, status akun saat login, penyegaran peran | Plan | Bagian 6.3, 7, `auth.ts` | U-01, U-09 | Akun ditangguhkan ditolak; perubahan peran berlaku |
| T5 | Kelola anggota: API dan halaman (undang, ubah peran, tangguhkan, hapus, permintaan akses) | Plan | Bagian 7, 8, 11 | U-04 sampai U-07 | Admin terakhir terlindungi; semua aksi masuk audit |
| T6 | Panduan awal Admin dan sambutan anggota | Plan | Bagian 8 | U-03, U-05 | Kedua alur bisa diselesaikan dan dilewati |
| T7 | Halaman inti: board personal, check-in, waktu, dashboard | Plan | Bagian 12, 13 | W-01 sampai W-03, W-05 | Semua kondisi (loading, kosong, galat, sukses) ada |
| T8 | Adapter AI dan enkripsi key | Plan | Bagian 9.3, 9.5 | A-02, A-04 | Key tersimpan terenkripsi dan tidak pernah kembali ke browser |
| T9 | Pengaturan AI pribadi dan kebijakan workspace | Plan | Bagian 9.4 | A-01, A-03, A-12 | Uji koneksi bekerja; kebijakan dihormati |
| T10 | Smart check-in dan Daily Brief | Plan | Bagian 9.6 sampai 9.9 | A-05, A-06, A-11 | Keluaran divalidasi; ada cadangan; berlabel Draf AI |
| T11 | Team Pulse, laporan mingguan, Pulse Insights | Plan | Bagian 9.8, 12 | W-04, A-08, A-09 | Hanya Lead dan Admin yang bisa mengakses |
| T12 | Situs landing dan docs (kerangka, halaman utama, template MDX, pencarian) | Plan | Bagian 14 | S-01 sampai S-04 | Situs jalan; halaman contoh dalam dua bahasa |
| T13 | Isi dokumentasi (pemasangan, peran, AI per provider, FAQ) | Agent, mode `kinetix-docs-writer` | Bagian 14, 8, 9 | S-05 sampai S-07 | Semua halaman di peta situs ada |
| T14 | Tes dan aksesibilitas | Agent, mode `kinetix-test-engineer` | Bagian 15, 18.2 | Q-01, Q-03, Q-04 | Tes lulus; tidak ada pelanggaran axe |
| T15 | Tinjauan keamanan | Mode `kinetix-security-review` | Bagian 7, 9 | Q-05 | Laporan di `docs/reviews/`; temuan penting ditutup |

### 16.3 Contoh prompt lengkap (T3)

```
Mode: Plan
Tujuan: Buat satu tabel kebijakan hak akses yang dipakai Next.js dan Apps Script.
Konteks: @/docs/SystemDesign.md (bagian 7.2 dan 7.3), @/apps/web/lib/authz.ts, @/apps-script/Code.gs
Kebutuhan: U-02, U-09
Lakukan:
- Rancang tabel kebijakan (peran x sumber daya x aksi x cakupan own/all) sesuai bagian 7.2.
- Rencanakan fungsi can(role, resource, action, row, user) yang dipakai di route handler dan di Apps Script.
- Rencanakan tes unit untuk setiap skenario di bagian 18.2.
Jangan: menambah library baru, mengubah kolom sheet, atau menaruh aturan di banyak tempat.
Contoh hasil: can('member','Tasks','read', {owner_email:'b@x.id'}, {email:'a@x.id',role:'member'}) mengembalikan false.
Selesai jika: rencana tersimpan di docs/plans/T3.md berisi daftar file yang berubah, langkah berurutan, risiko, dan kriteria selesai.
```

Setelah rencana disetujui, pindah ke **Agent**: *"Kerjakan langkah 1 dan 2 dari @/docs/plans/T3.md. Berhenti setelah tes langkah 2 lulus."*

### 16.4 Pembagian kerja manusia dan Bob

| Dikerjakan Bob (Agent) | Selalu diperiksa manusia |
|---|---|
| Kerangka halaman, komponen, tes, dokumentasi, refaktor | Kode login, hak akses, enkripsi key AI, kebijakan AI |
| Menulis tes dari skenario di dokumen | Keputusan produk (harga, tema, aturan bisnis) |
| Menyusun draf docs Indonesia dan Inggris | Kata-kata final di landing page dan pitch |
| Mencari bug dengan `@problems` dan `@terminal` | Menggabungkan pull request |

### 16.5 Kaitan dengan hackathon IBM Bob dan bukti pemakaian Bob

Penilaian proposal (dari slide panduan hackathon): **30%** kualitas solusi dan inovasi, **40%** pemakaian IBM Bob, **30%** dampak bisnis dan teknis.

| Kriteria pemakaian Bob | Cara menunjukkan |
|---|---|
| **Bukti aktif memakai Bob** (Bobalytics dan verifikasi log) | Kerjakan di repositori yang dipantau; commit kecil dan sering; catat tiap tugas di `docs/bob-log.md`; tangkap layar Bobalytics tiap minggu |
| **Otomatisasi untuk tes, refaktor, dokumentasi** | Tugas T13, T14 memakai mode khusus; tes dan dokumen dihasilkan Bob lalu ditinjau manusia |
| **Mempercepat alur kerja tim (SDLC)** | Alur Plan, Agent, Ask, commit, pull request, tinjauan keamanan, serta aturan di `.bob/` yang ikut git |
| **Rencana sebelum kode** | Berkas rencana di `docs/plans/` untuk setiap tugas |

Template `docs/bob-log.md`:

| Tanggal | Tugas | Mode | Ringkasan | Commit | Catatan (tangkapan Bobalytics, masalah, rollback) |
|---|---|---|---|---|---|
| | T3 | Plan lalu Agent | | `feat(authz): ...` | |

**Penting:** klaim pemakaian Bob di deck baru benar kalau pekerjaan itu memang dilakukan lewat Bob. Jangan menulis bukti yang tidak ada.

**Tema:** Kinetix menggunakan **Theme 2: AI-Powered Business Transformation** (D13). Slide strategi dan slide Bob yang masih memuat bahasa modernisasi skrip lama (Theme 1) harus diperbarui — hapus semua klaim tentang modernisasi aplikasi lama karena tidak ada aplikasi lama (O9).

---

## 17. Risiko dan keputusan yang belum diambil

### 17.1 Risiko

| Risiko | Dampak | Pencegahan |
|---|---|---|
| Batas kuota dan kecepatan Apps Script | Aplikasi lambat atau gagal saat ramai | Cache, kerjakan sekaligus (batching), kerangka loading; siapkan jalur pindah ke database dengan API yang sama |
| API key AI bocor | Biaya dan privasi | Enkripsi, Script Properties, hanya di server, tanpa log, ganti berkala |
| Prompt injection | Keluaran menyesatkan | Data dianggap tidak tepercaya, tanpa aksi tulis otomatis, validasi skema |
| Peran lama masih dipakai di sesi | Orang yang sudah keluar masih punya akses | Penyegaran peran berkala, pemeriksaan di Apps Script |
| Provider AI mengubah API | Fitur AI rusak | Adapter, konfigurasi di luar kode, tombol uji koneksi |
| Bergantung pada Sheets | Batas ukuran dan penulisan bersamaan | Batasi cakupan; siapkan jalur pindah |
| Biaya AI ditanggung pengguna | Orang enggan memakai | Ringkasan cadangan, batas harian, panduan provider gratis atau murah |
| Data di tier gratis Gemini dipakai Google | Privasi data tim | Pemberitahuan di aplikasi dan docs, sarankan key berbayar untuk data sensitif |
| Klaim tanpa bukti di pitch | Kredibilitas | Sumber untuk setiap angka, label hipotesis |
| Bob melenceng atau mengubah hal yang tidak diminta | Kode rusak | Rencana dulu, tugas kecil, persetujuan manual di file keamanan, rollback, `.bobignore` |

### 17.2 Keputusan yang belum diambil ❓

| # | Pertanyaan | Pilihan | Rekomendasi |
|---|---|---|---|
| O1 | **Model harga** | ~~Gratis; Rp25.000 per pengguna per bulan; atau gratis sampai 5 pengguna~~ | ✅ **Gratis** — samakan slide 3 dan 7, landing, dan docs (hapus semua referensi paket berbayar) |
| O2 | **Tema hackathon** | ~~Theme 1 (modernisasi) atau Theme 2 (AI)~~ | ✅ **Theme 2: AI-Powered Business Transformation** — samakan slide 4 dan 6; hapus bahasa modernisasi skrip lama |
| O3 | **Banyak workspace** | ~~Satu pemasangan per tim (MVP) atau daftar workspace multi-tenant~~ | ✅ **Satu pemasangan per tim** untuk MVP; multi-tenant di fase lanjut |
| O4 | **Menugaskan tugas ke orang lain** | ~~Hanya Lead dan Admin, atau semua~~ | ✅ **Hanya Lead dan Admin** |
| O5 | **Tugas bisa dilihat anggota lain?** | ~~Pribadi per pemilik, atau papan tim bersama~~ | ✅ **Pribadi per pemilik** di MVP; papan tim sebagai fitur lanjutan |
| O6 | **Provider AI bawaan di tampilan** | ~~Gemini, Groq, atau tanpa bawaan~~ | ✅ **Tanpa bawaan** — tampilkan daftar Gemini, Groq, OpenAI-compatible dengan petunjuk singkat |
| O7 | **Email undangan otomatis** | ~~Tidak di MVP, atau lewat Gmail API~~ | ✅ **Tidak di MVP** — Admin membagikan URL aplikasi secara manual |
| O8 | **Hosting dan domain** | ~~Vercel, Cloudflare, atau lainnya~~ | ✅ **Vercel Hobby** untuk hackathon; naik paket atau pindah Cloudflare jika komersial |
| O9 | **Apakah ada aplikasi lama untuk dimodernisasi (Theme 1)?** | ~~Ada atau tidak ada~~ | ✅ **Tidak ada** — hapus semua klaim modernisasi skrip lama dari deck dan docs |
| O10 | **Pengaturan persetujuan Bob** | Lebih ketat atau lebih longgar dari tabel 2.4 | ✅ Mulai dari tabel 2.4; longgarkan setelah terbiasa |

---

## 18. Lampiran

### 18.1 Daftar kebutuhan (untuk dirujuk dalam prompt)

**Kelola pengguna**

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| U-01 | Login Google dengan daftar email yang diizinkan | Email tidak terdaftar ditolak dengan pesan jelas; email terdaftar masuk dan mendapat peran dari sheet `Users` |
| U-02 | Tiga peran dengan tabel hak akses di dua lapis | Semua skenario di 18.2 lulus |
| U-03 | Admin pertama dibuat oleh `setup()`, dengan panduan awal 5 langkah | Setelah `setup()`, login pertama masuk ke panduan; langkah bisa dilewati kecuali langkah 1 |
| U-04 | Admin mengundang anggota (email dan peran) | Baris `Users` berstatus `invited` muncul; email ganda ditolak |
| U-05 | Login pertama anggota mengaktifkan akun dan menampilkan sambutan 3 langkah | Status menjadi `active`; sambutan hanya tampil sekali |
| U-06 | Admin mengubah peran, menangguhkan, dan menghapus; Admin terakhir dilindungi | Semua aksi berhasil; menurunkan Admin terakhir ditolak |
| U-07 | Permintaan akses untuk email yang belum terdaftar | Tombol membuat baris di `AccessRequests`; Admin bisa menyetujui atau menolak |
| U-08 | Catatan audit untuk aksi sensitif | Setiap aksi di 7.2 aturan nomor 5 menambah satu baris `AuditLog` |
| U-09 | Peran disegarkan berkala; akun ditangguhkan ditolak | Perubahan peran berlaku maksimal 5 menit; akun ditangguhkan ditolak pada permintaan berikutnya |

**AI Assistant**

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| A-01 | Pengaturan AI pribadi: provider, key, model, uji koneksi | Uji koneksi menampilkan Tersambung atau galat yang jelas |
| A-02 | Key dienkripsi dan disimpan di Script Properties | Key tidak pernah ada di respons ke browser, log, atau sheet |
| A-03 | Kebijakan AI workspace oleh Admin | Kebijakan menonaktifkan AI membuat fitur AI menolak dengan `AI_DISABLED_BY_POLICY` |
| A-04 | Adapter provider: Gemini, Groq, kompatibel OpenAI | Menambah provider baru tidak mengubah kode fitur |
| A-05 | Smart check-in | Draf berisi sumber; bisa diedit sebelum dikirim |
| A-06 | Daily Brief | Menampilkan 3 prioritas beserta alasannya |
| A-07 | Quick add dari kalimat biasa | Tugas terstruktur tampil sebagai usulan yang dikonfirmasi |
| A-08 | Laporan mingguan (Lead, Admin) | Laporan dalam Indonesia dan Inggris |
| A-09 | Pulse Insights (Lead, Admin) | Menampilkan tugas berisiko dan hambatan berulang dengan saran |
| A-10 | Tanya Kinetix (fase berikutnya) | Jawaban hanya dari data yang boleh dibaca pengguna, dengan sumber |
| A-11 | Hasil AI berlabel Draf AI, bisa diedit, ada tombol Ulangi dan cadangan saat gagal | Tiga syarat itu terlihat di setiap fitur AI |
| A-12 | Batas pemakaian harian dan tanpa log isi prompt | Melewati batas menghasilkan `AI_RATE_LIMITED`; `AIUsage` tidak memuat isi |

**Aplikasi inti**

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| W-01 | Board personal dengan tugas (status dan prioritas) | Buat, ubah, hapus tugas milik sendiri; kolom status bekerja |
| W-02 | Check-in harian | Bisa dikirim dan diubah di hari yang sama |
| W-03 | Timer dan catatan waktu | Timer mencatat menit ke tugas yang dipilih |
| W-04 | Team Pulse tanpa AI | Lead dan Admin melihat siapa yang sudah check-in dan siapa terhambat |
| W-05 | Dashboard dengan ringkasan dan daftar langkah awal | Menampilkan hitungan per status dan tenggat terdekat |
| W-06 | Pengaturan profil dan workspace | Pengguna mengubah bahasa dan zona waktu; Admin mengubah nama workspace |

**Situs landing dan docs**

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| S-01 | Landing dengan 10 bagian di bagian 14.4 | Semua bagian ada dalam dua bahasa |
| S-02 | Docs: menu samping, daftar isi halaman, pencarian | Pencarian menemukan halaman dari judul dan isi |
| S-03 | Dua bahasa dengan pengalih | Setiap halaman punya padanan Indonesia dan Inggris |
| S-04 | Panduan memasang workspace | Orang baru bisa memasang hanya dari panduan |
| S-05 | Panduan hubungkan Gemini, Groq, dan provider bebas | Setiap panduan punya langkah, data yang dikirim, dan pemecahan masalah |
| S-06 | Panduan peran, hak akses, dan pertama kali masuk | Sesuai bagian 7 dan 8 |
| S-07 | FAQ dan catatan rilis | Ada di menu docs |
| S-08 | Performa dan aksesibilitas situs | Lolos pemeriksaan di bagian 15.1 |

**Kualitas**

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| Q-01 | Aksesibilitas WCAG 2.2 AA | Tidak ada pelanggaran axe; jalur keyboard teruji |
| Q-02 | Performa | LCP dan CLS sesuai anggaran di 15.1 |
| Q-03 | Tes hak akses | Skenario 18.2 otomatis dan lulus |
| Q-04 | Tes keluaran AI | Keluaran tidak valid diubah menjadi ringkasan cadangan |
| Q-05 | Tidak ada rahasia di browser atau log | Tinjauan keamanan tidak menemukan kebocoran |

### 18.2 Skenario uji hak akses

| Skenario | Hasil yang diharapkan |
|---|---|
| Member membaca tugas milik orang lain | Ditolak (403) |
| Lead membaca check-in semua anggota | Diizinkan |
| Lead membaca catatan pribadi anggota | Ditolak |
| Member mengubah perannya sendiri | Ditolak |
| Admin menurunkan Admin terakhir | Ditolak |
| Akun ditangguhkan memanggil API dengan sesi yang masih berlaku | Ditolak oleh Apps Script |
| Pengguna mengambil key AI milik orang lain | Ditolak |
| Fitur AI dipanggil saat kebijakan menonaktifkan AI | `AI_DISABLED_BY_POLICY` |
| Email tidak terdaftar mencoba masuk | Ditolak, pesan tidak menyebut daftar anggota |
| Member memanggil fitur AI tim (laporan mingguan) | Ditolak (403) |

### 18.3 Status kode saat ini dan yang perlu ditambah 📦

| Berkas | Status |
|---|---|
| `Code.gs` | CRUD umum, peran member, lead, admin, kunci tulis, cache. Belum ada: status akun lengkap, AccessRequests, AuditLog, Settings, key AI, aksi anggota |
| `lib/gas.ts`, `auth.ts`, route handler `/api/[entity]`, `middleware.ts` | Sudah ada. Belum ada: `/api/me`, anggota, pengaturan, AI, audit |
| Tampilan | Login, kerangka layout, dashboard. Belum ada: Tugas, Check-in, Waktu, Team, Pengaturan |

Kode di atas belum dijalankan end-to-end di lingkungan nyata. Urutan penambahan mengikuti tugas T2 sampai T11.

### 18.4 Dokumen terkait dan sumber

- `Kinetix-Design-System-v2.pdf`: brand, komponen, screen, template, panduan developer.
- `Kinetix-Assistant-Fitur.xlsx`: daftar dan penilaian fitur AI Assistant.
- Deck proposal 7 slide (artifact di Claude).
- Mirotone: https://www.mirotone.xyz/css
- IBM Bob: [Best practices](https://bob.ibm.com/docs/ide/getting-started/best-practices), [Custom modes](https://bob.ibm.com/docs/ide/configuration/custom-modes), [Custom rules](https://bob.ibm.com/docs/ide/configuration/rules)
