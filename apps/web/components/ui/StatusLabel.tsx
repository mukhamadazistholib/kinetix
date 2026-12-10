/**
 * components/ui/StatusLabel.tsx — Member status label
 * Source: docs/design/13-design-system.md (labels: 11px bold caps, radius 2px)
 */

export type MemberStatus = 'invited' | 'active' | 'suspended' | 'removed'
export type MemberRole = 'member' | 'lead' | 'admin'

const STATUS_CONFIG: Record<MemberStatus, { label: string; color: string; bg: string }> = {
  active:    { label: 'ACTIVE',    color: 'var(--green800)', bg: 'var(--green100)' },
  invited:   { label: 'INVITED',   color: 'var(--blue800)',  bg: 'var(--blue100)'  },
  suspended: { label: 'SUSPENDED', color: 'var(--red700)',   bg: 'var(--red100)'   },
  removed:   { label: 'REMOVED',   color: 'var(--indigo600)', bg: 'var(--indigo50)' },
}

const ROLE_LABEL: Record<MemberRole, string> = {
  member: 'Member',
  lead:   'Lead',
  admin:  'Admin',
}

export function StatusLabel({ status }: { status: MemberStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.active
  return (
    <span
      className="status-label"
      style={{ color: cfg.color, background: cfg.bg }}
    >
      {cfg.label}
      <style>{`
        .status-label {
          display: inline-block;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 2px 6px;
          border-radius: 2px;
          line-height: 16px;
        }
      `}</style>
    </span>
  )
}

export function RoleLabel({ role }: { role: MemberRole }) {
  return <span className="role-label">{ROLE_LABEL[role] ?? role}
    <style>{`
      .role-label {
        font-size: 13px;
        font-weight: 500;
        color: var(--color-text-secondary);
      }
    `}</style>
  </span>
}
