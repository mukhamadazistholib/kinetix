/**
 * components/features/DailyBrief.tsx — Daily Brief AI card
 * Source: docs/design/09-ai-assistant.md (personal board layout)
 * - "AI Draft" label at the top
 * - 3 priorities with reasoning
 * - Warning if there are overdue tasks
 * - Retry and Close buttons
 * - Fallback when AI is unavailable
 */

'use client'

import { useState, useCallback } from 'react'

interface Priority {
  title: string
  reason: string
}

interface BriefData {
  priorities: Priority[]
  warnings: string[]
  aiAssisted: boolean
  error?: string
}

type State = 'idle' | 'loading' | 'done' | 'error'

export default function DailyBrief() {
  const [state, setState] = useState<State>('idle')
  const [brief, setBrief] = useState<BriefData | null>(null)
  const [dismissed, setDismissed] = useState(false)

  const load = useCallback(async () => {
    setState('loading')
    try {
      const res = await fetch('/api/ai/brief', { method: 'POST' })
      const json = await res.json()
      if (json.ok) {
        setBrief(json.data.data)
        setState('done')
      } else {
        setState('error')
      }
    } catch {
      setState('error')
    }
  }, [])

  if (dismissed) return null

  return (
    <div className="daily-brief app-card">
      {/* Header */}
      <div className="brief-header">
        <div className="brief-title-row">
          <span className="ai-draft-label">AI Draft</span>
          <span className="brief-title">Kinetix Assistant</span>
        </div>
        <button
          className="button button-tertiary button-small brief-close"
          onClick={() => setDismissed(true)}
          aria-label="Close Daily Brief"
        >
          Close
        </button>
      </div>

      {/* Idle */}
      {state === 'idle' && (
        <div className="brief-idle">
          <p className="brief-desc">Get a summary of your daily priorities from AI.</p>
          <button className="button button-primary button-small" onClick={load}>
            Show Daily Brief
          </button>
        </div>
      )}

      {/* Loading */}
      {state === 'loading' && (
        <div className="brief-loading" aria-busy="true" aria-label="Loading Daily Brief…">
          <div className="brief-skeleton" />
          <div className="brief-skeleton" style={{ width: '80%' }} />
          <div className="brief-skeleton" style={{ width: '65%' }} />
        </div>
      )}

      {/* Error */}
      {state === 'error' && (
        <div className="brief-error" role="alert">
          <p>The assistant could not be loaded right now.</p>
          <button className="button button-tertiary button-small" onClick={load}>
            Try again
          </button>
        </div>
      )}

      {/* Done */}
      {state === 'done' && brief && (
        <div className="brief-content">
          {!brief.aiAssisted && (
            <div className="brief-fallback-note">
              AI is not connected. This is an automatic summary from your tasks.{' '}
              <a href="/settings/ai">Connect AI</a>
            </div>
          )}

          {/* Peringatan */}
          {brief.warnings.length > 0 && (
            <div className="brief-warnings" role="status">
              {brief.warnings.map((w, i) => (
                <div key={i} className="brief-warning">⚠ {w}</div>
              ))}
            </div>
          )}

          {/* Prioritas */}
          {brief.priorities.length === 0 ? (
            <p className="brief-empty">No active tasks. Add a task to get started.</p>
          ) : (
            <ol className="brief-priorities">
              {brief.priorities.map((p, i) => (
                <li key={i} className="brief-priority-item">
                  <span className="priority-num">{i + 1}</span>
                  <div>
                    <div className="priority-title">{p.title}</div>
                    <div className="priority-reason">{p.reason}</div>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {/* Footer */}
          <div className="brief-footer">
            <button className="button button-tertiary button-small" onClick={load}>
              Regenerate
            </button>
          </div>
        </div>
      )}

      <style>{`
        .daily-brief {
          background: #fff;
          border: 1px solid var(--blue200);
          border-left: 8px solid var(--blue700);
          border-radius: var(--radius-medium);
          padding: var(--space-medium) var(--space-large);
          margin-bottom: var(--space-large);
        }
        .brief-header {
          display: flex; align-items: center; gap: var(--space-xsmall);
          margin-bottom: var(--space-xsmall);
        }
        .brief-title-row { display: flex; align-items: center; gap: var(--space-xsmall); flex: 1; }
        .ai-draft-label {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.08em; color: var(--blue700);
          background: var(--blue100); padding: 1px 6px;
          border-radius: 2px; flex-shrink: 0;
        }
        .brief-title { font-size: 14px; font-weight: 600; color: var(--color-text); }
        .brief-close { margin-left: auto; }

        .brief-idle, .brief-error { padding: var(--space-xsmall) 0; }
        .brief-desc { font-size: 14px; color: var(--color-text-secondary); margin: 0 0 var(--space-xsmall); }

        .brief-loading { display: flex; flex-direction: column; gap: var(--space-xxsmall); padding: var(--space-xsmall) 0; }
        .brief-skeleton {
          height: 16px; width: 100%; background: var(--color-surface);
          border-radius: var(--radius-medium);
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @media (prefers-reduced-motion: reduce) { .brief-skeleton { animation: none; } }

        .brief-error { font-size: 14px; color: var(--color-text-secondary); }
        .brief-fallback-note {
          font-size: 12px; color: var(--color-text-muted);
          background: var(--indigo50); border-radius: var(--radius-medium);
          padding: 6px 10px; margin-bottom: var(--space-xsmall);
        }
        .brief-fallback-note a { color: var(--color-action); }
        .brief-warnings { margin-bottom: var(--space-xsmall); }
        .brief-warning {
          font-size: 13px; color: var(--yellow700);
          padding: 4px 0;
        }
        .brief-priorities {
          list-style: none; margin: 0 0 var(--space-xsmall); padding: 0;
          display: flex; flex-direction: column; gap: var(--space-xxsmall);
        }
        .brief-priority-item {
          display: flex; gap: var(--space-xsmall); align-items: flex-start;
          padding: 6px 0; border-bottom: 1px solid var(--color-divider);
        }
        .brief-priority-item:last-child { border-bottom: none; }
        .priority-num {
          width: 20px; height: 20px; border-radius: 50%;
          background: var(--blue700); color: #fff;
          font-size: 11px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; margin-top: 2px;
        }
        .priority-title { font-size: 14px; font-weight: 500; color: var(--color-text); }
        .priority-reason { font-size: 12px; color: var(--color-text-muted); }
        .brief-empty { font-size: 14px; color: var(--color-text-muted); margin: var(--space-xsmall) 0; }
        .brief-footer {
          display: flex; justify-content: flex-end;
          padding-top: var(--space-xsmall);
        }
      `}</style>
    </div>
  )
}
