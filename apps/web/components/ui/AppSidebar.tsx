/**
 * components/ui/AppSidebar.tsx — Navigation sidebar
 * Source: docs/design/13-design-system.md
 * Desktop: 240px fixed sidebar. Mobile (<768px): bottom navigation bar.
 */

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { UserRole } from '@/auth'

interface NavItem {
  href: string
  label: string
  labelId: string   // Display label
  icon: string      // Temporary emoji — replace with Mirotone icons when available
  roles: UserRole[]
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard',  labelId: 'Dashboard',  icon: '⊞', roles: ['member', 'lead', 'admin'] },
  { href: '/tasks',     label: 'Tasks',      labelId: 'Tasks',      icon: '☑', roles: ['member', 'lead', 'admin'] },
  { href: '/checkin',   label: 'Check-in',   labelId: 'Check-in',   icon: '✎', roles: ['member', 'lead', 'admin'] },
  { href: '/time',      label: 'Time',       labelId: 'Time',       icon: '◷', roles: ['member', 'lead', 'admin'] },
  { href: '/team',      label: 'Team Pulse', labelId: 'Team Pulse', icon: '◈', roles: ['lead', 'admin'] },
  { href: '/settings',  label: 'Settings',   labelId: 'Settings',   icon: '⚙', roles: ['member', 'lead', 'admin'] },
]

interface Props {
  userRole: UserRole
  userName: string
}

export default function AppSidebar({ userRole, userName }: Props) {
  const pathname = usePathname()
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(userRole))
  const initials = userName
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="sidebar" aria-label="Main navigation">
        <div className="sidebar-logo">
          <svg width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <line x1="20" y1="12" x2="20" y2="52" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
            <line x1="20" y1="30" x2="44" y2="12" stroke="#314cd9" strokeWidth="7" strokeLinecap="round" />
            <line x1="20" y1="30" x2="44" y2="52" stroke="#ffd02f" strokeWidth="7" strokeLinecap="round" />
          </svg>
          <span className="sidebar-wordmark">Kinetix</span>
        </div>

        <ul className="sidebar-nav" role="list">
          {visibleItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="sidebar-nav-icon" aria-hidden="true">{item.icon}</span>
                  <span>{item.labelId}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="sidebar-footer">
          <Link href="/settings" className="sidebar-user">
            <span className="user-avatar" aria-hidden="true">{initials}</span>
            <span className="user-name">{userName}</span>
          </Link>
        </div>
      </nav>

      {/* Mobile bottom bar */}
      <nav className="bottom-bar" aria-label="Bottom navigation">
        {visibleItems.slice(0, 5).map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`bottom-bar-item ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.labelId}
            >
              <span className="bottom-bar-icon" aria-hidden="true">{item.icon}</span>
              <span className="bottom-bar-label">{item.labelId}</span>
            </Link>
          )
        })}
      </nav>

      <style>{`
        /* ── Desktop sidebar ─────────────────────────────── */
        .sidebar {
          width: 240px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
          background: #fff;
          border-right: 1px solid var(--color-divider);
          padding: var(--space-medium) 0;
        }
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: var(--space-xsmall);
          padding: 0 var(--space-medium) var(--space-medium);
          border-bottom: 1px solid var(--color-divider);
          margin-bottom: var(--space-xsmall);
        }
        .sidebar-wordmark {
          font-size: 18px;
          font-weight: 700;
          color: var(--color-text);
          letter-spacing: -0.02em;
        }
        .sidebar-nav {
          flex: 1;
          list-style: none;
          margin: 0;
          padding: 0 var(--space-xsmall);
        }
        .sidebar-nav-item {
          display: flex;
          align-items: center;
          gap: var(--space-xsmall);
          padding: 10px var(--space-small);
          border-radius: var(--radius-medium);
          font-size: 14px;
          font-weight: 500;
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: background var(--motion-fast), color var(--motion-fast);
          min-height: 44px;
        }
        .sidebar-nav-item:hover {
          background: var(--indigo50);
          color: var(--color-text);
        }
        .sidebar-nav-item.active {
          background: var(--blue100);
          color: var(--color-action);
          font-weight: 600;
        }
        .sidebar-nav-icon {
          font-size: 18px;
          width: 24px;
          text-align: center;
        }
        .sidebar-footer {
          padding: var(--space-medium);
          border-top: 1px solid var(--color-divider);
        }
        .sidebar-user {
          display: flex;
          align-items: center;
          gap: var(--space-xsmall);
          text-decoration: none;
          color: var(--color-text);
          min-height: 44px;
        }
        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--blue700);
          color: #fff;
          font-size: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .user-name {
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── Mobile bottom bar ───────────────────────────── */
        .bottom-bar {
          display: none;
        }
        @media (max-width: 767px) {
          .sidebar { display: none; }
          .bottom-bar {
            display: flex;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 56px;
            background: #fff;
            border-top: 1px solid var(--color-divider);
            z-index: var(--z-sticky);
          }
          .bottom-bar-item {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            text-decoration: none;
            color: var(--color-text-muted);
            font-size: 10px;
            min-height: 44px;
          }
          .bottom-bar-item.active {
            color: var(--color-action);
          }
          .bottom-bar-icon {
            font-size: 20px;
          }
          .bottom-bar-label {
            font-size: 10px;
          }
        }
      `}</style>
    </>
  )
}
