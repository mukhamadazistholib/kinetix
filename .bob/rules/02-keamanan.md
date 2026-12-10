# Keamanan

- **Jangan pernah mencatat (log)** API key, header `Authorization`, atau isi prompt pengguna.
- Semua panggilan ke Apps Script dan ke provider AI dilakukan **dari server** (route handler Next.js), tidak pernah dari browser.
- Validasi semua input di route handler. Tolak field yang tidak dikenal (`strict` parsing).
- **Hak akses diperiksa dua kali:** di Next.js (`lib/authz.ts`) dan di Apps Script (`Code.gs`) — dengan tabel kebijakan yang sama.
- `owner_email` selalu diisi server dari sesi login; tidak pernah dari body request.
- Keluaran AI harus divalidasi terhadap skema JSON sebelum ditampilkan atau disimpan.
- API key AI dienkripsi (AES-256-GCM) sebelum dikirim ke Apps Script; disimpan di Script Properties, bukan di sheet.
- File `.env*` masuk `.gitignore` dan `.bobignore`. Sediakan `.env.example` tanpa nilai asli.
