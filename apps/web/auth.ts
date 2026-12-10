/**
 * auth.ts — Konfigurasi Auth.js (NextAuth v5)
 * Sumber: docs/design/06-arsitektur.md, docs/design/07-peran-hak-akses.md
 *
 * Aturan keamanan:
 * - Hanya email yang terdaftar di sheet Users (status active/invited) yang boleh masuk.
 * - owner_email selalu dari sesi — tidak pernah dari input pengguna.
 * - Peran disimpan di JWT dan disegarkan berkala.
 */

import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import { getUser, activateUser } from '@/lib/gas'

export type UserRole = 'member' | 'lead' | 'admin'
export type UserStatus = 'invited' | 'active' | 'suspended' | 'removed'

export interface SessionUser {
  id: string
  email: string
  name: string
  role: UserRole
  status: UserStatus
  onboardingDone: boolean
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ profile }) {
      if (!profile?.email) return false

      // Cek apakah email terdaftar dan statusnya aktif atau diundang
      const user = await getUser(profile.email)
      if (!user) return '/login?error=not_registered'
      if (user.status === 'suspended') return '/login?error=suspended'
      if (user.status === 'removed') return '/login?error=not_registered'

      // Aktifkan akun 'invited' menjadi 'active' saat login pertama
      if (user.status === 'invited') {
        await activateUser(profile.email)
      }

      return true
    },

    async jwt({ token, profile, trigger }) {
      // Isi peran saat login pertama
      if (profile?.email) {
        const user = await getUser(profile.email)
        if (user) {
          token.role = user.role
          token.status = user.status
          token.userId = user.id
          token.onboardingDone = user.onboardingDone ?? false
        }
      }

      // Segarkan peran saat update (misalnya setelah menerima 403)
      if (trigger === 'update' && token.email) {
        const user = await getUser(token.email as string)
        if (user) {
          token.role = user.role
          token.status = user.status
        }
      }

      return token
    },

    async session({ session, token }) {
      if (session.user && token) {
        session.user.role = token.role as UserRole
        session.user.status = token.status as UserStatus
        session.user.id = token.userId as string
        session.user.onboardingDone = token.onboardingDone as boolean
      }
      return session
    },
  },

  pages: {
    signIn: '/login',
    error: '/login',
  },
})
