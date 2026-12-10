/**
 * app/docs/layout.tsx — Layout halaman dokumentasi
 */

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Dokumentasi', template: '%s — Docs | Kinetix' },
}

const DOC_LINKS = [
  { href: '/docs', label: 'Mulai' },
  { href: '/docs/setup', label: 'Setup workspace' },
  { href: '/docs/peran', label: 'Peran & hak akses' },
  { href: '/docs/ai', label: 'Hubungkan AI' },
  { href: '/docs/biaya', label: 'Biaya & resource gratis' },
  { href: '/docs/privacy', label: 'Privasi & data' },
  { href: '/docs/changelog', label: 'Changelog' },
]

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="docs-shell">
      {/* Sidebar */}
      <nav className="docs-sidebar" aria-label="Navigasi dokumentasi">
        <div className="docs-logo">
          <a href="/">← Kinetix</a>
        </div>
        <div className="docs-nav-title">Dokumentasi</div>
        <ul className="docs-nav-list" role="list">
          {DOC_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="docs-nav-link">{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Konten */}
      <main className="docs-main" id="main-content">
        {children}
      </main>

      <style>{`
        .docs-shell {
          display: flex; min-height: 100vh;
        }
        .docs-sidebar {
          width: 240px; flex-shrink: 0;
          position: sticky; top: 0; height: 100vh;
          background: var(--indigo50); border-right: 1px solid var(--color-divider);
          padding: var(--space-large) var(--space-medium);
          overflow-y: auto;
        }
        .docs-logo { margin-bottom: var(--space-large); }
        .docs-logo a { font-size: 14px; color: var(--color-action); text-decoration: none; font-weight: 500; }
        .docs-nav-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); margin-bottom: var(--space-xsmall); }
        .docs-nav-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
        .docs-nav-link { display: block; padding: 6px 10px; border-radius: 4px; font-size: 14px; color: var(--color-text-secondary); text-decoration: none; }
        .docs-nav-link:hover { background: #fff; color: var(--color-text); }
        .docs-main {
          flex: 1; min-width: 0; padding: var(--space-xxlarge);
          max-width: 760px;
        }
        @media (max-width: 767px) {
          .docs-sidebar { display: none; }
          .docs-main { padding: var(--space-large) var(--space-medium); }
        }
      `}</style>
    </div>
  )
}
