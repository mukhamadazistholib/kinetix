import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Hubungkan AI Assistant' }

export default function AIDocsPage() {
  return (
    <article className="docs-article">
      <h1>Hubungkan AI Assistant</h1>
      <p className="docs-intro">
        Kinetix Assistant menggunakan API key milikmu sendiri. Data tidak melewati server Kinetix — langsung ke provider pilihanmu.
      </p>

      <h2>Provider yang didukung</h2>
      <div className="provider-table">
        <div className="provider-row provider-header">
          <div>Provider</div><div>Model default</div><div>Catatan penting</div>
        </div>
        <div className="provider-row">
          <div><strong>Google Gemini</strong></div>
          <div><code>gemini-2.0-flash</code></div>
          <div>⚠ Tier gratis: Google dapat menggunakan data untuk pelatihan model. Gunakan tier berbayar untuk data sensitif.</div>
        </div>
        <div className="provider-row">
          <div><strong>Groq</strong></div>
          <div><code>llama-3.3-70b-versatile</code></div>
          <div>Cepat. Periksa kebijakan data terbaru di groq.com/privacy sebelum dipakai untuk data sensitif.</div>
        </div>
        <div className="provider-row">
          <div><strong>Kompatibel OpenAI</strong></div>
          <div>(isi sendiri)</div>
          <div>OpenRouter, Together AI, dan provider lain yang kompatibel dengan format chat/completions.</div>
        </div>
      </div>

      <h2>Cara mendapatkan API key Gemini</h2>
      <ol>
        <li>Buka <a href="https://aistudio.google.com" target="_blank" rel="noopener">Google AI Studio</a>.</li>
        <li>Klik <strong>Get API key → Create API key in new project</strong>.</li>
        <li>Salin key yang muncul.</li>
        <li>Di Kinetix, buka <strong>Pengaturan → AI Assistant</strong>, pilih Gemini, tempel key, klik Simpan.</li>
        <li>Klik <strong>Uji koneksi</strong> untuk memastikan key bekerja.</li>
      </ol>

      <h2>Cara mendapatkan API key Groq</h2>
      <ol>
        <li>Daftar di <a href="https://console.groq.com" target="_blank" rel="noopener">console.groq.com</a>.</li>
        <li>Buka <strong>API Keys → Create API Key</strong>.</li>
        <li>Salin key, lalu pasang di Kinetix dengan provider Groq.</li>
      </ol>

      <h2>Data apa yang dikirim ke AI?</h2>
      <p>Saat kamu menggunakan fitur AI, Kinetix mengirimkan data berikut ke provider pilihanmu:</p>
      <ul>
        <li><strong>Smart check-in</strong> — judul dan status tugas aktifmu (bukan email atau ID internal), isi check-in kemarin</li>
        <li><strong>Daily Brief</strong> — judul, status, prioritas, dan tanggal tenggat tugas aktifmu</li>
      </ul>
      <p>Kinetix tidak menyimpan isi percakapan AI. Hanya metadata pemakaian (fitur, provider, latensi) yang dicatat untuk keperluan pemantauan.</p>

      <h2>Enkripsi key</h2>
      <p>
        API key dienkripsi dengan AES-256-GCM sebelum disimpan di Google Script Properties.
        Key tidak pernah dikirim balik ke browser — hanya 4 karakter terakhir yang ditampilkan sebagai konfirmasi.
      </p>

      <h2>Pemecahan masalah</h2>
      <div className="troubleshoot-table">
        <div className="ts-row ts-header"><div>Pesan</div><div>Penyebab</div><div>Solusi</div></div>
        <div className="ts-row">
          <div>Key ditolak provider</div>
          <div>Key tidak valid atau kedaluwarsa</div>
          <div>Buat key baru di konsol provider, simpan lagi di Kinetix</div>
        </div>
        <div className="ts-row">
          <div>Batas pemakaian tercapai</div>
          <div>Kuota free tier habis</div>
          <div>Tunggu reset kuota harian, atau tingkatkan ke tier berbayar</div>
        </div>
        <div className="ts-row">
          <div>AI dinonaktifkan oleh admin</div>
          <div>Admin workspace menonaktifkan fitur AI</div>
          <div>Hubungi Admin workspace</div>
        </div>
        <div className="ts-row">
          <div>Asisten terlalu lama menjawab</div>
          <div>Timeout 25 detik</div>
          <div>Coba lagi, atau coba model yang lebih kecil</div>
        </div>
      </div>

      <style>{`
        .docs-article h1 { font-size: 32px; font-weight: 700; margin: 0 0 8px; }
        .docs-intro { font-size: 16px; color: var(--color-text-secondary); margin: 0 0 var(--space-large); }
        .docs-article h2 { font-size: 20px; font-weight: 600; margin: var(--space-large) 0 var(--space-xsmall); padding-top: var(--space-large); border-top: 1px solid var(--color-divider); }
        .docs-article p { font-size: 15px; color: var(--color-text); line-height: 1.7; margin: 0 0 var(--space-medium); }
        .docs-article ul, .docs-article ol { padding-left: var(--space-large); }
        .docs-article li { font-size: 15px; margin-bottom: var(--space-xxsmall); line-height: 1.6; }
        .docs-article code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; background: var(--indigo50); padding: 1px 5px; border-radius: 3px; border: 1px solid var(--color-divider); }
        .provider-table, .troubleshoot-table { border: 1px solid var(--color-divider); border-radius: 8px; overflow: hidden; margin-top: var(--space-xsmall); }
        .provider-row, .ts-row { display: grid; padding: 12px var(--space-medium); border-bottom: 1px solid var(--color-divider); font-size: 14px; gap: var(--space-medium); }
        .provider-row { grid-template-columns: 1fr 1.5fr 2fr; }
        .ts-row { grid-template-columns: 1fr 1fr 1.5fr; }
        .provider-row:last-child, .ts-row:last-child { border-bottom: none; }
        .provider-header, .ts-header { font-weight: 600; font-size: 13px; color: var(--color-text-secondary); background: var(--indigo50); }
        @media (max-width: 767px) {
          .provider-row, .ts-row { grid-template-columns: 1fr; }
        }
      `}</style>
    </article>
  )
}
