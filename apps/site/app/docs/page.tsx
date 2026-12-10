import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mulai dengan Kinetix' }

export default function DocsIndexPage() {
  return (
    <article className="docs-article">
      <h1>Mulai dengan Kinetix</h1>
      <p className="docs-intro">
        Kinetix adalah aplikasi produktivitas untuk tim kecil. Panduan ini membantumu setup dalam 10 menit.
      </p>

      <h2>Yang dibutuhkan</h2>
      <ul>
        <li>Akun Google</li>
        <li>Google Spreadsheet kosong (untuk workspace timmu)</li>
        <li>Akses ke Google Apps Script</li>
      </ul>

      <h2>Langkah cepat</h2>
      <ol>
        <li><a href="/docs/setup">Setup workspace</a> — buat spreadsheet dan deploy Apps Script</li>
        <li>Undang tim — Admin menambahkan email anggota di halaman Anggota</li>
        <li>Mulai bekerja — board, check-in, dan timer langsung siap dipakai</li>
        <li><a href="/docs/ai">Hubungkan AI</a> (opsional) — aktifkan Daily Brief dan Smart check-in</li>
      </ol>

      <h2>Bagian dokumentasi</h2>
      <div className="docs-cards">
        {[
          { href: '/docs/setup', title: 'Setup workspace', desc: 'Panduan lengkap dari nol hingga siap pakai.' },
          { href: '/docs/peran', title: 'Peran & hak akses', desc: 'Perbedaan Member, Lead, dan Admin.' },
          { href: '/docs/ai', title: 'Hubungkan AI', desc: 'Setup Gemini, Groq, atau provider lain.' },
          { href: '/docs/biaya', title: 'Biaya & resource', desc: 'Semua komponen gratis dan lisensinya.' },
          { href: '/docs/privacy', title: 'Privasi & data', desc: 'Data ada di Google Sheets timmu.' },
          { href: '/docs/changelog', title: 'Changelog', desc: 'Riwayat perubahan Kinetix.' },
        ].map((card) => (
          <a key={card.href} href={card.href} className="docs-card">
            <div className="docs-card-title">{card.title}</div>
            <div className="docs-card-desc">{card.desc}</div>
          </a>
        ))}
      </div>

      <style>{`
        .docs-article h1 { font-size: 32px; font-weight: 700; margin: 0 0 8px; }
        .docs-intro { font-size: 16px; color: var(--color-text-secondary); margin: 0 0 var(--space-large); }
        .docs-article h2 { font-size: 20px; font-weight: 600; margin: var(--space-large) 0 var(--space-xsmall); padding-top: var(--space-large); border-top: 1px solid var(--color-divider); }
        .docs-article h2:first-of-type { border-top: none; }
        .docs-article ul, .docs-article ol { padding-left: var(--space-large); }
        .docs-article li { font-size: 15px; margin-bottom: var(--space-xxsmall); line-height: 1.6; }
        .docs-cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-medium); margin-top: var(--space-medium); }
        @media (max-width: 639px) { .docs-cards { grid-template-columns: 1fr; } }
        .docs-card {
          display: block; padding: var(--space-medium); background: var(--indigo50);
          border: 1px solid var(--color-divider); border-radius: 8px; text-decoration: none;
        }
        .docs-card:hover { background: var(--blue100); border-color: var(--blue300); }
        .docs-card-title { font-size: 15px; font-weight: 600; color: var(--color-text); margin-bottom: 4px; }
        .docs-card-desc { font-size: 13px; color: var(--color-text-secondary); }
      `}</style>
    </article>
  )
}
