/**
 * app/(app)/time/page.tsx — Timer and time tracking page
 * Source: docs/design/13-design-system.md (screen: time)
 */

import type { Metadata } from 'next'
import TimeClient from './TimeClient'

export const metadata: Metadata = { title: 'Time' }

export default function TimePage() {
  return (
    <div className="page-time">
      <header className="page-header">
        <h1 className="page-title">Time</h1>
        <p className="page-desc">Track the time you spend on each task.</p>
      </header>
      <TimeClient />
      <style>{`
        .page-time { max-width: 700px; }
        .page-header { margin-bottom: var(--space-large); }
        .page-title { font-size: 28px; font-weight: 600; color: var(--color-text); margin: 0 0 4px; }
        .page-desc { margin: 0; font-size: 14px; color: var(--color-text-muted); }
      `}</style>
    </div>
  )
}
