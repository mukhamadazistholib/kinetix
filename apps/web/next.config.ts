import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Self-host Open Sans — tidak ada request keluar untuk font
  // (via next/font/google dengan output statis lokal)

  // Strict mode React
  reactStrictMode: true,

  // Izinkan import CSS dari packages/ di luar root apps/web
  transpilePackages: ['@kinetix/tokens'],
}

export default nextConfig
