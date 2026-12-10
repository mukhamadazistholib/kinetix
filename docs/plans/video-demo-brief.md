# Video Demo Brief — Kinetix

**Tujuan:** Membuat video demo YouTube berdurasi 60–90 detik yang menonjolkan inovasi, kegunaan, dan business value Kinetix menggunakan Claude sebagai generator konten visual/narasi.

---

## 1. Konteks Aplikasi

**Tagline:** "Work in Motion"

**Apa itu Kinetix?**
Kinetix adalah aplikasi produktivitas tim ringan untuk tim kecil (10–50 orang). Ia menyatukan papan tugas personal, check-in harian, pelacak waktu, dashboard tim (Team Pulse), dan AI Assistant dalam satu ruang kerja — dibangun di atas Google Sheets sehingga data tetap milik tim, bukan vendor.

**Target pengguna:**
- **Dimas** (Developer/Member): butuh tahu prioritas hari ini; check-in < 1 menit.
- **Rina** (Team Lead): ingin melihat siapa yang terhambat sebelum deadline meleset.
- **Sari** (Admin): ingin data tetap di Google Sheets milik tim; tanpa tool baru untuk dikelola IT.

---

## 2. Sudut Pandang yang Harus Ditonjolkan

### A. Inovasi
- **User-owned AI keys:** Kinetix tidak menjual quota AI. Pengguna bawa kunci Gemini/Groq mereka sendiri — privasi by design.
- **Human-in-the-loop:** Semua output AI adalah "AI Draft" yang harus dikonfirmasi pengguna; AI tidak pernah bertindak sendiri.
- **Cadence-driven AI:** Fitur AI selaras dengan ritme kerja alami tim (pagi = Daily Brief, end-of-day = check-in).

### B. Kegunaan
- **Daily Brief:** 3 prioritas hari ini dihasilkan AI dari data tugas nyata pengguna.
- **Smart Check-in:** AI menyusun draft laporan dari tugas yang sudah selesai kemarin.
- **Team Pulse:** Lead melihat siapa yang blocked sebelum perlu bertanya satu per satu.
- **One-click Timer:** Catat waktu per tugas; tahu ke mana minggu ini pergi.

### C. Business Value
| Masalah | Solusi Kinetix | Dampak |
|---------|---------------|--------|
| Status tim tidak terlihat | Board + Check-in + Team Pulse | Blocker terdeteksi jam lebih awal |
| Pelaporan membosankan | AI draft dari data tugas nyata | Hemat ~5 menit/orang/hari |
| Data terkunci di vendor | Berbasis Google Sheets milik tim | Nol vendor lock-in |
| AI mahal atau invasif | Pakai API key sendiri | Bayar hanya yang dipakai; privasi terjaga |

---

## 3. Struktur Video (60–90 Detik)

| Detik | Scene | Visual Description |
|-------|-------|--------------------|
| 0–5 | **Hook** | Teks animasi: "Tim kamu pakai spreadsheet. Obrolan. Email. Tapi siapa yang tahu siapa sedang mengerjakan apa?" |
| 5–10 | **Perkenalan** | Logo Kinetix muncul. Tagline: "Work in Motion." |
| 10–22 | **Board Personal** | Screencast: user membuat tugas, geser ke kolom "Doing", set prioritas tinggi. VO: "Papan personal. Tugas, prioritas, dan deadline — semuanya di satu tempat." |
| 22–35 | **AI Daily Brief** | Screencast: tombol "Daily Brief" ditekan → 3 prioritas muncul berlabel "AI Draft". VO: "AI membaca tugasmu dan menyusun 3 prioritas hari ini. Kamu tetap yang memutuskan." |
| 35–48 | **Smart Check-in** | Screencast: form check-in terbuka, AI draft muncul otomatis dari tugas kemarin. VO: "Check-in harian selesai dalam 60 detik — bukan 10 menit." |
| 48–60 | **Team Pulse** | Screencast: dashboard Lead, tampil siapa blocked, siapa at-risk. VO: "Team Pulse. Lead tahu siapa yang terhambat — sebelum deadline meleset." |
| 60–75 | **Value Proposition** | Split screen 3 persona (Dimas, Rina, Sari) dengan kutipan singkat masing-masing. |
| 75–90 | **CTA** | Teks: "Gratis selamanya. Berbasis Google Sheets. AI pakai kunci sendiri." → URL + tombol "Coba Sekarang". |

