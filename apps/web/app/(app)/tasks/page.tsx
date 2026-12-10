/**
 * app/(app)/tasks/page.tsx — Personal task board
 * Source: docs/design/13-design-system.md (screen: tasks board)
 */

import type { Metadata } from 'next'
import TasksClient from './TasksClient'

export const metadata: Metadata = { title: 'Tasks' }

export default function TasksPage() {
  return (
    <div className="page-tasks">
      <header className="page-header">
        <h1 className="page-title">Tasks</h1>
      </header>
      <TasksClient />
      <style>{`
        .page-tasks { max-width: 1100px; }
        .page-header { margin-bottom: var(--space-large); }
        .page-title { font-size: 28px; font-weight: 600; color: var(--color-text); margin: 0; }
      `}</style>
    </div>
  )
}
