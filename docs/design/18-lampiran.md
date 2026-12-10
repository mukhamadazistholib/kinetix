# Bagian 18 — Lampiran

> Sumber: `docs/SystemDesign.md` bagian 18. Gunakan file ini untuk menulis tes dan untuk dirujuk dalam prompt.

## 18.1 Daftar kebutuhan

### Kelola pengguna

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| U-01 | Login Google dengan daftar email yang diizinkan | Email tidak terdaftar ditolak dengan pesan jelas; email terdaftar masuk dan mendapat peran dari sheet `Users` |
| U-02 | Tiga peran dengan tabel hak akses di dua lapis | Semua skenario di 18.2 lulus |
| U-03 | Admin pertama dibuat oleh `setup()`, dengan onboarding 5 langkah | Setelah `setup()`, login pertama masuk ke onboarding; langkah bisa dilewati kecuali langkah 1 |
| U-04 | Admin mengundang anggota (email dan peran) | Baris `Users` berstatus `invited` muncul; email ganda ditolak |
| U-05 | Login pertama anggota mengaktifkan akun dan menampilkan sambutan 3 langkah | Status menjadi `active`; sambutan hanya tampil sekali |
| U-06 | Admin mengubah peran, menangguhkan, dan menghapus; Admin terakhir dilindungi | Semua aksi berhasil; menurunkan Admin terakhir ditolak |
| U-07 | Permintaan akses untuk email yang belum terdaftar | Tombol membuat baris di `AccessRequests`; Admin bisa menyetujui atau menolak |
| U-08 | Catatan audit untuk aksi sensitif | Setiap aksi sensitif menambah satu baris `AuditLog` |
| U-09 | Peran disegarkan berkala; akun ditangguhkan ditolak | Perubahan peran berlaku maksimal 5 menit; akun ditangguhkan ditolak pada permintaan berikutnya |

### AI Assistant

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

### Aplikasi inti

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| W-01 | Board personal dengan tugas (status dan prioritas) | Buat, ubah, hapus tugas milik sendiri; kolom status bekerja |
| W-02 | Check-in harian | Bisa dikirim dan diubah di hari yang sama |
| W-03 | Timer dan catatan waktu | Timer mencatat menit ke tugas yang dipilih |
| W-04 | Team Pulse tanpa AI | Lead dan Admin melihat siapa yang sudah check-in dan siapa terhambat |
| W-05 | Dashboard dengan ringkasan dan daftar langkah awal | Menampilkan hitungan per status dan tenggat terdekat |
| W-06 | Pengaturan profil dan workspace | Pengguna mengubah bahasa dan zona waktu; Admin mengubah nama workspace |

### Situs landing dan docs

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| S-01 | Landing dengan 10 bagian (lihat `docs/SystemDesign.md` bagian 14.4) | Semua bagian ada dalam dua bahasa |
| S-02 | Docs: menu samping, daftar isi halaman, pencarian | Pencarian menemukan halaman dari judul dan isi |
| S-03 | Dua bahasa dengan pengalih | Setiap halaman punya padanan Indonesia dan Inggris |
| S-04 | Panduan memasang workspace | Orang baru bisa memasang hanya dari panduan |
| S-05 | Panduan hubungkan Gemini, Groq, dan provider bebas | Setiap panduan punya langkah, data yang dikirim, dan pemecahan masalah |
| S-06 | Panduan peran, hak akses, dan pertama kali masuk | Sesuai bagian 7 dan 8 |
| S-07 | FAQ dan catatan rilis | Ada di menu docs |
| S-08 | Performa dan aksesibilitas situs | Lolos pemeriksaan LCP < 2.5s, CLS < 0.1, tidak ada pelanggaran axe |

### Kualitas

| ID | Kebutuhan | Selesai jika |
|---|---|---|
| Q-01 | Aksesibilitas WCAG 2.2 AA | Tidak ada pelanggaran axe; jalur keyboard teruji |
| Q-02 | Performa | LCP < 2.5s, CLS < 0.1 |
| Q-03 | Tes hak akses | Skenario 18.2 otomatis dan lulus |
| Q-04 | Tes keluaran AI | Keluaran tidak valid diubah menjadi ringkasan cadangan |
| Q-05 | Tidak ada rahasia di browser atau log | Tinjauan keamanan tidak menemukan kebocoran |

## 18.2 Skenario uji hak akses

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
| Email tidak terdaftar mencoba masuk | Ditolak; pesan tidak menyebut daftar anggota |
| Member memanggil fitur AI tim (laporan mingguan) | Ditolak (403) |
