import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Setup Workspace' }

export default function SetupPage() {
  return (
    <article className="docs-article">
      <h1>Setup workspace</h1>
      <p className="docs-intro">
        Panduan ini membawamu dari spreadsheet kosong hingga workspace Kinetix yang siap dipakai tim.
        Estimasi waktu: 10–15 menit.
      </p>

      <h2>Prasyarat</h2>
      <ul>
        <li>Akun Google</li>
        <li>Google Spreadsheet kosong — ini akan menjadi database workspacemu</li>
        <li>Akses deploy Google Apps Script (semua akun Google biasa punya ini)</li>
        <li>Akun Vercel (gratis) atau hosting Next.js lainnya</li>
      </ul>

      <h2>Langkah 1 — Siapkan Google Spreadsheet</h2>
      <ol>
        <li>Buka <a href="https://sheets.google.com" target="_blank" rel="noopener">Google Sheets</a> dan buat spreadsheet baru.</li>
        <li>Beri nama, misalnya <code>Kinetix Workspace — Tim Alpha</code>.</li>
        <li>Catat <strong>ID spreadsheet</strong> dari URL: <code>https://docs.google.com/spreadsheets/d/<strong>ID_DI_SINI</strong>/edit</code>.</li>
      </ol>

      <h2>Langkah 2 — Deploy Google Apps Script</h2>
      <ol>
        <li>Di spreadsheet, klik <strong>Ekstensi → Apps Script</strong>.</li>
        <li>Hapus semua kode yang ada, lalu tempel isi file <code>apps-script/Code.gs</code> dari repositori Kinetix.</li>
        <li>Simpan (Ctrl+S).</li>
        <li>Klik <strong>Project Settings</strong> (ikon roda gigi) → <strong>Script Properties</strong>.</li>
        <li>Tambahkan properti berikut:
          <ul>
            <li><code>SHEET_ID</code> — ID spreadsheet dari langkah 1</li>
            <li><code>API_KEY</code> — string acak panjang (minimal 32 karakter) sebagai kunci rahasia</li>
          </ul>
        </li>
        <li>Kembali ke editor, klik tombol <strong>Jalankan</strong> dan pilih fungsi <code>setup</code>. Izinkan akses saat diminta.</li>
        <li>Klik <strong>Deploy → New deployment</strong>:
          <ul>
            <li>Type: <strong>Web app</strong></li>
            <li>Execute as: <strong>Me</strong></li>
            <li>Who has access: <strong>Anyone</strong></li>
          </ul>
        </li>
        <li>Salin <strong>Web app URL</strong> yang muncul.</li>
      </ol>

      <h2>Langkah 3 — Deploy aplikasi Kinetix</h2>
      <ol>
        <li>Fork atau clone repositori Kinetix.</li>
        <li>Buat project baru di <a href="https://vercel.com" target="_blank" rel="noopener">Vercel</a> dan hubungkan ke repo.</li>
        <li>Atur <strong>Root Directory</strong> ke <code>apps/web</code>.</li>
        <li>Tambahkan environment variables berikut di Vercel:
          <ul>
            <li><code>AUTH_SECRET</code> — jalankan <code>openssl rand -base64 32</code> atau <a href="https://generate-secret.vercel.app/32" target="_blank" rel="noopener">gunakan generator ini</a></li>
            <li><code>AUTH_GOOGLE_ID</code> dan <code>AUTH_GOOGLE_SECRET</code> — dari <a href="https://console.cloud.google.com" target="_blank" rel="noopener">Google Cloud Console</a> (buat OAuth 2.0 Client)</li>
            <li><code>GAS_URL</code> — Web app URL dari langkah 2</li>
            <li><code>GAS_KEY</code> — nilai <code>API_KEY</code> yang sama dari Script Properties</li>
            <li><code>AI_ENCRYPTION_KEY</code> — jalankan <code>node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"</code></li>
            <li><code>APP_URL</code> — URL aplikasimu di Vercel, mis. <code>https://kinetix-tim.vercel.app</code></li>
          </ul>
        </li>
        <li>Deploy. Vercel akan membangun dan menerbitkan aplikasimu.</li>
      </ol>

      <h2>Langkah 4 — Setup OAuth Google</h2>
      <ol>
        <li>Di Google Cloud Console, buka <strong>APIs & Services → Credentials</strong>.</li>
        <li>Edit OAuth 2.0 Client yang sudah dibuat.</li>
        <li>Tambahkan <strong>Authorized redirect URI</strong>: <code>https://[APP_URL]/api/auth/callback/google</code>.</li>
        <li>Simpan.</li>
      </ol>

      <h2>Langkah 5 — Login pertama</h2>
      <ol>
        <li>Buka aplikasimu dan klik <strong>Lanjutkan dengan Google</strong>.</li>
        <li>Login dengan akun Google yang menjalankan fungsi <code>setup</code> tadi — akun ini otomatis menjadi Admin pertama.</li>
        <li>Ikuti onboarding: beri nama workspace dan undang anggota tim.</li>
      </ol>

      <div className="docs-info-box">
        <strong>Butuh bantuan?</strong> Buka <a href="/docs">halaman dokumentasi</a> atau ajukan pertanyaan di halaman login dengan fitur &ldquo;Minta akses&rdquo;.
      </div>

      <style>{`
        .docs-article h1 { font-size: 32px; font-weight: 700; margin: 0 0 8px; }
        .docs-intro { font-size: 16px; color: var(--color-text-secondary); margin: 0 0 var(--space-large); }
        .docs-article h2 { font-size: 20px; font-weight: 600; margin: var(--space-large) 0 var(--space-xsmall); padding-top: var(--space-large); border-top: 1px solid var(--color-divider); }
        .docs-article h2:first-of-type { border-top: none; }
        .docs-article ul, .docs-article ol { padding-left: var(--space-large); }
        .docs-article li { font-size: 15px; margin-bottom: var(--space-xxsmall); line-height: 1.6; }
        .docs-article code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; background: var(--indigo50); padding: 1px 5px; border-radius: 3px; border: 1px solid var(--color-divider); }
        .docs-info-box {
          margin-top: var(--space-large); padding: var(--space-medium);
          background: var(--blue100); border: 1px solid var(--blue300);
          border-radius: 8px; font-size: 14px;
        }
      `}</style>
    </article>
  )
}
