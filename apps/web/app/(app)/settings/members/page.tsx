/**
 * app/(app)/settings/members/page.tsx — Member management page (Admin)
 * Source: docs/design/07-peran-hak-akses.md, docs/design/13-design-system.md
 *
 * - Admin: view all, invite, change role, suspend, remove, view access requests
 * - Lead/Member: redirect to /settings (no access to this page)
 */

import type { Metadata } from 'next'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import MembersClient from './MembersClient'

export const metadata: Metadata = { title: 'Members' }

export default async function MembersPage() {
  const session = await auth()

  if (!session?.user?.email) redirect('/login')

  // Admin only
  if (session.user.role !== 'admin') redirect('/settings')

  return (
    <div className="page-members">
      <header className="page-header">
        <h1 className="page-title">Members</h1>
        <p className="page-desc">Manage who has access to this workspace.</p>
      </header>
      <MembersClient currentUserEmail={session.user.email} />
      <style>{`
        .page-members { max-width: 900px; }
        .page-header { margin-bottom: var(--space-large); }
        .page-title {
          font-size: 28px; font-weight: 600;
          color: var(--color-text); margin: 0 0 var(--space-xxsmall);
        }
        .page-desc { margin: 0; font-size: 14px; color: var(--color-text-secondary); }
      `}</style>
    </div>
  )
}
