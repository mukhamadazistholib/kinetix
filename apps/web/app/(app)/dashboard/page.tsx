/**
 * app/(app)/dashboard/page.tsx — Personal dashboard
 * Source: docs/design/13-design-system.md (screen: dashboard)
 * Shows: Daily Brief AI, task status summary, upcoming deadlines, check-in button
 */

import type { Metadata } from 'next'
import { auth } from '@/auth'
import DailyBrief from '@/components/features/DailyBrief'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const session = await auth()
  const firstName = session?.user?.name?.split(' ')[0] ?? 'you'

  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1 className="dashboard-greeting">
          {greeting}, {firstName}
        </h1>
      </header>

      {/* Daily Brief AI */}
      <DailyBrief />

      {/* Task status summary */}
      <section aria-labelledby="summary-heading" className="dashboard-summary">
        <h2 id="summary-heading" className="sr-only">Task summary</h2>
        <div className="summary-cards">
          <SummaryCard label="To do"          count={0} accent="blue" />
          <SummaryCard label="Doing"          count={0} accent="yellow" />
          <SummaryCard label="In review"      count={0} accent="blue" />
          <SummaryCard label="Done this week" count={0} accent="green" />
        </div>
      </section>

      {/* Today's check-in */}
      <section aria-labelledby="checkin-heading" className="dashboard-checkin app-card">
        <h2 id="checkin-heading" className="dashboard-section-title">Today&apos;s check-in</h2>
        <p className="dashboard-section-desc">Share your plan and blockers with the team.</p>
        <a href="/checkin" className="button button-primary">
          Send check-in
        </a>
      </section>

      {/* Upcoming deadlines */}
      <section aria-labelledby="due-heading" className="dashboard-due">
        <h2 id="due-heading" className="dashboard-section-title">Due soon</h2>
        <div className="dashboard-empty" role="status">
          <p>No tasks with a deadline yet. <a href="/tasks">Add your first task</a>.</p>
        </div>
      </section>

      <style>{`
        .dashboard {
          max-width: 800px;
        }
        .dashboard-header {
          margin-bottom: var(--space-large);
        }
        .dashboard-greeting {
          font-size: 28px;
          font-weight: 600;
          color: var(--color-text);
          margin: 0;
        }
        .summary-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-medium);
          margin-bottom: var(--space-large);
        }
        @media (max-width: 767px) {
          .summary-cards { grid-template-columns: repeat(2, 1fr); }
        }
        .summary-card {
          background: #fff;
          border: 1px solid var(--color-divider);
          border-radius: var(--radius-medium);
          padding: var(--space-medium);
          border-left: 4px solid var(--accent-color);
        }
        .summary-card-count {
          font-size: 28px;
          font-weight: 700;
          color: var(--color-text);
          line-height: 1;
          margin-bottom: var(--space-xxsmall);
        }
        .summary-card-label {
          font-size: 12px;
          color: var(--color-text-secondary);
        }
        .dashboard-checkin {
          padding: var(--space-medium) var(--space-large);
          margin-bottom: var(--space-large);
          background: #fff;
          border: 1px solid var(--color-divider);
          border-left: 8px solid var(--blue700);
          border-radius: var(--radius-medium);
        }
        .dashboard-section-title {
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 var(--space-xxsmall);
          color: var(--color-text);
        }
        .dashboard-section-desc {
          font-size: 14px;
          color: var(--color-text-secondary);
          margin: 0 0 var(--space-medium);
        }
        .dashboard-due {
          background: #fff;
          border: 1px solid var(--color-divider);
          border-radius: var(--radius-medium);
          padding: var(--space-medium) var(--space-large);
        }
        .dashboard-empty {
          font-size: 14px;
          color: var(--color-text-secondary);
          padding: var(--space-medium) 0;
        }
        .dashboard-empty a {
          color: var(--color-action);
        }
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0,0,0,0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </div>
  )
}

function SummaryCard({
  label,
  count,
  accent,
}: {
  label: string
  count: number
  accent: 'blue' | 'yellow' | 'green' | 'red'
}) {
  const accentColor = {
    blue: 'var(--blue700)',
    yellow: 'var(--yellow700)',
    green: 'var(--green700)',
    red: 'var(--red700)',
  }[accent]

  return (
    <div className="summary-card" style={{ '--accent-color': accentColor } as React.CSSProperties}>
      <div className="summary-card-count">{count}</div>
      <div className="summary-card-label">{label}</div>
    </div>
  )
}
