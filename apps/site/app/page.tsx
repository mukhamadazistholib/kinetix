/**
 * app/page.tsx — Landing page Kinetix (10 seksi)
 * Sumber: docs/design/01-ringkasan.md, KinetixUI-Design-System.pdf
 */

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Kinetix — Work in Motion',
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? '#'

// ── Sub-components ─────────────────────────────────────────────────────────

function NavBar() {
  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <div className="container navbar-inner">
        <a href="/" className="navbar-logo" aria-label="Kinetix beranda">
          <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <line x1="20" y1="12" x2="20" y2="52" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
            <line x1="20" y1="30" x2="44" y2="12" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
            <line x1="20" y1="30" x2="44" y2="52" stroke="#ffd02f" strokeWidth="7" strokeLinecap="round" />
          </svg>
          <span>Kinetix</span>
        </a>
        <div className="navbar-links">
          <a href="#fitur">Fitur</a>
          <a href="#cara-kerja">Cara kerja</a>
          <a href="/docs">Dokumentasi</a>
          <a href={APP_URL} className="navbar-cta">Coba gratis</a>
        </div>
      </div>
    </nav>
  )
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-badge">AI-Powered Business Transformation</div>
        <h1 id="hero-title" className="hero-title">
          Kerja tim yang terlihat,<br />setiap hari.
        </h1>
        <p className="hero-subtitle">
          Kinetix menyatukan tugas, check-in harian, dan pencatatan waktu dalam satu ruang kerja yang tenang.
          Dilengkapi AI Assistant yang memakai API key-mu sendiri — gratis, berbasis Google Sheets.
        </p>
        <div className="hero-actions">
          <a href={APP_URL} className="btn btn-primary">Mulai gratis</a>
          <a href="#cara-kerja" className="btn btn-secondary">Lihat cara kerja</a>
        </div>
        <p className="hero-note">Tidak butuh kartu kredit. Data tetap di Google Sheets timmu.</p>
      </div>
    </section>
  )
}

