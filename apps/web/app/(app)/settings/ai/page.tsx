/**
 * app/(app)/settings/ai/page.tsx — Personal AI settings page
 * Source: docs/design/09-ai-assistant.md (personal settings table)
 */

import type { Metadata } from 'next'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import AISettingsClient from './AISettingsClient'

export const metadata: Metadata = { title: 'AI Assistant' }

export default async function AISettingsPage() {
  const session = await auth()
  if (!session?.user?.email) redirect('/login')

  return (
    <div className="page-ai-settings">
      <header className="page-header">
        <h1 className="page-title">AI Assistant</h1>
        <p className="page-desc">Connect your preferred API key to enable AI features.</p>
      </header>
      <AISettingsClient />
      <style>{`
        .page-ai-settings { max-width: 560px; }
        .page-header { margin-bottom: var(--space-large); }
        .page-title { font-size: 28px; font-weight: 600; color: var(--color-text); margin: 0 0 4px; }
        .page-desc { margin: 0; font-size: 14px; color: var(--color-text-secondary); }
      `}</style>
    </div>
  )
}
