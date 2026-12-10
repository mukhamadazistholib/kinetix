/**
 * app/(app)/onboarding/page.tsx — Onboarding page
 * Routing: /onboarding
 * Admin → 5 steps. Member → 3-step welcome.
 * Source: docs/design/01-ringkasan.md (section 8)
 */

import type { Metadata } from 'next'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import AdminOnboarding from './AdminOnboarding'
import MemberWelcome from './MemberWelcome'

export const metadata: Metadata = { title: 'Get started' }

export default async function OnboardingPage() {
  const session = await auth()
  if (!session?.user?.email) redirect('/login')

  // Sudah selesai onboarding → ke dashboard
  if (session.user.onboardingDone) redirect('/dashboard')

  if (session.user.role === 'admin') {
    return <AdminOnboarding userName={session.user.name ?? ''} />
  }

  return <MemberWelcome userName={session.user.name ?? ''} />
}
