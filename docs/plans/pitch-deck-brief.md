# Pitch Deck Brief — Kinetix

**Tujuan:** Membuat pitch deck 7–8 slide untuk presentasi live di hadapan juri hackathon IBM CTF26 Advanced Track yang menonjolkan inovasi teknis, transformasi bisnis berbasis AI, dan relevansi terhadap tema "AI-Powered Business Transformation."

---

## 1. Konteks & Batasan

| Hal | Isi |
|---|---|
| **Audiens** | Juri hackathon IBM CTF26 — Advanced Track |
| **Format** | Live presentation (slide minimal teks, visual dominan) |
| **Jumlah slide** | 7–8 slide |
| **Tema hackathon** | Theme 2 — AI-Powered Business Transformation |
| **Tagline produk** | "Work in Motion" |
| **Tools eksekusi** | Claude → konten + deskripsi visual → Canva / Google Slides |
| **Warna brand** | `#314cd9` (blue700), `#f5f5f7` (indigo-50), `#343741` (indigo-700) |
| **Font** | Open Sans |

---

## 2. Poin Penting yang Harus Ditonjolkan

### A. Relevansi Tema AI
- Kinetix tidak sekadar "pakai AI" — AI terintegrasi ke dalam **ritme kerja harian tim** (pagi = Daily Brief, end-of-day = check-in).
- Pendekatan **human-in-the-loop**: semua output AI berlabel "AI Draft" dan wajib dikonfirmasi pengguna. AI tidak pernah bertindak sendiri.
- Inovasi **user-owned AI keys**: pengguna bawa API key Gemini/Groq mereka sendiri — privasi by design, tidak ada vendor yang pegang data.

### B. Business Transformation
- Mengubah cara tim kecil berkoordinasi: dari chat + spreadsheet manual → satu ruang kerja terintegrasi.
- Dampak terukur: blocker terdeteksi lebih awal, laporan harian < 1 menit, waktu kerja terlacak per tugas.
- Zero vendor lock-in: data tetap di Google Sheets milik tim.

### C. Inovasi Teknis
- **AI key enkripsi server-side** (AES-256-GCM) — API key tidak pernah menyentuh browser.
- **Cadence-driven AI**: AI dipicu oleh ritme kerja nyata, bukan chatbot on-demand.
- **Stack minimalis hackathon**: Next.js + Google Sheets + Apps Script — tanpa database vendor, tanpa biaya infra.

---

## 3. Struktur Slide (7–8 Slide)

### Slide 1 — Hook / Problem
**Tujuan:** Buka dengan masalah nyata yang langsung dirasakan juri.
**Pesan utama:** Tim kecil masih koordinasi lewat chat dan spreadsheet. Status tidak terlihat. Hambatan terlambat diketahui.
**Visual:** Ilustrasi kekacauan komunikasi — ikon chat, spreadsheet, email, dan tanda tanya besar. Minimal teks. Satu angka mengejutkan sebagai hook (contoh: "1 dari 3 deadline meleset karena informasi terlambat").
**Highlight yang harus ada:**
- Angka/statistik real tentang koordinasi tim yang gagal
- Visual kekacauan yang relatable (bukan korporat generik)

---

### Slide 2 — Solusi: Kinetix
**Tujuan:** Perkenalkan Kinetix sebagai solusi tunggal yang menjawab masalah tadi.
**Pesan utama:** Satu ruang kerja untuk tugas, check-in, pelacakan waktu, dan AI — data tetap di Google Sheets milik tim.
**Visual:** Logo Kinetix + tagline "Work in Motion". Diagram sederhana: 4 komponen utama (Board, Check-in, Timer, Team Pulse) mengelilingi ikon pusat "Google Sheets". Warna brand dominan.
**Highlight yang harus ada:**
- Tagline visual yang kuat
- Diagram "one place" yang menggantikan semua tool sebelumnya
- Penegasan: "Data milik tim. Zero vendor lock-in."

---

### Slide 3 — Fitur Inti: Personal Board + Daily Brief
**Tujuan:** Tunjukkan pengalaman pengguna harian — tugas dikelola, AI bantu prioritas.
**Pesan utama:** Dimas (Developer) tahu 3 hal yang harus dikerjakan hari ini — tanpa rapat. AI Draft, bukan keputusan AI.
**Visual:** Mockup UI animasi — Kanban board dengan label prioritas, tombol "Daily Brief" ditekan → 3 kartu prioritas muncul berlabel "AI Draft". Badge "AI Draft" terlihat jelas.
**Highlight yang harus ada:**
- Label "AI Draft" harus terlihat jelas — ini membedakan Kinetix dari AI yang "black box"
- Alur satu klik: satu tombol → hasil konkret
- Kutipan persona Dimas: *"Aku tahu apa yang harus dikerjakan hari ini."*

