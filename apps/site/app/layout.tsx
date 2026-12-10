import type { Metadata } from 'next'
import { Open_Sans } from 'next/font/google'
import '@kinetix/tokens/kinetix-tokens.css'
import './globals.css'

const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: { default: 'Kinetix — Work in Motion', template: '%s | Kinetix' },
  description: 'Aplikasi produktivitas tim yang membawa tugas, check-in harian, dan pencatatan waktu ke dalam satu ruang kerja yang tenang — gratis, tanpa database, berbasis Google Sheets.',
  openGraph: {
    title: 'Kinetix — Work in Motion',
    description: 'Tugas, check-in, dan waktu untuk tim kecil. Gratis, berbasis Google Sheets.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={openSans.variable}>
      <body>{children}</body>
    </html>
  )
}
