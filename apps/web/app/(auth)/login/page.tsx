/**
 * app/(auth)/login/page.tsx — Google login page
 * Source: docs/design/13-design-system.md (screen: login)
 * Design: one action, one description, one help line
 */

import type { Metadata } from 'next'
import { signIn } from '@/auth'

export const metadata: Metadata = {
  title: 'Sign in',
}

type Props = {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>
}

const ERROR_MESSAGES: Record<string, string> = {
  not_registered: 'Your account is not registered in this workspace. Contact your admin to request access.',
  suspended: 'Your account has been suspended. Contact your workspace admin.',
  default: 'An error occurred while signing in. Please try again.',
}

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams
  const errorMessage = params.error ? (ERROR_MESSAGES[params.error] ?? ERROR_MESSAGES.default) : null

  return (
    <main className="login-page">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div id="main-content" className="login-card app-card">
        {/* Logo */}
        <div className="login-logo" aria-label="Kinetix">
          <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
            {/* Stem */}
            <line x1="20" y1="12" x2="20" y2="52" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
            {/* Upper arm */}
            <line x1="20" y1="30" x2="44" y2="12" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
            {/* Lower arm — yellow motion trail */}
            <line x1="20" y1="30" x2="44" y2="52" stroke="#ffd02f" strokeWidth="7" strokeLinecap="round" />
          </svg>
          <span className="login-wordmark">Kinetix</span>
        </div>

        <p className="login-tagline">Work in Motion</p>
        <p className="login-description">Tasks, check-ins, and time tracking for small teams.</p>

        {/* Pesan error */}
        {errorMessage && (
          <div role="alert" className="banner banner-error">
            {errorMessage}
          </div>
        )}

        {/* Tombol login */}
        <form
          action={async () => {
            'use server'
            await signIn('google', { redirectTo: params.callbackUrl ?? '/dashboard' })
          }}
        >
          <button type="submit" className="button button-primary login-button">
            Continue with Google
          </button>
        </form>

        <p className="login-help">
          Use the Google account registered by your workspace admin.
          <br />
          Not registered yet?{' '}
          <a href="/access-request">Request access from your admin</a>.
        </p>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-medium);
          background: var(--color-surface);
        }
        .login-card {
          width: 100%;
          max-width: 400px;
          padding: var(--space-xxlarge) var(--space-large);
          background: #fff;
          border: 1px solid var(--color-divider);
          border-radius: var(--radius-large);
          text-align: center;
        }
        .login-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-xsmall);
          margin-bottom: var(--space-small);
        }
        .login-wordmark {
          font-size: 24px;
          font-weight: 700;
          color: var(--color-text);
          letter-spacing: -0.02em;
        }
        .login-tagline {
          margin: 0 0 var(--space-xxsmall);
          font-size: 12px;
          color: var(--color-text-muted);
          text-transform: none;
        }
        .login-description {
          margin: 0 0 var(--space-large);
          font-size: 14px;
          color: var(--color-text-secondary);
        }
        .login-button {
          width: 100%;
          margin-bottom: var(--space-medium);
        }
        .login-help {
          margin: 0;
          font-size: 12px;
          color: var(--color-text-muted);
          line-height: 1.6;
        }
        .login-help a {
          color: var(--color-action);
        }
        .banner-error {
          margin-bottom: var(--space-medium);
          padding: var(--space-xsmall) var(--space-small);
          background: var(--red100);
          color: var(--red700);
          border: 1px solid var(--red700);
          border-radius: var(--radius-medium);
          font-size: 14px;
          text-align: left;
        }
      `}</style>
    </main>
  )
}