---

### Slide 4 — Fitur Inti: Smart Check-in
**Tujuan:** Tunjukkan bagaimana AI memotong waktu pelaporan harian dari 10 menit menjadi < 1 menit.
**Pesan utama:** AI membaca tugas yang selesai kemarin dan menyusun draft laporan. Pengguna tinggal review dan kirim.
**Visual:** Mockup form check-in — AI Draft muncul otomatis, pengguna edit sedikit, tekan "Kirim". Timer di sudut: "00:47". Animasi perbandingan: cara lama (blok merah besar) vs cara baru (blok hijau kecil).
**Highlight yang harus ada:**
- Angka konkret: "< 60 detik"
- Visualisasi kontras: sebelum vs sesudah
- Penegasan human-in-the-loop: "Review dulu, baru kirim"

---

### Slide 5 — Fitur Inti: Team Pulse
**Tujuan:** Tunjukkan nilai untuk Lead/Admin — visibilitas tim tanpa micromanagement.
**Pesan utama:** Rina (Team Lead) melihat siapa yang blocked sebelum deadline meleset — tanpa harus mengirim pesan satu per satu.
**Visual:** Mockup dashboard Team Pulse — daftar anggota tim dengan status (✅ Check-in, ⚠️ At-risk, 🔴 Blocked). Warna status jelas. Satu anggota ter-highlight sebagai "Blocked" dengan detail tugas yang macet.
**Highlight yang harus ada:**
- Status visual yang langsung terbaca (tidak butuh klik tambahan)
- Kutipan persona Rina: *"Aku tahu siapa yang terhambat sebelum harus bertanya."*
- Kontras: "Tanpa rapat status. Tanpa pesan satu per satu."

---

### Slide 6 — Inovasi AI: Privasi & Keamanan (Differentiator)
**Tujuan:** Ini slide TEKNIS yang membedakan Kinetix dari tool AI lain di hadapan juri advanced track.
**Pesan utama:** Pengguna bawa API key sendiri (Gemini/Groq). Key dienkripsi server-side. Prompt tidak dicatat. Data tidak dikirim ke Kinetix.
**Visual:** Diagram alur sederhana — API key pengguna → enkripsi AES-256-GCM di server → Apps Script → provider AI. Tidak ada panah dari browser langsung ke AI. Ikon kunci di setiap node. Latar `indigo-50`, aksen `blue700`.
**Highlight yang harus ada:**
- Diagram alur teknis yang jelas (ini keunggulan kompetitif)
- Tiga poin privasi: "Key enkripsi. Prompt tidak dicatat. Data tidak dibagikan."
- Label "Human-in-the-loop by design" — bukan fitur tambahan, tapi prinsip arsitektur

---

### Slide 7 — Business Value & Dampak
**Tujuan:** Konversi dari "fitur keren" ke "nilai bisnis nyata" — bahasa juri.
**Pesan utama:** Kinetix menjawab transformasi bisnis: koordinasi lebih cepat, keputusan lebih akurat, biaya AI lebih rendah.
**Visual:** Tabel/infografis 3 kolom — Masalah → Solusi Kinetix → Dampak. Desain bersih, ikon per baris.

| Masalah | Solusi | Dampak |
|---------|--------|--------|
| Status tim tidak terlihat | Board + Team Pulse | Blocker terdeteksi jam lebih awal |
| Pelaporan membosankan | AI Draft check-in | Hemat ~5 menit/orang/hari |
| Data terkunci vendor | Berbasis Google Sheets | Zero vendor lock-in |
| AI mahal atau invasif | API key sendiri | Bayar hanya yang dipakai |

**Highlight yang harus ada:**
- Angka konkret per baris (bukan "lebih baik" tapi "5 menit/hari")
- Koneksi eksplisit ke tema: "AI-Powered Business Transformation"

---

