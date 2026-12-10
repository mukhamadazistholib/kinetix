import type { NextConfig } from 'next'
import createMDX from '@next/mdx'

const withMDX = createMDX({
  extension: /\.mdx?$/,
})

const nextConfig: NextConfig = {
  output: 'export',         // Static export untuk Cloudflare Pages
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  reactStrictMode: true,
  images: {
    unoptimized: true,      // Diperlukan untuk static export
  },

  // Izinkan import CSS dari packages/ di luar root apps/site
  transpilePackages: ['@kinetix/tokens'],
}

export default withMDX(nextConfig)
