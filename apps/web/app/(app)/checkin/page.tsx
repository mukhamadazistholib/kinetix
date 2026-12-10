/**
 * app/(app)/checkin/page.tsx — Daily check-in page
 * Source: docs/design/13-design-system.md (screen: check-in mobile)
 */

import type { Metadata } from 'next'
import CheckinClient from './CheckinClient'

export const metadata: Metadata = { title: 'Check-in' }

export default function CheckinPage() {
  return (
    <div className="page-checkin">
      <header className="page-header">
        <h1 className="page-title">Daily check-in</h1>
        <p className="page-desc">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </header>
      <CheckinClient />
      <style>{`
        .page-checkin { max-width: 600px; }
        .page-header { margin-bottom: var(--space-large); }
        .page-title { font-size: 28px; font-weight: 600; color: var(--color-text); margin: 0 0 4px; }
        .page-desc { margin: 0; font-size: 14px; color: var(--color-text-muted); }
      `}</style>
    </div>
  )
}
