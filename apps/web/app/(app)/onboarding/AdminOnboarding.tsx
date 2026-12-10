/**
 * app/(app)/onboarding/AdminOnboarding.tsx — Admin setup guide (5 steps)
 * Source: docs/design/01-ringkasan.md section 8.2
 * Step 1 (workspace name) is required; the rest can be skipped.
 */

'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

const STEPS = [
  { id: 'workspace', title: 'Workspace name',   desc: 'Give your team or organisation a name.',       required: true  },
  { id: 'invite',    title: 'Invite members',   desc: 'Add member emails and roles.',                 required: false },
  { id: 'ai',        title: 'Set up AI',        desc: 'Choose a policy and connect an AI provider.', required: false },
  { id: 'task',      title: 'First task',       desc: 'Create one task as an example.',              required: false },
  { id: 'checkin',   title: 'First check-in',   desc: 'Send your first daily report.',               required: false },
] as const

type StepId = typeof STEPS[number]['id']

interface Props { userName: string }

export default function AdminOnboarding({ userName }: Props) {
  const [current, setCurrent] = useState(0)
  const [completed, setCompleted] = useState<Set<StepId>>(new Set())
  const [workspaceName, setWorkspaceName] = useState('')
  const [nameError, setNameError] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const step = STEPS[current]
  const firstName = userName.split(' ')[0] || 'there'

  const markComplete = (id: StepId) => {
    setCompleted((prev) => new Set([...prev, id]))
  }

  const handleNext = () => {
    // Validasi langkah 1
    if (step.id === 'workspace' && !workspaceName.trim()) {
      setNameError('Workspace name is required.')
      return
    }
    setNameError('')

    startTransition(async () => {
      // Simpan workspace name jika langkah 1
      if (step.id === 'workspace' && workspaceName.trim()) {
        await fetch('/api/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'workspace_name', value: workspaceName.trim() }),
        })
      }

      markComplete(step.id)
      const allIds = STEPS.map((s) => s.id)
      const newCompleted = [...completed, step.id]

      await fetch('/api/onboarding/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step: step.id, completed_steps: newCompleted }),
      })

      if (current < STEPS.length - 1) {
        setCurrent(current + 1)
      } else {
        router.push('/dashboard')
      }
    })
  }

  const handleSkip = () => {
    if (current < STEPS.length - 1) {
      setCurrent(current + 1)
    } else {
      startTransition(async () => {
        await fetch('/api/onboarding/step', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completed_steps: [...completed] }),
        })
        router.push('/dashboard')
      })
    }
  }

  return (
    <div className="onboarding-wrap">
      <div className="onboarding-card">
        {/* Header */}
        <div className="onboarding-header">
          <p className="onboarding-welcome">Welcome, {firstName} 👋</p>
          <h1 className="onboarding-title">Set up your workspace</h1>
          <p className="onboarding-subtitle">Follow these steps to get started. Done in under 10 minutes.</p>
        </div>

        {/* Progress */}
        <div className="onboarding-progress" role="progressbar"
          aria-valuenow={current + 1} aria-valuemin={1} aria-valuemax={STEPS.length}
          aria-label={`Step ${current + 1} of ${STEPS.length}`}>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${((current) / (STEPS.length - 1)) * 100}%` }} />
          </div>
          <span className="progress-label">Step {current + 1} of {STEPS.length}</span>
        </div>

        {/* Step list (checklist ringkasan) */}
        <ol className="step-list" aria-label="Onboarding steps">
          {STEPS.map((s, i) => (
            <li key={s.id} className={`step-item ${i === current ? 'current' : ''} ${completed.has(s.id) ? 'done' : ''}`}>
              <span className="step-indicator" aria-hidden="true">
                {completed.has(s.id) ? '✓' : i + 1}
              </span>
              <span className="step-label">{s.title}</span>
              {!s.required && <span className="step-optional">(optional)</span>}
            </li>
          ))}
        </ol>

        {/* Konten langkah aktif */}
        <div className="step-content">
          <h2 className="step-title">{step.title}</h2>
          <p className="step-desc">{step.desc}</p>

          {step.id === 'workspace' && (
            <div className="form-group">
              <label htmlFor="workspace-name" className="form-label">
                Workspace name <span aria-hidden="true">*</span>
              </label>
              <input
                id="workspace-name"
                type="text"
                className="input"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                placeholder="e.g. Alpha Product Team"
                maxLength={60}
                aria-describedby={nameError ? 'name-error' : undefined}
                aria-invalid={nameError ? 'true' : 'false'}
                autoFocus
              />
              {nameError && <div id="name-error" role="alert" className="form-error">{nameError}</div>}
            </div>
          )}

          {step.id === 'invite' && (
            <p className="step-hint">
              Add members now, or skip and do it later in{' '}
              <a href="/settings/members">Settings → Members</a>.
            </p>
          )}

          {step.id === 'ai' && (
            <p className="step-hint">
              Connect Gemini or Groq to enable the AI Assistant.
              You can configure it later in <a href="/settings/ai">Settings → AI</a>.
            </p>
          )}

          {step.id === 'task' && (
            <p className="step-hint">
              Create your first task to see how the personal board works.
              Or <a href="/tasks">go to the Tasks page</a> directly.
            </p>
          )}

          {step.id === 'checkin' && (
            <p className="step-hint">
              Send your first check-in — today&apos;s plan and any blockers.
              Or <a href="/checkin">go to the Check-in page</a> directly.
            </p>
          )}
        </div>

        {/* Tombol aksi */}
        <div className="step-actions">
          {!step.required && current > 0 && (
            <button className="button button-tertiary" onClick={handleSkip} disabled={isPending}>
              Skip
            </button>
          )}
          <button className="button button-primary" onClick={handleNext} disabled={isPending}>
            {isPending ? 'Saving…' : current === STEPS.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>

      <style>{`
        .onboarding-wrap {
          min-height: 100vh;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: var(--space-large) var(--space-medium);
          background: var(--color-surface);
        }
        .onboarding-card {
          width: 100%;
          max-width: 560px;
          background: #fff;
          border: 1px solid var(--color-divider);
          border-radius: var(--radius-large);
          padding: var(--space-xxlarge) var(--space-large);
        }
        .onboarding-header { margin-bottom: var(--space-large); }
        .onboarding-welcome {
          font-size: 14px; color: var(--color-text-secondary); margin: 0 0 4px;
        }
        .onboarding-title {
          font-size: 24px; font-weight: 600; color: var(--color-text); margin: 0 0 8px;
        }
        .onboarding-subtitle {
          font-size: 14px; color: var(--color-text-secondary); margin: 0;
        }

        /* Progress */
        .onboarding-progress { margin-bottom: var(--space-large); }
        .progress-track {
          height: 4px; background: var(--indigo100); border-radius: 2px;
          overflow: hidden; margin-bottom: 6px;
        }
        .progress-fill {
          height: 100%; background: var(--blue700);
          border-radius: 2px;
          transition: width var(--motion-base);
        }
        .progress-label { font-size: 12px; color: var(--color-text-muted); }

        /* Step list */
        .step-list {
          list-style: none; margin: 0 0 var(--space-large); padding: 0;
          display: flex; flex-direction: column; gap: var(--space-xxsmall);
        }
        .step-item {
          display: flex; align-items: center; gap: var(--space-xsmall);
          font-size: 14px; color: var(--color-text-muted); padding: 6px 0;
        }
        .step-item.current { color: var(--color-text); font-weight: 500; }
        .step-item.done { color: var(--color-text-muted); text-decoration: line-through; }
        .step-indicator {
          width: 24px; height: 24px; border-radius: 50%;
          background: var(--indigo50); border: 1px solid var(--indigo200);
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 600; flex-shrink: 0;
          color: var(--color-text-muted);
        }
        .step-item.current .step-indicator {
          background: var(--blue700); border-color: var(--blue700); color: #fff;
        }
        .step-item.done .step-indicator {
          background: var(--green100); border-color: var(--green700); color: var(--green700);
        }
        .step-optional { font-size: 12px; color: var(--color-text-muted); margin-left: 2px; }

        /* Step content */
        .step-content {
          border: 1px solid var(--color-divider); border-radius: var(--radius-medium);
          padding: var(--space-medium) var(--space-large);
          margin-bottom: var(--space-large);
          background: var(--indigo50);
        }
        .step-title { font-size: 16px; font-weight: 600; color: var(--color-text); margin: 0 0 4px; }
        .step-desc { font-size: 14px; color: var(--color-text-secondary); margin: 0 0 var(--space-medium); }
        .step-hint { font-size: 14px; color: var(--color-text-secondary); margin: 0; }
        .step-hint a { color: var(--color-action); }

        .form-group { margin-top: var(--space-xsmall); }
        .form-label {
          display: block; font-size: 14px; font-weight: 500;
          color: var(--color-text); margin-bottom: 6px;
        }
        .form-error { font-size: 13px; color: var(--red700); margin-top: 4px; }

        /* Actions */
        .step-actions {
          display: flex; gap: var(--space-xsmall); justify-content: flex-end;
        }
      `}</style>
    </div>
  )
}
