# Bagian 13 — Design System

> Sumber: `docs/SystemDesign.md` bagian 13 dan `docs/KinetixUI-Design-System.pdf`. Gunakan file ini untuk semua tugas tampilan dan komponen.

Rujukan visual lengkap: **`docs/KinetixUI-Design-System.pdf`** (36 halaman).

## Token warna

| Peran | Token | Hex | Dipakai untuk |
|---|---|---|---|
| Aksi utama | `blue700` | `#314cd9` | Primary button, link, selected state, accent bar |
| Focus ring | `blue400` | `#97a8fe` | 4px ring di sekitar kontrol yang difokus |
| Teks | `indigo700` | `#343741` | Body dan heading |
| Teks sekunder | `indigo600` | `#4a4e5e` | Helper text, header tabel |
| Teks muted | `indigo500` | `#656b81` | Placeholder, caption |
| Border | `indigo400` | `#7f8497` | Border input |
| Surface | `indigo50` | `#f5f5f7` | Background halaman dan panel |
| Sukses | `green700` | `#1a7b02` | Selesai, tersimpan, valid |
| Error | `red700` | `#9c1825` | Error, aksi destruktif |
| Warning | `yellow700` | `#d7b029` | Terhambat, berisiko |

## Tipografi

Font: **Open Sans** (SIL OFL), self-hosted via `next/font`.

| Style | Ukuran/Line | Weight | Dipakai untuk |
|---|---|---|---|
| Heading 1 | 28/36 | 600 | Judul halaman |
| Heading 2 | 24/32 | 600 | Judul section, modal |
| Heading 3 | 20/28 | 500 | Judul panel |
| Heading 4 | 16/24 | 500 | Judul kartu, form group |
| Body | 14/20 | 400 | Teks default, sel tabel |
| Input/Button | 16/24 | 400 | Field dan tombol |
| Small | 12/16 | 400 | Caption, helper text, tabs |
| Label | 11/16 | 600 caps | Status label saja |

## Spacing dan grid

- **8px grid.** Sudut: 4px (kontrol, kartu), 8px (panel).
- **Layout:** max-width 1200px, sidebar 240px (collapse ke bottom bar < 768px).
- **Breakpoints:** 640, 768, 1024, 1280.

## Komponen utama (kelas Mirotone)

| Komponen | Kelas | Ukuran |
|---|---|---|
| Tombol utama | `button button-primary` | 48px default, 40px medium, 36px small |
| Tombol sekunder | `button button-secondary` | |
| Tombol tertiary | `button button-tertiary` | |
| Tombol bahaya | `button button-danger` | Selalu minta konfirmasi |
| Input teks | `input` | 48px tinggi |
| Textarea | `textarea` | Tumbuh dengan konten |
| Tabs | `tabs` | 2–4 tab |
| Tag | `tag` | 30px, user-defined |
| Label status | `label` | 16px, huruf kapital semua, 11px |
| App card | `app-card` | Accent bar 8px kiri |
| Tabel | `table` | Header indigo600, row 50px |

## App card: warna accent bar

```css
/* via --accent-color */
default (open)  → blue700
done            → green700
blocked         → red700
at risk         → yellow700
```

## Pola khusus AI

| Elemen | Aturan |
|---|---|
| Label **Draf AI** | Label kecil (12px) di atas setiap hasil AI |
| Kartu Assistant | App card bergaris biru, tombol **Ulangi** (tertiary) dan **Tutup** |
| Sumber | Baris "Sumber: n tugas, m check-in" yang bisa diklik |
| Galat | Banner sesuai kode galat di `docs/design/09-ai-assistant.md` |
| Kolom key | Tipe `password`, tombol **Uji koneksi** (secondary), penanda Tersambung/Gagal |

## Aksesibilitas (wajib)

- Kontras teks minimal 4.5:1 (WCAG 2.2 AA).
- Focus ring selalu terlihat — jangan `outline: none` sendirian.
- Touch target minimal 44×44px.
- Setiap input punya label terlihat.
- Status memakai teks **dan** warna (jangan hanya warna).
- `aria-live="polite"` untuk toast; `role="alert"` untuk error.
- Hormati `prefers-reduced-motion`: hapus gerakan, pertahankan fade.