### Slide 8 — CTA + Stack Teknis (Opsional / Slide Penutup)
**Tujuan:** Tutup dengan undangan mencoba dan sinyal bahwa produk sudah berjalan.
**Pesan utama:** Kinetix sudah live, gratis, dan siap dicoba sekarang.
**Visual:** Split layout — kiri: QR code atau URL `kinetix.vercel.app`; kanan: stack teknis dalam bentuk ikon (Next.js, Google Sheets, Apps Script, Gemini/Groq). Tagline besar: "Work in Motion."
**Highlight yang harus ada:**
- URL/QR yang bisa langsung dicoba juri
- Stack teknis — sinyal untuk juri advanced track bahwa ini dibangun serius
- Satu kalimat penutup: "Gratis. Data milik tim. AI pakai kunci sendiri."

---

## 4. Nada & Gaya Visual Slide

- **Tone:** Percaya diri, bersih, berbasis fakta. Hindari kata "revolusioner" atau "game-changer".
- **Layout:** Satu pesan per slide. Bukan bullet list panjang.
- **Visual hierarchy:** Judul besar → satu visual dominan → maksimal 2–3 poin pendukung kecil.
- **Warna:** `blue700 #314cd9` untuk aksen/CTA, `indigo50 #f5f5f7` untuk latar, `indigo700 #343741` untuk teks.
- **Font:** Open Sans — judul 36–48px, body 16–20px.
- **Mockup UI:** Flat design, bukan screenshot — lebih bersih dan scalable.
- **Ikon:** Line icon gaya modern (Feather / Phosphor Icons style).
- **Transisi:** Minimal — fade atau slide, tidak ada efek berlebihan.

---

## 5. Prompt Siap Pakai untuk Claude

Salin seluruh blok di bawah dan tempelkan langsung ke Claude (claude.ai):

---

