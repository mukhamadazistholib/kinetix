# Gaya kode

- Gunakan TypeScript dengan strict mode.
- Nama variabel `camelCase`, komponen `PascalCase`, file komponen `PascalCase.tsx`.
- Fungsi pendek dan satu tujuan. Tambahkan komentar hanya untuk alasan ("kenapa"), bukan untuk apa yang kode lakukan.
- Tangani galat dengan pesan yang jelas; jangan menelan galat tanpa log.
- Gunakan `const` by default; `let` hanya jika nilai berubah; hindari `var`.
- Import absolut dengan alias `@/` untuk path di dalam `apps/web/` dan `apps/site/`.