---

## 4. Nada & Gaya Visual

- **Tone:** Percaya diri, bersih, modern. Bukan hype — tunjukkan fakta fitur.
- **Warna:** Utamakan `blue700 (#314cd9)` untuk aksi, `indigo50 (#f5f5f7)` sebagai latar, `indigo700 (#343741)` untuk teks.
- **Font:** Open Sans — profesional, mudah dibaca di resolusi YouTube.
- **Rasio:** 16:9 (1920×1080) — standar YouTube.
- **Musik:** Ringan, instrumentalis, tempo sedang. Tidak mendominasi VO.
- **Narasi (VO):** Ditulis untuk TTS — kalimat pendek, tidak ada tanda baca dekoratif, tidak ada singkatan yang ambigu. Tempo natural, tidak terlalu cepat. Contoh: "Kamu tahu prioritas hari ini." bukan "Kinetix memberikan Anda kemampuan untuk…"
- **Visual:** Semua scene dideskripsikan dari nol sebagai animasi/motion graphic — tidak ada footage screencast nyata.
- **Subtitle:** Bahasa Indonesia saja, font Open Sans, warna putih dengan drop shadow tipis.
- **CTA URL:** `kinetix.vercel.app`

---

## 5. Prompt Siap Pakai untuk Claude

Salin seluruh blok di bawah dan tempelkan langsung ke Claude (claude.ai):

---

```
Kamu adalah seorang creative director dan scriptwriter video marketing B2B SaaS.
Tugasmu adalah membuat SATU paket konten video demo YouTube berdurasi 60–90 detik untuk aplikasi Kinetix.

---

## TENTANG KINETIX

Kinetix adalah aplikasi produktivitas tim untuk tim kecil (10–50 orang).
Tagline: "Work in Motion"
Stack: Next.js, Google Sheets sebagai database, Google Apps Script sebagai backend, AI Assistant (Gemini/Groq/OpenAI-compatible) dengan API key milik pengguna sendiri.

### Fitur utama:
1. **Personal Board** — Kanban 4 kolom (To Do, Doing, Review, Done) dengan prioritas, deadline, dan tag.
2. **Daily Brief (AI)** — Tekan satu tombol, AI menghasilkan 3 prioritas hari ini dari data tugas nyata. Output berlabel "AI Draft", harus dikonfirmasi pengguna.
3. **Smart Check-in (AI)** — Form check-in harian; AI menyusun draft dari tugas yang diselesaikan kemarin. Proses < 60 detik.
4. **One-click Timer** — Catat waktu per tugas; agregasi per minggu.
5. **Team Pulse** — Dashboard untuk Lead/Admin: siapa yang check-in, siapa blocked, siapa at-risk.
6. **Berbasis Google Sheets** — Data tim tetap di spreadsheet yang sudah dimiliki tim. Zero vendor lock-in.

### Business value:
- Status tim terlihat → blocker terdeteksi lebih awal.
- Pelaporan harian < 1 menit berkat AI Draft.
- Waktu terlacak → estimasi proyek lebih akurat.
- Privasi: AI key enkripsi server-side, prompt tidak dicatat, data tidak dibagikan ke Kinetix.
- Gratis selamanya selama pilot.

### Target pengguna (3 persona):
- **Dimas** (Developer): "Aku tahu apa yang harus dikerjakan hari ini, dan check-in selesai dalam satu menit."
- **Rina** (Team Lead): "Team Pulse menunjukkan siapa yang terhambat sebelum aku harus bertanya satu per satu."
- **Sari** (Admin/Owner): "Data ada di Google Sheets kami sendiri. Tidak ada tool baru yang harus dikelola IT."

---

## TUGAS

Hasilkan paket konten berikut dalam satu respons:

### 1. VIDEO SCRIPT (Voiceover Narasi — TTS-Optimized)
Tulis naskah voiceover untuk video 60–90 detik yang dioptimalkan untuk Text-to-Speech (TTS).
- Bahasa: Indonesia (profesional, bukan formal kaku)
- Sentence case; dimulai dengan hook masalah, bukan nama produk
- Kalimat pendek maksimal 12 kata per kalimat — agar TTS tidak terdengar terburu-buru
- Tidak ada tanda baca dekoratif (em dash, ellipsis berlebihan); gunakan titik untuk jeda alami
- Tidak ada singkatan yang ambigu (tulis "API key" bukan "API-key", tulis "Google Sheets" lengkap)
- Setiap baris VO diberi timestamp estimasi (misal: [0:00–0:05])
- Akhiri dengan CTA yang menyebut URL `kinetix.vercel.app`

### 2. SHOT LIST (Visual Animasi — Dideskripsikan dari Nol)
PENTING: Tidak ada footage screencast nyata. Semua visual adalah animasi atau motion graphic yang dibuat dari nol.
Untuk setiap scene, deskripsikan:
- Nomor scene dan timestamp
- Jenis shot (animasi UI mockup, teks animasi, ilustrasi flat, split screen, ikon bergerak, dll.)
- Elemen visual spesifik yang muncul: warna, posisi elemen, gerakan, transisi
- Teks overlay dan subtitle yang muncul di layar
- Suasana visual keseluruhan scene tersebut

### 3. MOTION DESIGN NOTES
Berikan 5–8 catatan singkat untuk motion designer:
- Palet warna: primary `#314cd9` (blue), surface `#f5f5f7` (indigo-50), teks `#343741` (indigo-700)
- Font: Open Sans
- Rasio: 16:9, 1920×1080
- Gaya animasi yang direkomendasikan
- Musik/sound design notes
- Catatan khusus TTS: kecepatan bicara yang direkomendasikan (normal/sedikit lambat), jeda antar kalimat