function Features() {
  const features = [
    {
      icon: '☑',
      title: 'Board personal',
      desc: 'Kelola tugas dengan 4 kolom status. Prioritas, tenggat, dan tag dalam satu tampilan.',
    },
    {
      icon: '✎',
      title: 'Check-in harian',
      desc: 'Kirim rencana dan hambatan dalam satu menit. Lead langsung melihatnya di Team Pulse.',
    },
    {
      icon: '◷',
      title: 'Timer & catatan waktu',
      desc: 'Catat waktu per tugas dengan satu klik. Lihat ke mana waktu mingguanmu pergi.',
    },
    {
      icon: '✨',
      title: 'AI Assistant',
      desc: 'Smart check-in dan Daily Brief yang memahami konteks tugasmu. Pakai API key Gemini atau Groq milikmu sendiri.',
    },
    {
      icon: '◈',
      title: 'Team Pulse',
      desc: 'Lead dan Admin melihat siapa yang terhambat sebelum deadline terlewat.',
    },
    {
      icon: '📊',
      title: 'Berbasis Google Sheets',
      desc: 'Data tim tetap di spreadsheet yang sudah kalian miliki. Tidak ada database baru untuk dikelola.',
    },
  ]

  return (
    <section id="fitur" className="features" aria-labelledby="features-title">
      <div className="container">
        <h2 id="features-title" className="section-title">Semua yang dibutuhkan tim kecil</h2>
        <p className="section-subtitle">
          Tidak ada fitur yang tidak dipakai. Tidak ada paket berbayar untuk fitur dasar.
        </p>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon" aria-hidden="true">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { n: 1, title: 'Buat workspace', desc: 'Hubungkan Google Spreadsheet timmu sebagai database. Satu kali setup, selesai.' },
    { n: 2, title: 'Undang tim', desc: 'Admin menambahkan email anggota dan memilih peran: Member, Lead, atau Admin.' },
    { n: 3, title: 'Mulai bekerja', desc: 'Anggota buka board, kirim check-in, dan catat waktu. Lead lihat Team Pulse.' },
    { n: 4, title: 'Aktifkan AI', desc: 'Pasang API key Gemini atau Groq. Dapatkan Daily Brief dan Smart check-in.' },
  ]

  return (
    <section id="cara-kerja" className="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="section-title">Siap dalam 10 menit</h2>
        <div className="steps">
          {steps.map((s) => (
            <div key={s.n} className="step">
              <div className="step-num" aria-hidden="true">{s.n}</div>
              <div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AiSection() {
  return (
    <section className="ai-section" aria-labelledby="ai-title">
      <div className="container ai-inner">
        <div className="ai-text">
          <div className="section-label">AI-Powered</div>
          <h2 id="ai-title" className="section-title left">Asisten yang mengerti konteks kerjamu</h2>
          <p className="section-desc">
            Kinetix Assistant membaca tugasmu dan check-in kemarin untuk membuat draf hari ini secara otomatis.
            Kamu tetap yang memutuskan — AI hanya membuat usulan.
          </p>
          <ul className="ai-features-list">
            <li>✓ <strong>Smart check-in</strong> — draf rencana dari tugas aktifmu</li>
            <li>✓ <strong>Daily Brief</strong> — 3 prioritas hari ini beserta alasannya</li>
            <li>✓ <strong>API key milikmu</strong> — Gemini, Groq, atau provider lain</li>
            <li>✓ <strong>Tanpa lock-in</strong> — ganti provider kapan saja</li>
          </ul>
          <p className="ai-privacy-note">
            Data tugasmu dikirim ke provider yang kamu pilih. Kinetix tidak menyimpan isi percakapan.
          </p>
        </div>
        <div className="ai-visual" aria-hidden="true">
          <div className="ai-card-demo">
            <div className="ai-card-header">
              <span className="ai-label-demo">Draf AI</span>
              <span className="ai-card-title-demo">Kinetix Assistant</span>
            </div>
            <div className="ai-priority-demo">
              <div className="ai-priority-num">1</div>
              <div>
                <div className="ai-priority-t">Selesaikan laporan mingguan</div>
                <div className="ai-priority-r">Tenggat hari ini, prioritas tinggi</div>
              </div>
            </div>
            <div className="ai-priority-demo">
              <div className="ai-priority-num">2</div>
              <div>
                <div className="ai-priority-t">Review PR Rina</div>
                <div className="ai-priority-r">Menunggu review 2 hari</div>
              </div>
            </div>
            <div className="ai-priority-demo">
              <div className="ai-priority-num">3</div>
              <div>
                <div className="ai-priority-t">Update dokumentasi API</div>
                <div className="ai-priority-r">Terhambat akses</div>
              </div>
            </div>
            <div className="ai-card-footer-demo">Ulangi</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="harga" className="pricing" aria-labelledby="pricing-title">
      <div className="container">
        <h2 id="pricing-title" className="section-title">Gratis, selamanya</h2>
        <p className="section-subtitle">
          Kinetix dibangun di atas infrastruktur gratis. Tidak ada kartu kredit, tidak ada batas pengguna selama pilot.
        </p>
        <div className="pricing-card">
          <div className="pricing-price">Rp0</div>
          <div className="pricing-period">selama pilot</div>
          <ul className="pricing-list">
            <li>✓ Semua fitur inti (board, check-in, timer)</li>
            <li>✓ Team Pulse untuk Lead</li>
            <li>✓ AI Assistant (pakai key sendiri)</li>
            <li>✓ Data di Google Sheets milikmu</li>
            <li>✓ Tidak ada batas anggota selama pilot</li>
          </ul>
          <a href={APP_URL} className="btn btn-primary pricing-cta">Mulai sekarang</a>
        </div>
        <p className="pricing-note">
          Biaya infrastruktur (hosting, GAS, Gemini free tier) hampir nol untuk tim 10–50 orang.
          Kebijakan hosting gratis dapat berubah — lihat <a href="/docs/biaya">halaman biaya</a> untuk detail terkini.
        </p>
      </div>
    </section>
  )
}

function Personas() {
  const personas = [
    {
      name: 'Dimas',
      role: 'Developer · Member',
      quote: 'Aku tahu apa yang harus dikerjakan hari ini, dan laporan check-in selesai dalam satu menit.',
    },
    {
      name: 'Rina',
      role: 'Team Lead',
      quote: 'Team Pulse menunjukkan siapa yang terhambat sebelum aku harus bertanya satu per satu.',
    },
    {
      name: 'Sari',
      role: 'Admin',
      quote: 'Data ada di Google Sheets kami sendiri. Tidak ada tool baru yang harus dikelola IT.',
    },
  ]

  return (
    <section className="personas" aria-labelledby="personas-title">
      <div className="container">
        <h2 id="personas-title" className="section-title">Dibuat untuk tim kecil yang serius</h2>
        <div className="personas-grid">
          {personas.map((p) => (
            <div key={p.name} className="persona-card">
              <div className="persona-avatar" aria-hidden="true">
                {p.name[0]}
              </div>
              <blockquote className="persona-quote">"{p.quote}"</blockquote>
              <div className="persona-name">{p.name}</div>
              <div className="persona-role">{p.role}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TechStack() {
  const stack = [
    { label: 'Next.js 15', note: 'MIT' },
    { label: 'Auth.js', note: 'MIT' },
    { label: 'Google Sheets', note: 'Gratis' },
    { label: 'Apps Script', note: 'Gratis' },
    { label: 'Mirotone CSS', note: 'MIT' },
    { label: 'Open Sans', note: 'OFL' },
    { label: 'Vercel Hobby', note: 'Gratis' },
  ]

  return (
    <section className="tech-stack" aria-labelledby="stack-title">
      <div className="container">
        <h2 id="stack-title" className="section-title">100% resource gratis</h2>
        <p className="section-subtitle">
          Setiap komponen Kinetix menggunakan lisensi MIT, OFL, atau layanan gratis yang stabil.
        </p>
        <div className="stack-chips">
          {stack.map((s) => (
            <div key={s.label} className="stack-chip">
              <span className="stack-label">{s.label}</span>
              <span className="stack-note">{s.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="cta-section" aria-labelledby="cta-title">
      <div className="container cta-inner">
        <h2 id="cta-title" className="cta-title">Mulai hari ini, gratis</h2>
        <p className="cta-desc">
          Butuh kurang dari 10 menit untuk setup workspace dan mengundang tim.
        </p>
        <div className="cta-actions">
          <a href={APP_URL} className="btn btn-primary btn-large">Buat workspace</a>
          <a href="/docs" className="btn btn-secondary">Baca dokumentasi</a>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <svg width="24" height="24" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <line x1="20" y1="12" x2="20" y2="52" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
              <line x1="20" y1="30" x2="44" y2="12" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
              <line x1="20" y1="30" x2="44" y2="52" stroke="#ffd02f" strokeWidth="7" strokeLinecap="round" />
            </svg>
            <span>Kinetix</span>
          </div>
          <p className="footer-tagline">Work in Motion</p>
        </div>
        <nav className="footer-nav" aria-label="Tautan footer">
          <div className="footer-col">
            <div className="footer-col-title">Produk</div>
            <a href="#fitur">Fitur</a>
            <a href="#cara-kerja">Cara kerja</a>
            <a href="#harga">Harga</a>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Dokumentasi</div>
            <a href="/docs">Mulai</a>
            <a href="/docs/setup">Setup workspace</a>
            <a href="/docs/ai">Hubungkan AI</a>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Lainnya</div>
            <a href="/docs/privacy">Privasi</a>
            <a href="/docs/changelog">Changelog</a>
          </div>
        </nav>
      </div>
      <div className="footer-bottom">
        <div className="container">
          © 2026 Kinetix. Dibuat dengan ❤ untuk tim Indonesia.
        </div>
      </div>
    </footer>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <>
      <a href="#main-content" className="skip-link">Lewati ke konten utama</a>
      <NavBar />
      <main id="main-content">
        <Hero />
        <Features />
        <HowItWorks />
        <AiSection />
        <Personas />
        <Pricing />
        <TechStack />
        <CTA />
      </main>
      <Footer />
      <style>{landingStyles}</style>
    </>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const landingStyles = `
  /* Skip link */
  .skip-link {
    position: absolute; top: -100%; left: var(--space-medium);
    z-index: 100; padding: 8px 16px; background: var(--blue700); color: #fff;
    border-radius: 4px; font-weight: 600; text-decoration: none;
  }
  .skip-link:focus { top: var(--space-medium); }

  /* Navbar */
  .navbar {
    position: sticky; top: 0; z-index: 10;
    background: rgba(255,255,255,0.95); backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--color-divider);
  }
  .navbar-inner {
    display: flex; align-items: center; justify-content: space-between;
    height: 60px;
  }
  .navbar-logo {
    display: flex; align-items: center; gap: 8px;
    font-size: 18px; font-weight: 700; color: var(--color-text);
    text-decoration: none; letter-spacing: -0.02em;
  }
  .navbar-links {
    display: flex; align-items: center; gap: var(--space-large);
    font-size: 14px;
  }
  .navbar-links a { color: var(--color-text-secondary); text-decoration: none; }
  .navbar-links a:hover { color: var(--color-text); }
  .navbar-cta {
    padding: 8px 16px; background: var(--blue700); color: #fff !important;
    border-radius: 4px; font-weight: 600;
  }
  .navbar-cta:hover { background: var(--blue800) !important; }
  @media (max-width: 639px) {
    .navbar-links a:not(.navbar-cta) { display: none; }
  }

  /* Shared */
  .section-title { font-size: 32px; font-weight: 700; color: var(--color-text); margin: 0 0 var(--space-xsmall); text-align: center; }
  .section-title.left { text-align: left; }
  .section-subtitle { font-size: 16px; color: var(--color-text-secondary); text-align: center; margin: 0 0 var(--space-xxlarge); }
  .section-desc { font-size: 16px; color: var(--color-text-secondary); margin: 0 0 var(--space-large); line-height: 1.7; }
  .section-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--blue700); margin-bottom: var(--space-xsmall); }

  /* Buttons */
  .btn {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 12px 24px; border-radius: 4px; font-size: 16px; font-weight: 600;
    text-decoration: none; cursor: pointer; transition: background 120ms ease-out;
    min-height: 48px;
  }
  .btn-primary { background: var(--blue700); color: #fff; }
  .btn-primary:hover { background: var(--blue800); }
  .btn-secondary { background: #fff; color: var(--blue700); border: 1px solid var(--blue700); }
  .btn-secondary:hover { background: var(--blue100); }
  .btn-large { padding: 16px 32px; font-size: 18px; }

  /* Hero */
  .hero {
    background: var(--indigo50); padding: 80px 0 64px;
    border-bottom: 1px solid var(--color-divider);
  }
  .hero-inner { max-width: 720px; text-align: center; }
  .hero-badge {
    display: inline-block; font-size: 12px; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.08em; color: var(--blue700); background: var(--blue100);
    padding: 4px 12px; border-radius: 2px; margin-bottom: var(--space-medium);
  }
  .hero-title { font-size: 52px; font-weight: 700; color: var(--color-text); line-height: 1.15; margin: 0 0 var(--space-medium); letter-spacing: -0.02em; }
  .hero-subtitle { font-size: 18px; color: var(--color-text-secondary); margin: 0 0 var(--space-large); line-height: 1.7; }
  .hero-actions { display: flex; gap: var(--space-medium); justify-content: center; flex-wrap: wrap; margin-bottom: var(--space-xsmall); }
  .hero-note { font-size: 13px; color: var(--color-text-muted); margin: 0; }
  @media (max-width: 639px) {
    .hero-title { font-size: 36px; }
    .hero-subtitle { font-size: 16px; }
  }

  /* Features */
  .features { padding: 80px 0; }
  .features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-large); }
  @media (max-width: 1023px) { .features-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 639px) { .features-grid { grid-template-columns: 1fr; } }
  .feature-card { padding: var(--space-large); background: var(--indigo50); border-radius: 8px; }
  .feature-icon { font-size: 28px; margin-bottom: var(--space-xsmall); }
  .feature-title { font-size: 16px; font-weight: 600; color: var(--color-text); margin: 0 0 6px; }
  .feature-desc { font-size: 14px; color: var(--color-text-secondary); margin: 0; line-height: 1.6; }

  /* How it works */
  .how-it-works { padding: 80px 0; background: var(--indigo50); }
  .steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-large); margin-top: var(--space-xxlarge); }
  @media (max-width: 1023px) { .steps { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 639px) { .steps { grid-template-columns: 1fr; } }
  .step { display: flex; gap: var(--space-medium); }
  .step-num {
    width: 36px; height: 36px; border-radius: 50%; background: var(--blue700); color: #fff;
    font-size: 16px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .step-title { font-size: 16px; font-weight: 600; color: var(--color-text); margin: 0 0 4px; }
  .step-desc { font-size: 14px; color: var(--color-text-secondary); margin: 0; line-height: 1.6; }

  /* AI section */
  .ai-section { padding: 80px 0; }
  .ai-inner { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-xxxlarge); align-items: center; }
  @media (max-width: 1023px) { .ai-inner { grid-template-columns: 1fr; } }
  .ai-features-list { list-style: none; margin: 0 0 var(--space-medium); padding: 0; display: flex; flex-direction: column; gap: var(--space-xsmall); }
  .ai-features-list li { font-size: 15px; color: var(--color-text); }
  .ai-privacy-note { font-size: 12px; color: var(--color-text-muted); }

  /* AI card demo */
  .ai-card-demo {
    background: #fff; border: 1px solid var(--blue200); border-left: 8px solid var(--blue700);
    border-radius: 8px; padding: var(--space-medium) var(--space-large);
    box-shadow: 0 4px 16px rgba(9,9,9,.08);
  }
  .ai-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: var(--space-xsmall); }
  .ai-label-demo { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--blue700); background: var(--blue100); padding: 1px 6px; border-radius: 2px; }
  .ai-card-title-demo { font-size: 13px; font-weight: 600; color: var(--color-text); }
  .ai-priority-demo { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; border-bottom: 1px solid var(--color-divider); }
  .ai-priority-demo:last-of-type { border-bottom: none; }
  .ai-priority-num { width: 20px; height: 20px; border-radius: 50%; background: var(--blue700); color: #fff; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ai-priority-t { font-size: 13px; font-weight: 500; color: var(--color-text); }
  .ai-priority-r { font-size: 12px; color: var(--color-text-muted); }
  .ai-card-footer-demo { font-size: 12px; color: var(--blue700); text-align: right; padding-top: 8px; cursor: default; }

  /* Personas */
  .personas { padding: 80px 0; background: var(--indigo50); }
  .personas-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-large); margin-top: var(--space-xxlarge); }
  @media (max-width: 1023px) { .personas-grid { grid-template-columns: 1fr; max-width: 480px; } }
  .persona-card { background: #fff; border-radius: 8px; padding: var(--space-large); border: 1px solid var(--color-divider); }
  .persona-avatar { width: 48px; height: 48px; border-radius: 50%; background: var(--blue700); color: #fff; font-size: 20px; font-weight: 700; display: flex; align-items: center; justify-content: center; margin-bottom: var(--space-medium); }
  .persona-quote { font-size: 15px; color: var(--color-text); font-style: italic; margin: 0 0 var(--space-medium); line-height: 1.6; }
  .persona-name { font-size: 14px; font-weight: 600; color: var(--color-text); }
  .persona-role { font-size: 12px; color: var(--color-text-muted); }

  /* Pricing */
  .pricing { padding: 80px 0; }
  .pricing-card { max-width: 400px; margin: 0 auto; background: var(--indigo50); border: 1px solid var(--color-divider); border-radius: 12px; padding: var(--space-xxlarge); text-align: center; }
  .pricing-price { font-size: 56px; font-weight: 700; color: var(--color-text); line-height: 1; margin-bottom: 4px; }
  .pricing-period { font-size: 14px; color: var(--color-text-muted); margin-bottom: var(--space-large); }
  .pricing-list { list-style: none; margin: 0 0 var(--space-large); padding: 0; text-align: left; display: flex; flex-direction: column; gap: var(--space-xsmall); }
  .pricing-list li { font-size: 15px; color: var(--color-text); }
  .pricing-cta { width: 100%; }
  .pricing-note { font-size: 12px; color: var(--color-text-muted); text-align: center; margin-top: var(--space-medium); }
  .pricing-note a { color: var(--color-action); }

  /* Tech stack */
  .tech-stack { padding: 64px 0; background: var(--indigo50); }
  .stack-chips { display: flex; flex-wrap: wrap; gap: var(--space-xsmall); justify-content: center; margin-top: var(--space-large); }
  .stack-chip { display: flex; align-items: center; gap: 6px; padding: 6px 14px; background: #fff; border: 1px solid var(--color-divider); border-radius: 20px; }
  .stack-label { font-size: 14px; font-weight: 500; color: var(--color-text); }
  .stack-note { font-size: 11px; color: var(--green700); font-weight: 600; }

  /* CTA */
  .cta-section { padding: 80px 0; background: var(--blue700); color: #fff; }
  .cta-inner { text-align: center; }
  .cta-title { font-size: 40px; font-weight: 700; margin: 0 0 var(--space-medium); color: #fff; }
  .cta-desc { font-size: 18px; color: rgba(255,255,255,0.85); margin: 0 0 var(--space-large); }
  .cta-actions { display: flex; gap: var(--space-medium); justify-content: center; flex-wrap: wrap; }
  .cta-actions .btn-secondary { color: #fff; border-color: rgba(255,255,255,0.5); background: transparent; }
  .cta-actions .btn-secondary:hover { background: rgba(255,255,255,0.1); }

  /* Footer */
  .site-footer { background: var(--indigo700); color: rgba(255,255,255,0.75); }
  .footer-inner { display: flex; gap: var(--space-xxxlarge); padding: var(--space-xxlarge) 0; flex-wrap: wrap; }
  .footer-brand { flex: 0 0 200px; }
  .footer-logo { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 6px; }
  .footer-tagline { font-size: 13px; margin: 0; color: rgba(255,255,255,0.6); }
  .footer-nav { display: flex; gap: var(--space-xxlarge); flex: 1; flex-wrap: wrap; }
  .footer-col { display: flex; flex-direction: column; gap: 8px; }
  .footer-col-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.5); margin-bottom: 4px; }
  .footer-col a { font-size: 14px; color: rgba(255,255,255,0.75); text-decoration: none; }
  .footer-col a:hover { color: #fff; }
  .footer-bottom { border-top: 1px solid rgba(255,255,255,0.1); padding: var(--space-medium) 0; font-size: 13px; color: rgba(255,255,255,0.5); }
`
