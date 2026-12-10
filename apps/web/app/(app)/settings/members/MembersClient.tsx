/**
 * app/(app)/settings/members/MembersClient.tsx — Member management client component
 * State: list, invite form, action menu (change role, suspend, remove)
 * All actions go through route handlers — no GAS calls from the browser.
 */

'use client'

import { useState, useEffect, useTransition } from 'react'
import { StatusLabel, RoleLabel } from '@/components/ui/StatusLabel'
import type { MemberStatus, MemberRole } from '@/components/ui/StatusLabel'

interface Member {
  id: string
  email: string
  name: string
  role: MemberRole
  status: MemberStatus
}

interface Props {
  currentUserEmail: string
}

export default function MembersClient({ currentUserEmail }: Props) {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Invite form
  const [showInvite, setShowInvite] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [inviteRole, setInviteRole] = useState<MemberRole>('member')
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Confirm dialog
  const [confirmTarget, setConfirmTarget] = useState<{ member: Member; action: 'suspend' | 'remove' | 'activate' } | null>(null)

  // ── Load members ──────────────────────────────────────────────────────────

  const loadMembers = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/members')
      const json = await res.json()
      if (json.ok) {
        setMembers(json.data.filter((m: Member) => m.status !== 'removed'))
      } else {
        setError(json.error?.message ?? 'Failed to load members.')
      }
    } catch {
      setError('Connection error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadMembers() }, [])

  // ── Invite ────────────────────────────────────────────────────────────────

  const handleInvite = () => {
    setInviteError(null)
    if (!inviteEmail.trim()) { setInviteError('Email is required.'); return }
    if (!inviteEmail.includes('@')) { setInviteError('Invalid email address.'); return }

    startTransition(async () => {
      try {
        const res = await fetch('/api/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: inviteEmail.trim(), name: inviteName.trim(), role: inviteRole }),
        })
        const json = await res.json()
        if (json.ok) {
          setShowInvite(false)
          setInviteEmail('')
          setInviteName('')
          setInviteRole('member')
          showToast(`${inviteEmail} has been invited.`)
          loadMembers()
        } else {
          setInviteError(json.error?.message ?? 'Failed to invite member.')
        }
      } catch {
        setInviteError('Connection error. Please try again.')
      }
    })
  }

  // ── Change role ───────────────────────────────────────────────────────────

  const handleRoleChange = (member: Member, newRole: MemberRole) => {
    if (member.email === currentUserEmail) {
      showToast('You cannot change your own role.')
      return
    }
    startTransition(async () => {
      const res = await fetch(`/api/members/${member.email}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })
      const json = await res.json()
      if (json.ok) { showToast('Role updated.'); loadMembers() }
      else showToast(json.error?.message ?? 'Failed to update role.')
    })
  }

  // ── Suspend / remove ──────────────────────────────────────────────────────

  const handleConfirmAction = () => {
    if (!confirmTarget) return
    const { member, action } = confirmTarget
    setConfirmTarget(null)

    startTransition(async () => {
      const statusMap = { suspend: 'suspended', remove: 'removed', activate: 'active' } as const
      const res = await fetch(`/api/members/${member.email}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusMap[action] }),
      })
      const json = await res.json()
      if (json.ok) {
        const msg = action === 'suspend' ? 'Member suspended.' : action === 'remove' ? 'Member removed.' : 'Member reactivated.'
        showToast(msg)
        loadMembers()
      } else {
        showToast(json.error?.message ?? 'Action failed.')
      }
    })
  }

  // ── Toast ─────────────────────────────────────────────────────────────────

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Tombol undang */}
      <div className="members-toolbar">
        <button className="button button-primary" onClick={() => setShowInvite(true)}>
          Invite member
        </button>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="members-skeleton" aria-busy="true" aria-label="Loading members…">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-row" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div role="alert" className="banner-error">
          {error}{' '}
          <button className="button button-tertiary button-small" onClick={loadMembers}>
            Try again
          </button>
        </div>
      )}

      {/* Tabel anggota */}
      {!loading && !error && (
        <div className="members-table-wrap">
          {members.length === 0 ? (
            <div className="members-empty">
              No members yet.{' '}
              <button className="button button-tertiary" onClick={() => setShowInvite(true)}>
                Invite now
              </button>
            </div>
          ) : (
            <table className="table members-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name || '—'}</td>
                    <td className="cell-email">{m.email}</td>
                    <td>
                      {m.email === currentUserEmail ? (
                        <RoleLabel role={m.role} />
                      ) : (
                        <select
                          className="input input-role"
                          value={m.role}
                          onChange={(e) => handleRoleChange(m, e.target.value as MemberRole)}
                          aria-label={`Role for ${m.name}`}
                          disabled={isPending}
                        >
                          <option value="member">Member</option>
                          <option value="lead">Lead</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td><StatusLabel status={m.status} /></td>
                    <td className="cell-actions">
                      {m.email !== currentUserEmail && (
                        <div className="action-menu">
                          {m.status === 'active' || m.status === 'invited' ? (
                            <button
                              className="button button-tertiary button-small"
                              onClick={() => setConfirmTarget({ member: m, action: 'suspend' })}
                              disabled={isPending}
                            >
                              Suspend
                            </button>
                          ) : m.status === 'suspended' ? (
                            <button
                              className="button button-tertiary button-small"
                              onClick={() => setConfirmTarget({ member: m, action: 'activate' })}
                              disabled={isPending}
                            >
                              Activate
                            </button>
                          ) : null}
                          <button
                            className="button button-danger button-small"
                            onClick={() => setConfirmTarget({ member: m, action: 'remove' })}
                            disabled={isPending}
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Dialog undang */}
      {showInvite && (
        <div role="dialog" aria-modal="true" aria-labelledby="invite-title" className="dialog-overlay">
          <div className="dialog-box">
            <h2 id="invite-title" className="dialog-title">Invite member</h2>

            <div className="form-group">
              <label htmlFor="invite-email" className="form-label">Email <span aria-hidden="true">*</span></label>
              <input
                id="invite-email"
                type="email"
                className="input"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@example.com"
                autoFocus
                aria-describedby={inviteError ? 'invite-error' : undefined}
                aria-invalid={inviteError ? 'true' : 'false'}
              />
            </div>

            <div className="form-group">
              <label htmlFor="invite-name" className="form-label">Name (optional)</label>
              <input
                id="invite-name"
                type="text"
                className="input"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Display name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="invite-role" className="form-label">Role</label>
              <select
                id="invite-role"
                className="input"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as MemberRole)}
              >
                <option value="member">Member</option>
                <option value="lead">Lead</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {inviteError && (
              <div id="invite-error" role="alert" className="form-error">{inviteError}</div>
            )}

            <div className="dialog-actions">
              <button className="button button-secondary" onClick={() => { setShowInvite(false); setInviteError(null) }} disabled={isPending}>
                Cancel
              </button>
              <button className="button button-primary" onClick={handleInvite} disabled={isPending}>
                {isPending ? 'Inviting…' : 'Invite'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dialog konfirmasi aksi destruktif */}
      {confirmTarget && (
        <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="dialog-overlay">
          <div className="dialog-box">
            <h2 id="confirm-title" className="dialog-title">
              {confirmTarget.action === 'remove' ? 'Remove member?' :
               confirmTarget.action === 'suspend' ? 'Suspend member?' : 'Activate member?'}
            </h2>
            <p className="dialog-body">
              {confirmTarget.action === 'remove'
                ? `Remove ${confirmTarget.member.name || confirmTarget.member.email}? Access will be revoked immediately.`
                : confirmTarget.action === 'suspend'
                ? `Suspend ${confirmTarget.member.name || confirmTarget.member.email}? They will not be able to sign in until reactivated.`
                : `Reactivate access for ${confirmTarget.member.name || confirmTarget.member.email}?`}
            </p>
            <div className="dialog-actions">
              <button className="button button-secondary" onClick={() => setConfirmTarget(null)} autoFocus>
                Cancel
              </button>
              <button
                className={`button ${confirmTarget.action === 'remove' ? 'button-danger' : 'button-primary'}`}
                onClick={handleConfirmAction}
                disabled={isPending}
              >
                {confirmTarget.action === 'remove' ? 'Remove' : confirmTarget.action === 'suspend' ? 'Suspend' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div role="status" aria-live="polite" className="toast">
          {toast}
        </div>
      )}

      <style>{`
        .members-toolbar {
          display: flex;
          justify-content: flex-end;
          margin-bottom: var(--space-medium);
        }
        .members-table-wrap {
          background: #fff;
          border: 1px solid var(--color-divider);
          border-radius: var(--radius-medium);
          overflow: hidden;
        }
        .members-table {
          width: 100%;
          border-collapse: collapse;
        }
        .members-table th, .members-table td {
          padding: 14px var(--space-medium);
          text-align: left;
          font-size: 14px;
          border-bottom: 1px solid var(--color-divider);
        }
        .members-table thead th {
          font-weight: 600;
          font-size: 13px;
          color: var(--color-text-secondary);
          background: var(--color-surface);
        }
        .members-table tbody tr:last-child td { border-bottom: none; }
        .members-table tbody tr:hover { background: var(--indigo50); }
        .cell-email { color: var(--color-text-secondary); font-size: 13px; }
        .input-role {
          font-size: 13px;
          padding: 4px var(--space-xsmall);
          height: 32px;
          min-width: 100px;
        }
        .cell-actions { text-align: right; }
        .action-menu { display: flex; gap: var(--space-xsmall); justify-content: flex-end; }
        .members-empty {
          padding: var(--space-large) var(--space-medium);
          font-size: 14px;
          color: var(--color-text-secondary);
        }
        .members-skeleton { display: flex; flex-direction: column; gap: var(--space-xsmall); }
        .skeleton-row {
          height: 52px;
          background: var(--color-surface);
          border-radius: var(--radius-medium);
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @media (prefers-reduced-motion: reduce) {
          .skeleton-row { animation: none; }
        }

        /* ── Dialogs ── */
        .dialog-overlay {
          position: fixed; inset: 0;
          background: rgba(9,9,9,0.4);
          display: flex; align-items: center; justify-content: center;
          z-index: var(--z-modal);
          padding: var(--space-medium);
        }
        .dialog-box {
          background: #fff;
          border-radius: var(--radius-large);
          padding: var(--space-large);
          width: 100%; max-width: 440px;
          box-shadow: var(--shadow-overlay);
        }
        .dialog-title {
          font-size: 20px; font-weight: 600;
          margin: 0 0 var(--space-medium);
          color: var(--color-text);
        }
        .dialog-body {
          font-size: 14px; color: var(--color-text-secondary);
          margin: 0 0 var(--space-large);
        }
        .dialog-actions {
          display: flex; gap: var(--space-xsmall); justify-content: flex-end;
        }
        .form-group { margin-bottom: var(--space-medium); }
        .form-label {
          display: block; font-size: 14px; font-weight: 500;
          color: var(--color-text); margin-bottom: var(--space-xxsmall);
        }
        .form-error {
          font-size: 13px; color: var(--red700);
          margin-top: calc(-1 * var(--space-xsmall));
          margin-bottom: var(--space-medium);
        }
        .banner-error {
          padding: var(--space-xsmall) var(--space-medium);
          background: var(--red100); color: var(--red700);
          border: 1px solid var(--red700); border-radius: var(--radius-medium);
          font-size: 14px; margin-bottom: var(--space-medium);
          display: flex; align-items: center; gap: var(--space-xsmall);
        }

        /* ── Toast ── */
        .toast {
          position: fixed; bottom: var(--space-large); left: var(--space-large);
          background: var(--indigo700); color: #fff;
          padding: var(--space-xsmall) var(--space-medium);
          border-radius: var(--radius-medium);
          font-size: 14px; z-index: var(--z-toast);
          box-shadow: var(--shadow-overlay);
        }
        .sr-only {
          position: absolute; width: 1px; height: 1px;
          padding: 0; margin: -1px; overflow: hidden;
          clip: rect(0,0,0,0); white-space: nowrap; border: 0;
        }
        @media (max-width: 767px) {
          .members-table th:nth-child(2),
          .members-table td:nth-child(2) { display: none; }
          .toast { left: var(--space-xsmall); right: var(--space-xsmall); bottom: 70px; }
        }
      `}</style>
    </>
  )
}
