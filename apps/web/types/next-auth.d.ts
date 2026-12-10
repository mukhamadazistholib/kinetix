/**
 * types/next-auth.d.ts — Augment tipe NextAuth session
 * Tambahkan field custom: role, status, onboardingDone
 */

import type { UserRole, UserStatus } from '@/auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role: UserRole
      status: UserStatus
      onboardingDone: boolean
    }
  }

  interface User {
    role?: UserRole
    status?: UserStatus
    onboardingDone?: boolean
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: UserRole
    status?: UserStatus
    userId?: string
    onboardingDone?: boolean
  }
}
