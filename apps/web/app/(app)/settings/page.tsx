/**
 * app/(app)/settings/page.tsx — Settings page
 * Redirects to the sub-page that matches the user's role
 */

import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user?.email) redirect('/login')

  // Admin goes directly to member management; others see a placeholder profile page
  if (session.user.role === 'admin') redirect('/settings/members')

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 600, margin: '0 0 16px', color: 'var(--color-text)' }}>
        Settings
      </h1>
      <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>
        Settings page coming soon.
      </p>
    </div>
  )
}
