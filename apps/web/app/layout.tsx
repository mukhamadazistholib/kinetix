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
  title: { default: 'Kinetix', template: '%s | Kinetix' },
  description: 'Work in Motion — Aplikasi produktivitas tim untuk check-in, tugas, dan waktu.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className={openSans.variable}>
      <body>{children}</body>
    </html>
  )
}
