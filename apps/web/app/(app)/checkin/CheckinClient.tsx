/**
 * app/(app)/checkin/CheckinClient.tsx — Daily check-in form
 * Source: docs/design/13-design-system.md (screen: check-in)
 * Form: plan, blocker, done yesterday. Buttons: Save draft / Send check-in.
 */

'use client'

import { useState, useEffect, useTransition } from 'react'
import SmartCheckinDraft from '@/components/features/SmartCheckinDraft'

interface Checkin {
  id: string
  date: string
  plan: string
  blocker: string
  done: string
  shared: string
}

export default function CheckinClient() {
  const today = new Date().toISOString().slice(0, 10)

  const [existing, setExisting] = useState<Checkin | null>(null)
  const [plan, setPlan] = useState('')
  const [blocker, setBlocker] = useState('')
  const [done, setDone] = useState('')
  const [shared, setShared] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // ── Load check-in hari ini ────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/checkins')
        const json = await res.json()
        if (json.ok) {
          const todayCheckin = json.data.find((c: Checkin) => c.date === today)
          if (todayCheckin) {
            setExisting(todayCheckin)
            setPlan(todayCheckin.plan)
            setBlocker(todayCheckin.blocker)
            setDone(todayCheckin.done)
            setShared(todayCheckin.shared === 'true')
          }
        } else {
          setError(json.error?.message ?? 'Failed to load check-in.')
        }
      } catch { setError('Connection error. Please try again.') }
      finally { setLoading(false) }
    }
    load()
  }, [today])

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = (sendNow: boolean) => {
    setError(null)
    if (!plan.trim()) { setError("Today's plan is required."); return }

    startTransition(async () => {
      const payload = {
        date: today,
        plan: plan.trim(),
        blocker: blocker.trim(),
        done: done.trim(),
        shared: sendNow || shared,
      }

      let res
      if (existing) {
        res = await fetch(`/api/checkins/${existing.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/checkins', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      const json = await res.json()
      if (json.ok) {
        const msg = sendNow ? 'Check-in sent.' : 'Draft saved.'
        setToast(msg)
        setTimeout(() => setToast(null), 4000)
        if (!existing && json.data?.id) {
          setExisting({ id: json.data.id, date: today, plan, blocker, done, shared: String(sendNow) })
        }
      } else {
        setError(json.error?.message ?? 'Changes could not be saved. Please try again.')
      }
    })
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Loading check-in…">
        <div className="skeleton-field" />
        <div className="skeleton-field" />
        <div className="skeleton-field" />
      </div>
    )
  }

  return (
    <>
      {existing?.shared === 'true' && (
        <div className="checkin-sent-banner" role="status">
          ✓ Today&apos;s check-in has been sent. You can still edit it.
        </div>
      )}

      {error && (
        <div role="alert" className="banner-error">{error}</div>
      )}

      {/* Smart check-in AI */}
      <SmartCheckinDraft
        onApply={(draft) => {
          setPlan(draft.plan)
          setBlocker(draft.blocker)
          setDone(draft.done)
        }}
      />

      <form className="checkin-form" onSubmit={(e) => { e.preventDefault(); handleSubmit(true) }} noValidate>
        {/* Rencana */}
        <div className="form-group">
          <label htmlFor="plan" className="form-label">
            Today&apos;s plan <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="plan"
            className="textarea"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            placeholder="What will you accomplish today?"
            rows={3}
            aria-describedby="plan-help"
            aria-invalid={!plan.trim() && error ? 'true' : 'false'}
          />
          <div id="plan-help" className="form-help">
            Write in plain sentences. One or two lines is enough.
          </div>
        </div>

        {/* Hambatan */}
        <div className="form-group">
          <label htmlFor="blocker" className="form-label">Blockers</label>
          <textarea
            id="blocker"
            className="textarea"
            value={blocker}
            onChange={(e) => setBlocker(e.target.value)}
            placeholder="Is anything blocking your work?"
            rows={2}
            aria-describedby="blocker-help"
          />
          <div id="blocker-help" className="form-help">
            Leave blank if there are no blockers.
          </div>
        </div>

        {/* Selesai kemarin */}
        <div className="form-group">
          <label htmlFor="done" className="form-label">Done yesterday</label>
          <textarea
            id="done"
            className="textarea"
            value={done}
            onChange={(e) => setDone(e.target.value)}
            placeholder="What did you accomplish yesterday?"
            rows={2}
          />
        </div>

        {/* Share toggle */}
        <div className="form-group form-toggle">
          <label className="toggle-label">
            <input
              type="checkbox"
              className="toggle-input"
              checked={shared}
              onChange={(e) => setShared(e.target.checked)}
            />
            <span className="toggle-track" aria-hidden="true" />
            <span className="toggle-text">Share with team</span>
          </label>
          <div className="form-help">Leads and Admins can see this check-in in Team Pulse.</div>
        </div>

        {/* Tombol */}
        <div className="checkin-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => handleSubmit(false)}
            disabled={isPending}
          >
            Save draft
          </button>
          <button type="submit" className="button button-primary" disabled={isPending}>
            {isPending ? 'Sending…' : 'Send check-in'}
          </button>
        </div>
      </form>

      {/* Toast */}
      {toast && (
        <div role="status" aria-live="polite" className="toast">{toast}</div>
      )}

      <style>{`
        .checkin-sent-banner {
          padding: var(--space-xsmall) var(--space-medium);
          background: var(--green100); color: var(--green800);
          border: 1px solid var(--green700); border-radius: var(--radius-medium);
          font-size: 14px; margin-bottom: var(--space-medium);
        }
        .banner-error {
          padding: var(--space-xsmall) var(--space-medium);
          background: var(--red100); color: var(--red700);
          border: 1px solid var(--red700); border-radius: var(--radius-medium);
          font-size: 14px; margin-bottom: var(--space-medium);
        }
        .checkin-form {
          background: #fff; border: 1px solid var(--color-divider);
          border-radius: var(--radius-medium);
          padding: var(--space-large);
        }
        .form-group { margin-bottom: var(--space-medium); }
        .form-label { display: block; font-size: 14px; font-weight: 500; color: var(--color-text); margin-bottom: 6px; }
        .form-help { font-size: 12px; color: var(--color-text-muted); margin-top: 4px; }
        .textarea {
          width: 100%; padding: 10px var(--space-small);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-medium); font-size: 14px;
          font-family: inherit; resize: vertical;
          color: var(--color-text); background: #fff;
        }
        .textarea:focus {
          outline: 4px solid var(--color-focus); outline-offset: 2px;
          border-color: var(--blue600);
        }
        .form-toggle { display: flex; flex-direction: column; gap: 4px; }
        .toggle-label { display: flex; align-items: center; gap: var(--space-xsmall); cursor: pointer; }
        .toggle-input { position: absolute; opacity: 0; width: 0; height: 0; }
        .toggle-track {
          width: 36px; height: 20px; background: var(--indigo200);
          border-radius: 10px; flex-shrink: 0; position: relative;
          transition: background var(--motion-fast);
        }
        .toggle-track::after {
          content: ''; position: absolute; width: 16px; height: 16px;
          background: #fff; border-radius: 50%; top: 2px; left: 2px;
          transition: transform var(--motion-fast);
        }
        .toggle-input:checked + .toggle-track { background: var(--blue700); }
        .toggle-input:checked + .toggle-track::after { transform: translateX(16px); }
        .toggle-input:focus-visible + .toggle-track { outline: 4px solid var(--color-focus); outline-offset: 2px; }
        .toggle-text { font-size: 14px; color: var(--color-text); }
        .checkin-actions {
          display: flex; gap: var(--space-xsmall); justify-content: flex-end;
          padding-top: var(--space-medium);
          border-top: 1px solid var(--color-divider);
        }
        .skeleton-field {
          height: 80px; background: var(--color-surface); border-radius: var(--radius-medium);
          margin-bottom: var(--space-medium); animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @media (prefers-reduced-motion: reduce) { .skeleton-field { animation: none; } }
        .toast {
          position: fixed; bottom: var(--space-large); left: var(--space-large);
          background: var(--indigo700); color: #fff;
          padding: var(--space-xsmall) var(--space-medium);
          border-radius: var(--radius-medium); font-size: 14px;
          z-index: var(--z-toast); box-shadow: var(--shadow-overlay);
        }
        @media (max-width: 767px) {
          .toast { left: var(--space-xsmall); right: var(--space-xsmall); bottom: 70px; }
        }
      `}</style>
    </>
  )
}
