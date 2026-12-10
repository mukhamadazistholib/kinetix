/**
 * app/(app)/layout.tsx — App shell: sidebar + top bar
 * Source: docs/design/13-design-system.md (layout and templates)
 * Sidebar 240px desktop, bottom bar mobile (<768px)
 */

import type { Metadata } from 'next'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import AppSidebar from '@/components/ui/AppSidebar'

export const metadata: Metadata = {
  title: { default: 'Dashboard', template: '%s | Kinetix' },
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user?.email) {
    redirect('/login')
  }

  const userStatus = session.user.status
  if (userStatus === 'suspended' || userStatus === 'removed') {
    redirect('/login?error=suspended')
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AppSidebar
        userRole={session.user.role}
        userName={session.user.name ?? ''}
      />
      <main id="main-content" className="app-main">
        {children}
      </main>

      <style>{`
        .app-shell {
          display: flex;
          min-height: 100vh;
        }
        .app-main {
          flex: 1;
          min-width: 0;
          padding: var(--space-large) var(--space-large);
          background: var(--color-surface);
        }
        @media (max-width: 767px) {
          .app-shell {
            flex-direction: column;
          }
          .app-main {
            padding: var(--space-medium) var(--space-small);
            padding-bottom: calc(var(--space-xxlarge) + var(--space-medium));
          }
        }
      `}</style>
    </div>
  )
}
