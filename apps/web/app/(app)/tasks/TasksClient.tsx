/**
 * app/(app)/tasks/TasksClient.tsx — Task kanban board
 * Columns: To do / Doing / In review / Done
 * Source: docs/design/13-design-system.md (app-card, label, accent bar)
 */

'use client'

import { useState, useEffect, useTransition } from 'react'

type TaskStatus = 'todo' | 'doing' | 'review' | 'done'
type TaskPriority = 'high' | 'med' | 'low'

interface Task {
  id: string
  owner_email: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  due_date?: string
  tags?: string
}

const COLUMNS: { id: TaskStatus; label: string; accent: string }[] = [
  { id: 'todo',   label: 'To do',     accent: 'var(--blue700)'   },
  { id: 'doing',  label: 'Doing',     accent: 'var(--yellow700)' },
  { id: 'review', label: 'In review', accent: 'var(--indigo500)' },
  { id: 'done',   label: 'Done',      accent: 'var(--green700)'  },
]

const PRIORITY_LABEL: Record<TaskPriority, { label: string; color: string }> = {
  high: { label: 'High',   color: 'var(--red700)'    },
  med:  { label: 'Medium', color: 'var(--yellow700)' },
  low:  { label: 'Low',    color: 'var(--indigo400)' },
}

export default function TasksClient() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Quick add
  const [quickAdd, setQuickAdd] = useState('')
  const [addError, setAddError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // ── Load ──────────────────────────────────────────────────────────────────

  const load = async () => {
    setLoading(true); setError(null)
    try {
      const res = await fetch('/api/tasks')
      const json = await res.json()
      if (json.ok) setTasks(json.data)
      else setError(json.error?.message ?? 'Failed to load tasks.')
    } catch { setError('Connection error. Please try again.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  // ── Quick add ─────────────────────────────────────────────────────────────

  const handleAdd = () => {
    if (!quickAdd.trim()) { setAddError('Task title is required.'); return }
    setAddError(null)

    startTransition(async () => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: quickAdd.trim() }),
      })
      const json = await res.json()
      if (json.ok) {
        setQuickAdd('')
        showToast('Task added.')
        load()
      } else {
        setAddError(json.error?.message ?? 'Failed to add task.')
      }
    })
  }

  // ── Status change ─────────────────────────────────────────────────────────

  const handleStatusChange = (task: Task, newStatus: TaskStatus) => {
    // Optimistic update
    setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: newStatus } : t))

    startTransition(async () => {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const json = await res.json()
      if (!json.ok) {
        // Roll back
        setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: task.status } : t))
        showToast(json.error?.message ?? 'Failed to update status.')
      }
    })
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  const handleDelete = (task: Task) => {
    // Optimistic remove
    setTasks((prev) => prev.filter((t) => t.id !== task.id))

    startTransition(async () => {
      const res = await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!json.ok) {
        load() // Reload on failure
        showToast(json.error?.message ?? 'Failed to delete task.')
      } else {
        showToast('Task deleted.')
      }
    })
  }

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Quick add */}
      <div className="quickadd-row">
        <div className="quickadd-field">
          <input
            type="text"
            className="input"
            value={quickAdd}
            onChange={(e) => setQuickAdd(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
            placeholder="Add new task…"
            aria-label="New task title"
            aria-describedby={addError ? 'add-error' : undefined}
            aria-invalid={addError ? 'true' : 'false'}
          />
          {addError && <div id="add-error" role="alert" className="quickadd-error">{addError}</div>}
        </div>
        <button className="button button-primary" onClick={handleAdd} disabled={isPending}>
          Add task
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="board-skeleton" aria-busy="true" aria-label="Loading tasks…">
          {COLUMNS.map((col) => (
            <div key={col.id} className="board-col-skeleton">
              <div className="skeleton-heading" />
              {[1, 2].map((i) => <div key={i} className="skeleton-card" />)}
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div role="alert" className="banner-error">
          {error} <button className="button button-tertiary button-small" onClick={load}>Try again</button>
        </div>
      )}

      {/* Board */}
      {!loading && !error && (
        <div className="board">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id)
            return (
              <section key={col.id} className="board-col" aria-labelledby={`col-${col.id}`}>
                <h2 id={`col-${col.id}`} className="board-col-header">
                  <span className="col-dot" style={{ background: col.accent }} aria-hidden="true" />
                  {col.label}
                  <span className="col-count" aria-label={`${colTasks.length} tasks`}>{colTasks.length}</span>
                </h2>

                {colTasks.length === 0 ? (
                  <div className="col-empty">Empty</div>
                ) : (
                  <ul className="task-list" role="list">
                    {colTasks.map((task) => (
                      <li key={task.id} className="task-card app-card"
                        style={{ '--accent-color': col.accent } as React.CSSProperties}>
                        <div className="task-card-body">
                          <p className="task-title">{task.title}</p>
                          <div className="task-meta">
                            {task.priority && (
                              <span className="task-priority"
                                style={{ color: PRIORITY_LABEL[task.priority]?.color }}>
                                {PRIORITY_LABEL[task.priority]?.label}
                              </span>
                            )}
                            {task.due_date && (
                              <span className="task-due">
                                {new Date(task.due_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="task-actions">
                          <select
                            className="input task-status-select"
                            value={task.status}
                            onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                            aria-label={`Status: ${task.title}`}
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.id} value={c.id}>{c.label}</option>
                            ))}
                          </select>
                          <button
                            className="button button-danger button-small task-delete"
                            onClick={() => handleDelete(task)}
                            aria-label={`Delete: ${task.title}`}
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div role="status" aria-live="polite" className="toast">{toast}</div>
      )}

      <style>{`
        .quickadd-row {
          display: flex; gap: var(--space-xsmall); align-items: flex-start;
          margin-bottom: var(--space-large);
        }
        .quickadd-field { flex: 1; }
        .quickadd-error { font-size: 13px; color: var(--red700); margin-top: 4px; }

        /* Board */
        .board {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-medium);
          align-items: start;
        }
        @media (max-width: 1023px) { .board { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 639px) { .board { grid-template-columns: 1fr; } }

        .board-col { display: flex; flex-direction: column; gap: var(--space-xsmall); }
        .board-col-header {
          display: flex; align-items: center; gap: var(--space-xxsmall);
          font-size: 14px; font-weight: 600; color: var(--color-text);
          margin: 0 0 var(--space-xsmall); padding-bottom: var(--space-xsmall);
          border-bottom: 1px solid var(--color-divider);
        }
        .col-dot {
          width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
        }
        .col-count {
          margin-left: auto;
          font-size: 12px; font-weight: 400;
          color: var(--color-text-muted);
          background: var(--color-surface);
          border: 1px solid var(--color-divider);
          border-radius: 10px;
          padding: 0 6px;
        }
        .col-empty {
          font-size: 13px; color: var(--color-text-muted);
          padding: var(--space-medium) 0; text-align: center;
        }

        /* Task card */
        .task-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-xsmall); }
        .task-card {
          background: #fff;
          border: 1px solid var(--color-divider);
          border-left: 4px solid var(--accent-color);
          border-radius: var(--radius-medium);
          padding: var(--space-xsmall) var(--space-small);
        }
        .task-card-body { margin-bottom: var(--space-xxsmall); }
        .task-title { margin: 0 0 4px; font-size: 14px; font-weight: 500; color: var(--color-text); }
        .task-meta { display: flex; gap: var(--space-xsmall); font-size: 12px; }
        .task-priority { font-weight: 600; }
        .task-due { color: var(--color-text-muted); }
        .task-actions { display: flex; gap: var(--space-xxsmall); align-items: center; }
        .task-status-select {
          font-size: 12px; padding: 2px 6px; height: 28px;
          flex: 1; min-width: 0;
        }
        .task-delete { flex-shrink: 0; }

        /* Skeleton */
        .board-skeleton {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-medium);
        }
        .board-col-skeleton { display: flex; flex-direction: column; gap: var(--space-xsmall); }
        .skeleton-heading {
          height: 24px; background: var(--color-surface); border-radius: var(--radius-medium);
          margin-bottom: var(--space-xsmall); animation: pulse 1.5s ease-in-out infinite;
        }
        .skeleton-card {
          height: 72px; background: var(--color-surface); border-radius: var(--radius-medium);
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @media (prefers-reduced-motion: reduce) {
          .skeleton-heading, .skeleton-card { animation: none; }
        }

        .banner-error {
          padding: var(--space-xsmall) var(--space-medium);
          background: var(--red100); color: var(--red700);
          border: 1px solid var(--red700); border-radius: var(--radius-medium);
          font-size: 14px; margin-bottom: var(--space-medium);
          display: flex; align-items: center; gap: var(--space-xsmall);
        }
        .toast {
          position: fixed; bottom: var(--space-large); left: var(--space-large);
          background: var(--indigo700); color: #fff;
          padding: var(--space-xsmall) var(--space-medium);
          border-radius: var(--radius-medium); font-size: 14px;
          z-index: var(--z-toast); box-shadow: var(--shadow-overlay);
        }
        @media (max-width: 767px) {
          .toast { left: var(--space-xsmall); right: var(--space-xsmall); bottom: 70px; }
          .board-skeleton { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </>
  )
}
