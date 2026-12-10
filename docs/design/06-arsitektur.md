# Bagian 6 — Arsitektur Sistem

> Sumber: `docs/SystemDesign.md` bagian 6. Gunakan file ini untuk tugas arsitektur, route handler, dan integrasi GAS.

## Gambaran besar

```
Browser → Next.js (tampilan + route handler) → Google OAuth (login)
                                              → Apps Script Web App → Google Sheets
                                                                     → Script Properties (key AI terenkripsi)
                                              → Provider AI (Gemini / Groq / lainnya)
Landing + Docs (statis) → Browser
```

**Empat prinsip:**
1. Browser tidak memegang rahasia.
2. Hak akses dicek dua kali: Next.js dan Apps Script.
3. Google Sheets adalah penyimpanan untuk MVP.
4. AI bekerja di server dan hanya membaca data yang boleh dibaca penggunanya.

## Lapisan

| Lapisan | Teknologi | Tugas |
|---|---|---|
| Tampilan | Next.js App Router, React, Mirotone CSS | Layar, state lokal, optimistic update |
| Route handler | `app/api/*` | Cek login dan peran, validasi, teruskan ke GAS, atur AI |
| `lib/gas.ts` | fetch | Satu-satunya klien ke Apps Script |
| `lib/ai/*` | Adapter provider | Memanggil Gemini, Groq, dan provider lain |
| Apps Script | `Code.gs` | CRUD, peran, kunci, cache, key AI terenkripsi, audit |
| Penyimpanan | Google Sheets | Data tim |

## Struktur repositori (monorepo)

```
kinetix/
  AGENTS.md  .bobignore  .bob/
  apps/
    web/                        # aplikasi Kinetix (Next.js)
      app/(auth)/login
      app/(app)/dashboard tasks checkin time team settings
      app/(app)/settings/members ai
      app/api/...               # route handler
      components/ui             # pembungkus komponen Mirotone
      components/features
      lib/gas.ts  lib/ai/  lib/authz.ts
    site/                       # landing + docs (Next.js, MDX, statis)
      app/(marketing)/  app/docs/  content/docs/id  content/docs/en
  packages/tokens/              # kinetix-tokens.css
  apps-script/Code.gs
  docs/  tests/
```

## Variabel lingkungan

| Variabel | Dipakai di | Keterangan |
|---|---|---|
| `AUTH_SECRET` | web | Rahasia sesi Auth.js |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | web | OAuth client Google |
| `GAS_URL`, `GAS_KEY` | web | Alamat web app Apps Script dan kunci rahasia |
| `AI_ENCRYPTION_KEY` | web | Kunci 32 byte (base64) untuk enkripsi API key AI |
| `APP_URL` | web | Alamat publik aplikasi (untuk OAuth callback) |
| `API_KEY`, `SHEET_ID` | Apps Script (Script Properties) | Kunci rahasia dan ID spreadsheet |

File `.env*` masuk `.bobignore` dan `.gitignore`. Sediakan `.env.example` tanpa nilai asli.
