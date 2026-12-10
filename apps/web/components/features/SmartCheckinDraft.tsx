/**
 * components/features/SmartCheckinDraft.tsx — Smart check-in AI button + card
 * Source: docs/design/09-ai-assistant.md (A-05, A-11)
 * - "Draft with Kinetix" button in the check-in form
 * - Result: AI Draft label, editable, Regenerate button
 * - Fallback when AI is unavailable
 */

'use client'

import { useState, useCallback } from 'react'

interface CheckinDraft {
  done: string[]
  plan: string[]
  blockers: string[]
  sources: Array<{ type: string; title: string }>
  aiAssisted: boolean
  error?: string
}

interface Props {
  onApply: (draft: { plan: string; blocker: string; done: string }) => void
}

export default function SmartCheckinDraft({ onApply }: Props) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [draft, setDraft] = useState<CheckinDraft | null>(null)
  const [dismissed, setDismissed] = useState(false)

  const load = useCallback(async () => {
    setState('loading')
    try {
      const res = await fetch('/api/ai/checkin-draft', { method: 'POST' })
      const json = await res.json()
      if (json.ok) {
        setDraft(json.data.data)
        setState('done')
      } else {
        setState('error')
      }
    } catch {
      setState('error')
    }
  }, [])

  const handleApply = () => {
    if (!draft) return
    onApply({
      plan: draft.plan.map((p, i) => `${i + 1}. ${p}`).join('\n'),
      blocker: draft.blockers.join('\n'),
      done: draft.done.join('\n'),
    })
    setDismissed(true)
  }

  if (dismissed) return null

  return (
    <div className="smart-checkin">
      {state === 'idle' && (
        <button className="button button-secondary button-small" onClick={load}>
          ✨ Draft with Kinetix
        </button>
      )}

      {state === 'loading' && (
        <div className="sc-loading" aria-busy="true" aria-label="Generating draft…">
          <div className="sc-skeleton" />
          <div className="sc-skeleton" style={{ width: '70%' }} />
        </div>
      )}

      {state === 'error' && (
        <div className="sc-error" role="alert">
          Draft could not be generated.{' '}
          <button className="button button-tertiary button-small" onClick={load}>Try again</button>
        </div>
      )}

      {state === 'done' && draft && (
        <div className="sc-draft">
          <div className="sc-draft-header">
            <span className="ai-draft-label">AI Draft</span>
            <span className="sc-draft-title">Check-in suggestion</span>
            {!draft.aiAssisted && (
              <span className="sc-fallback-badge">Automatic summary</span>
            )}
          </div>

          {draft.plan.length > 0 && (
            <div className="sc-section">
              <div className="sc-section-label">Plan</div>
              <ul className="sc-list">
                {draft.plan.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </div>
          )}

          {draft.done.length > 0 && (
            <div className="sc-section">
              <div className="sc-section-label">Done yesterday</div>
              <ul className="sc-list">
                {draft.done.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>
          )}

          {draft.blockers.length > 0 && (
            <div className="sc-section">
              <div className="sc-section-label">Blockers</div>
              <ul className="sc-list sc-blockers">
                {draft.blockers.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          )}

          {draft.sources.length > 0 && (
            <div className="sc-sources">
              Sources: {draft.sources.map((s) => s.title).join(', ')}
            </div>
          )}

          <div className="sc-draft-actions">
            <button className="button button-tertiary button-small" onClick={load}>
              Regenerate
            </button>
            <button className="button button-tertiary button-small" onClick={() => setDismissed(true)}>
              Close
            </button>
            <button className="button button-primary button-small" onClick={handleApply}>
              Use this draft
            </button>
          </div>
        </div>
      )}

      <style>{`
        .smart-checkin { margin-bottom: var(--space-medium); }
        .sc-loading { display: flex; flex-direction: column; gap: 6px; }
        .sc-skeleton {
          height: 14px; background: var(--color-surface); border-radius: var(--radius-medium);
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @media (prefers-reduced-motion: reduce) { .sc-skeleton { animation: none; } }
        .sc-error { font-size: 13px; color: var(--color-text-muted); }

        .sc-draft {
          background: var(--blue100);
          border: 1px solid var(--blue300);
          border-radius: var(--radius-medium);
          padding: var(--space-medium);
        }
        .sc-draft-header {
          display: flex; align-items: center; gap: var(--space-xsmall);
          margin-bottom: var(--space-xsmall);
        }
        .ai-draft-label {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.08em; color: var(--blue700);
          background: var(--blue200); padding: 1px 6px;
          border-radius: 2px;
        }
        .sc-draft-title { font-size: 13px; font-weight: 600; color: var(--color-text); }
        .sc-fallback-badge {
          font-size: 11px; color: var(--indigo500);
          background: var(--indigo50); padding: 1px 6px;
          border-radius: 2px;
        }
        .sc-section { margin-bottom: var(--space-xsmall); }
        .sc-section-label {
          font-size: 11px; font-weight: 600; text-transform: uppercase;
          letter-spacing: 0.04em; color: var(--indigo500);
          margin-bottom: 2px;
        }
        .sc-list {
          list-style: disc; margin: 0; padding-left: var(--space-medium);
          font-size: 13px; color: var(--color-text);
        }
        .sc-blockers { color: var(--yellow700); }
        .sc-sources {
          font-size: 11px; color: var(--indigo500);
          margin-bottom: var(--space-xsmall);
        }
        .sc-draft-actions {
          display: flex; gap: var(--space-xxsmall); justify-content: flex-end;
          padding-top: var(--space-xsmall);
          border-top: 1px solid var(--blue300);
        }
      `}</style>
    </div>
  )
}
