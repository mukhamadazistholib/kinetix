/**
 * app/(app)/onboarding/MemberWelcome.tsx — New member welcome (3 steps)
 * Source: docs/design/01-ringkasan.md section 8.3
 * All steps can be skipped.
 */

'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

const STEPS = [
  {
    id: 'profile',
    title: 'Check your profile',
    desc: 'Make sure your display name and timezone are correct.',
    icon: '👤',
  },
  {
    id: 'tour',
    title: 'Quick tour',
    desc: 'Personal board, check-in, and timer — the three things you will use every day.',
    icon: '🗺️',
  },
  {
    id: 'ai',
    title: 'Connect AI (optional)',
    desc: 'Add a Gemini or Groq API key to enable Daily Brief and Smart check-in.',
    icon: '✨',
  },
] as const

type StepId = typeof STEPS[number]['id']

const TOUR_ITEMS = [
  { icon: '☑', label: 'Personal board', desc: 'View and manage all your tasks in one place.' },
  { icon: '✎', label: 'Daily check-in', desc: 'Share your plan and blockers in under a minute.' },
  { icon: '◷', label: 'Timer', desc: 'Track the time you spend on each task.' },
]

interface Props { userName: string }

export default function MemberWelcome({ userName }: Props) {
  const [current, setCurrent] = useState(0)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const step = STEPS[current]
  const firstName = userName.split(' ')[0] || 'there'

  const handleNext = () => {
    if (current < STEPS.length - 1) {
      setCurrent(current + 1)
    } else {
      finish()
    }
  }

  const handleSkip = () => {
    if (current < STEPS.length - 1) {
      setCurrent(current + 1)
    } else {
      finish()
    }
  }

  const finish = () => {
    startTransition(async () => {
      await fetch('/api/onboarding/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed_steps: STEPS.map((s) => s.id) }),
      })
      router.push('/dashboard')
    })
  }

  return (
    <div className="welcome-wrap">
      <div className="welcome-card">
        {/* Header */}
        <div className="welcome-header">
          <p className="welcome-greeting">Welcome,</p>
          <h1 className="welcome-name">{firstName} 👋</h1>
          <p className="welcome-subtitle">You have been added to this workspace. Let&apos;s get you started.</p>
        </div>

        {/* Step dots */}
        <div className="step-dots" role="tablist" aria-label="Onboarding steps">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === current}
              aria-label={`Step ${i + 1}: ${s.title}`}
              className={`step-dot ${i === current ? 'active' : ''} ${i < current ? 'done' : ''}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>

        {/* Konten step */}
        <div className="welcome-step" role="tabpanel" aria-label={step.title}>
          <div className="welcome-step-icon" aria-hidden="true">{step.icon}</div>
          <h2 className="welcome-step-title">{step.title}</h2>
          <p className="welcome-step-desc">{step.desc}</p>

          {step.id === 'tour' && (
            <ul className="tour-list">
              {TOUR_ITEMS.map((item) => (
                <li key={item.label} className="tour-item">
                  <span className="tour-icon" aria-hidden="true">{item.icon}</span>
                  <div>
                    <div className="tour-label">{item.label}</div>
                    <div className="tour-desc">{item.desc}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {step.id === 'ai' && (
            <a href="/settings/ai" className="button button-secondary" style={{ display: 'inline-block' }}>
              Connect AI Assistant
            </a>
          )}
        </div>

        {/* Tombol aksi */}
        <div className="welcome-actions">
          <button className="button button-tertiary" onClick={handleSkip} disabled={isPending}>
            {current === STEPS.length - 1 ? 'Skip' : 'Continue later'}
          </button>
          <button className="button button-primary" onClick={handleNext} disabled={isPending}>
            {isPending ? 'Loading…' : current === STEPS.length - 1 ? 'Start working' : 'Next'}
          </button>
        </div>
      </div>

      <style>{`
        .welcome-wrap {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          padding: var(--space-large) var(--space-medium);
          background: var(--color-surface);
        }
        .welcome-card {
          width: 100%; max-width: 480px;
          background: #fff;
          border: 1px solid var(--color-divider);
          border-radius: var(--radius-large);
          padding: var(--space-xxlarge) var(--space-large);
        }
        .welcome-header { margin-bottom: var(--space-large); text-align: center; }
        .welcome-greeting { font-size: 14px; color: var(--color-text-muted); margin: 0; }
        .welcome-name { font-size: 28px; font-weight: 700; color: var(--color-text); margin: 0 0 8px; }
        .welcome-subtitle { font-size: 14px; color: var(--color-text-secondary); margin: 0; }

        /* Step dots */
        .step-dots {
          display: flex; justify-content: center; gap: var(--space-xsmall);
          margin-bottom: var(--space-large);
        }
        .step-dot {
          width: 10px; height: 10px; border-radius: 50%;
          border: none; padding: 0; cursor: pointer;
          background: var(--indigo200);
          transition: background var(--motion-fast);
          min-width: 10px; /* pastikan min 44px tap target via padding */
          margin: 0 4px;
        }
        .step-dot.active { background: var(--blue700); }
        .step-dot.done { background: var(--green700); }

        /* Step content */
        .welcome-step {
          text-align: center;
          padding: var(--space-large) 0;
          border-top: 1px solid var(--color-divider);
          border-bottom: 1px solid var(--color-divider);
          margin-bottom: var(--space-large);
          min-height: 180px;
        }
        .welcome-step-icon { font-size: 40px; margin-bottom: var(--space-xsmall); }
        .welcome-step-title { font-size: 20px; font-weight: 600; color: var(--color-text); margin: 0 0 8px; }
        .welcome-step-desc { font-size: 14px; color: var(--color-text-secondary); margin: 0 0 var(--space-medium); }

        /* Tour list */
        .tour-list { list-style: none; margin: 0; padding: 0; text-align: left; }
        .tour-item {
          display: flex; align-items: flex-start; gap: var(--space-xsmall);
          padding: 10px 0; border-bottom: 1px solid var(--color-divider);
        }
        .tour-item:last-child { border-bottom: none; }
        .tour-icon { font-size: 20px; flex-shrink: 0; margin-top: 2px; }
        .tour-label { font-size: 14px; font-weight: 600; color: var(--color-text); }
        .tour-desc { font-size: 13px; color: var(--color-text-secondary); }

        /* Actions */
        .welcome-actions {
          display: flex; gap: var(--space-xsmall); justify-content: flex-end;
        }
      `}</style>
    </div>
  )
}