```
Kamu adalah seorang creative director sekaligus copywriter pitch deck untuk startup B2B SaaS.
Tugasmu adalah membuat konten lengkap untuk pitch deck Kinetix — 7–8 slide — yang akan dipresentasikan secara live di hadapan juri hackathon IBM CTF26 Advanced Track (tema: AI-Powered Business Transformation).

Format output: untuk SETIAP SLIDE, hasilkan:
1. JUDUL SLIDE (maks 7 kata)
2. PESAN UTAMA (satu kalimat kuat — ini yang diingat juri)
3. KONTEN SLIDE (poin-poin atau paragraf pendek — maksimal 30 kata total, karena ini live presentation)
4. DESKRIPSI VISUAL DETAIL (untuk desainer Canva/Google Slides: layout, elemen visual, warna, posisi, ikon, animasi jika ada)
5. SPEAKER NOTE (apa yang diucapkan presenter saat slide ini tampil — 3–5 kalimat natural)

---

## TENTANG KINETIX

Kinetix adalah aplikasi produktivitas tim ringan untuk tim kecil (10–50 orang).
Tagline: "Work in Motion"
Tema hackathon: AI-Powered Business Transformation
Stack: Next.js, Google Sheets sebagai database, Google Apps Script sebagai backend, AI Assistant (Gemini/Groq/OpenAI-compatible) dengan API key milik pengguna sendiri.

### Fitur utama:
1. **Personal Board** — Kanban 4 kolom (To Do, Doing, Review, Done) dengan prioritas, deadline, dan tag.
2. **Daily Brief (AI)** — Tekan satu tombol, AI menghasilkan 3 prioritas hari ini dari data tugas nyata. Output berlabel "AI Draft", harus dikonfirmasi pengguna.
3. **Smart Check-in (AI)** — Form check-in harian; AI menyusun draft dari tugas yang diselesaikan kemarin. Proses < 60 detik.
4. **One-click Timer** — Catat waktu per tugas; agregasi per minggu.
5. **Team Pulse** — Dashboard untuk Lead/Admin: siapa yang check-in, siapa blocked, siapa at-risk.
6. **Berbasis Google Sheets** — Data tim tetap di spreadsheet yang sudah dimiliki tim. Zero vendor lock-in.

### Inovasi teknis utama:
- **User-owned AI keys**: pengguna bawa API key Gemini/Groq sendiri — privasi by design.
- **Enkripsi server-side AES-256-GCM**: API key tidak pernah menyentuh browser.
- **Human-in-the-loop**: semua output AI adalah "AI Draft" yang dikonfirmasi pengguna; AI tidak pernah bertindak sendiri.
- **Cadence-driven AI**: AI terintegrasi ke ritme kerja harian (pagi = Daily Brief, end-of-day = check-in).

### Business value:
- Status tim terlihat → blocker terdeteksi lebih awal.
- Pelaporan harian < 1 menit berkat AI Draft.
- Waktu terlacak → estimasi proyek lebih akurat.
- Zero vendor lock-in — data di Google Sheets milik tim.
- Gratis selamanya selama pilot.

### Target pengguna (3 persona):
- **Dimas** (Developer/Member): "Aku tahu apa yang harus dikerjakan hari ini, dan check-in selesai dalam satu menit."
- **Rina** (Team Lead): "Team Pulse menunjukkan siapa yang terhambat sebelum aku harus bertanya satu per satu."
- **Sari** (Admin/Owner): "Data ada di Google Sheets kami sendiri. Tidak ada tool baru yang harus dikelola IT."

---

## STRUKTUR SLIDE YANG DIMINTA

Buat 7–8 slide dengan urutan berikut:

**Slide 1 — Hook/Problem**
Buka dengan masalah koordinasi tim kecil yang nyata dan relatable. Gunakan satu angka yang mengejutkan sebagai hook.

**Slide 2 — Solusi: Kinetix**
Perkenalkan Kinetix sebagai satu ruang kerja yang menggantikan chat + spreadsheet + tool terpisah. Tonjolkan: "Data milik tim."

**Slide 3 — Personal Board + Daily Brief**
Tunjukkan alur satu klik: tugas → AI Draft 3 prioritas. Badge "AI Draft" harus terlihat jelas sebagai differentiator.

**Slide 4 — Smart Check-in**
Tunjukkan kontras: laporan harian dari 10 menit → < 60 detik. AI Draft, bukan AI yang memutuskan sendiri.

**Slide 5 — Team Pulse**
Dashboard Lead: siapa blocked, siapa at-risk — tanpa rapat, tanpa pesan satu per satu.

**Slide 6 — Inovasi AI & Privasi (Differentiator Teknis)**
Diagram alur: user API key → enkripsi server → provider AI. Tiga prinsip: "Key enkripsi. Prompt tidak dicatat. Human-in-the-loop."

**Slide 7 — Business Value & Dampak**
Tabel/infografis: Masalah → Solusi Kinetix → Dampak terukur. Koneksikan ke tema AI-Powered Business Transformation.

**Slide 8 — CTA + Stack**
URL kinetix.vercel.app + QR. Stack teknis. Tagline penutup: "Gratis. Data milik tim. AI pakai kunci sendiri."

---

## GAYA & NADA

- Tone: percaya diri, bersih, berbasis fakta — tunjukkan fitur, bukan hype
- Hindari kata: "revolusioner", "game-changer", "solusi terdepan", "AI canggih"
- Satu pesan per slide — bukan bullet list panjang
- Deskripsi visual harus cukup spesifik untuk langsung dieksekusi di Canva (sebutkan: layout, warna hex, posisi elemen, ukuran font, ikon yang direkomendasikan)
- Warna brand: primary #314cd9 (blue), surface #f5f5f7 (indigo-50), teks #343741 (indigo-700)
- Font: Open Sans

---

Hasilkan semua 7–8 slide sekarang dalam satu respons terstruktur. Untuk setiap slide, ikuti format: JUDUL → PESAN UTAMA → KONTEN SLIDE → DESKRIPSI VISUAL DETAIL → SPEAKER NOTE.
```

---

## 6. Catatan Eksekusi

- **Versi prompt:** v1.0 — 2026-12-09
- **Platform:** claude.ai (atau Claude API dengan model `claude-opus-4-5` / `claude-sonnet-4-5`)
- **Tools desain:** Canva Pro atau Google Slides — gunakan deskripsi visual dari output Claude
- **Iterasi:** Setelah mendapat output, minta Claude "revisi Slide X agar lebih fokus pada [aspek tertentu]" jika perlu
- **Speaker note:** Latih narasi dari speaker note yang dihasilkan Claude — tidak perlu dibaca verbatim, cukup panduan alur
- **Urutan prioritas slide:** Slide 3 (Daily Brief) + Slide 5 (Team Pulse) + Slide 6 (Inovasi AI) adalah slide paling kritis untuk juri advanced track

---

## 7. Keputusan yang Sudah Dikonfirmasi

| Pertanyaan | Keputusan |
|------------|-----------|
| Audiens? | **Juri hackathon IBM CTF26 Advanced Track** |
| Format presentasi? | **Live presentation — slide minimal teks** |
| Output dari Claude? | **Konten slide + deskripsi visual detail untuk Canva/Google Slides** |
| Jumlah slide? | **7–8 slide** |
| URL CTA? | **`kinetix.vercel.app`** |