### 4. YOUTUBE METADATA
- Judul video (3 opsi, masing-masing ≤ 60 karakter)
- Deskripsi video (≤ 300 kata, SEO-friendly, Bahasa Indonesia)
- 10 tag yang relevan

### 5. THUMBNAIL CONCEPT
Deskripsikan konsep thumbnail YouTube yang menarik klik:
- Layout, elemen visual, teks overlay, dan warna dominan

---

## GAYA & NADA

- Tone: percaya diri, bersih, modern — tunjukkan fakta fitur, bukan hype berlebihan
- Hindari kata-kata klise seperti "revolusioner", "game-changer", "solusi terdepan"
- Jadikan AI sebagai alat bantu, bukan "kecerdasan ajaib"
- Tonjolkan bahwa pengguna tetap yang memutuskan (human-in-the-loop)
- Fokus pada 3 momen "aha": Daily Brief, Smart Check-in, Team Pulse

---

Hasilkan semua 5 bagian di atas sekarang dalam satu respons terstruktur.
```

---

## 6. Catatan Eksekusi

- **Versi prompt:** v1.1 — 2026-12-09
- **Panjang target video:** 60–90 detik (Claude dapat menghasilkan hingga ~90 detik dengan isi padat)
- **Platform:** claude.ai (atau Claude API dengan model `claude-opus-4-5` / `claude-sonnet-4-5`)
- **Voiceover:** TTS — gunakan ElevenLabs / Google TTS / Azure Neural TTS. Rekomendasikan suara neural Indonesia.
- **Visual:** Animasi/motion graphic dari nol — gunakan After Effects, CapCut, atau Canva Pro berdasarkan shot list yang dihasilkan Claude.
- **Subtitle:** Indonesia saja. Format SRT direkomendasikan untuk upload ke YouTube.
- **CTA URL:** `kinetix.vercel.app`
- **Iterasi:** Setelah mendapat output, minta Claude untuk "revisi scene X agar lebih fokus pada [aspek tertentu]" jika perlu penyesuaian.

---

## 7. Keputusan yang Sudah Dikonfirmasi

| Pertanyaan | Keputusan |
|------------|-----------|
| Voiceover manusia atau TTS? | **TTS** |
| URL untuk CTA? | **`kinetix.vercel.app`** |
| Bahasa subtitle? | **Indonesia saja** |
| Footage screencast tersedia? | **Tidak — visual dideskripsikan dari nol** |
