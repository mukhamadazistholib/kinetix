# Design system

- Pakai kelas Mirotone lebih dulu (`button`, `input`, `form-group`, `app-card`, `tag`, `label`, `table`, `tabs`) sebelum menulis CSS baru.
- Pakai token CSS (`var(--blue700)`, `var(--space-small)`), jangan nilai hex atau px mentah.
- Satu tombol utama per layar. Tombol aksi utama: `button-primary`. Urutan: primary kanan, secondary kiri.
- Selalu sediakan empat state untuk setiap tampilan data: **loading** (skeleton), **kosong** (pesan + satu aksi), **galat** (apa yang gagal + cara coba lagi), **sukses** (item tampil atau toast).
- Ikuti WCAG 2.2 AA: label input terlihat, fokus ring selalu terlihat, target sentuh minimal 44px.
- Hormati `prefers-reduced-motion`: hapus gerakan, pertahankan fade.
- Warna: `blue700 #314cd9` aksi utama, `indigo700 #343741` teks, `indigo50 #f5f5f7` permukaan. Jangan pakai yellow untuk teks.
- Font: Open Sans via `next/font`. Jangan muat font dari CDN eksternal.
- Ukuran font minimum di UI: 12px. Tinggi kontrol minimum: 36px (small), 40px (medium), 48px (default).
- Label AI: setiap hasil AI diberi label **"Draf AI"** kecil di atas konten.
