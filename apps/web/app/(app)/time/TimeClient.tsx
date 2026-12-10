/**
 * app/(app)/time/TimeClient.tsx — Timer + tabel catatan waktu
 * Timer: mulai/stop, pilih tugas, simpan sesi.
 */

'use client'

import { useState, useEffect, useRef, useTransition } from 'react'

interface TimeLog {
  id: string
  task_id: string
  start: string
  end: string
  minutes: string
}

interface Task {
  id: string
  title: string
  status: string
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function TimeClient() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [logs, setLogs] = useState<TimeLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Timer state
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [selectedTask, setSelectedTask] = useState('')
  const startTimeRef = useRef<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [isPending, startTransition] = useTransition()

  // ── Load ──────────────────────────────────────────────────────────────────

  const load = async () => {
    setLoading(true); setError(null)
    try {
      const [tasksRes, logsRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/timelogs'),
      ])
      const [tasksJson, logsJson] = await Promise.all([tasksRes.json(), logsRes.json()])

      if (tasksJson.ok) setTasks(tasksJson.data.filter((t: Task) => t.status !== 'done'))
      if (logsJson.ok) setLogs(logsJson.data.slice().reverse().slice(0, 20)) // 20 terbaru
      else if (!logsJson.ok) setError(logsJson.error?.message ?? 'Gagal memuat catatan waktu.')
    } catch { setError('Koneksi bermasalah. Coba lagi.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  // ── Timer ─────────────────────────────────────────────────────────────────

  const startTimer = () => {
    startTimeRef.current = new Date().toISOString()
    setElapsed(0)
    setRunning(true)
    intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
  }

  const stopTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setRunning(false)

    if (!startTimeRef.current) return
    const endTime = new Date().toISOString()
    const minutes = Math.round(elapsed / 60)

    startTransition(async () => {
      const res = await fetch('/api/timelogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task_id: selectedTask,
          start: startTimeRef.current,
          end: endTime,
          minutes,
        }),
      })
      const json = await res.json()
      if (json.ok) {
        showToast(`Sesi ${formatDuration(elapsed)} tersimpan.`)
        setElapsed(0)
        startTimeRef.current = null
        load()
      } else {
        showToast(json.error?.message ?? 'Gagal menyimpan sesi.')
      }
    })
  }

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const showToast = (msg: string) => {
    setToast(msg); setTimeout(() => setToast(null), 4000)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Timer */}
      <div className="timer-card">
        <div className="timer-display" aria-live="polite" aria-atomic="true" aria-label={`Timer: ${formatDuration(elapsed)}`}>
          {formatDuration(elapsed)}
        </div>

        <div className="timer-task">
          <label htmlFor="timer-task" className="form-label-inline">Tugas (opsional)</label>
          <select
            id="timer-task"
            className="input"
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            disabled={running}
          >
            <option value="">— Tanpa tugas —</option>
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </div>

        <button
          className={`button ${running ? 'button-danger' : 'button-primary'} timer-btn`}
          onClick={running ? stopTimer : startTimer}
          disabled={isPending}
          aria-pressed={running}
        >
          {isPending ? 'Menyimpan…' : running ? 'Stop & simpan' : 'Mulai timer'}
        </button>
      </div>

      {/* Catatan waktu */}
      <section aria-labelledby="logs-heading" className="logs-section">
        <h2 id="logs-heading" className="logs-title">Catatan waktu terbaru</h2>

        {loading && (
          <div aria-busy="true" aria-label="Memuat catatan…">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton-row" />)}
          </div>
        )}

        {error && (
          <div role="alert" className="banner-error">
            {error} <button className="button button-tertiary button-small" onClick={load}>Coba lagi</button>
          </div>
        )}

        {!loading && !error && (
          logs.length === 0 ? (
            <div className="logs-empty">Belum ada catatan waktu. Mulai timer untuk mencatat.</div>
          ) : (
            <table className="table logs-table">
              <thead>
                <tr>
                  <th scope="col">Tugas</th>
                  <th scope="col">Mulai</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Durasi</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const task = tasks.find((t) => t.id === log.task_id)
                  const startDate = log.start ? new Date(log.start) : null
                  return (
                    <tr key={log.id}>
                      <td>{task?.title ?? (log.task_id ? '(tugas tidak ditemukan)' : '—')}</td>
                      <td className="log-date">
                        {startDate
                          ? startDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                          : '—'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {log.minutes ? `${log.minutes} m` : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )
        )}
      </section>

      {/* Toast */}
      {toast && (
        <div role="status" aria-live="polite" className="toast">{toast}</div>
      )}

      <style>{`
        .timer-card {
          background: #fff; border: 1px solid var(--color-divider);
          border-radius: var(--radius-medium);
          padding: var(--space-large); margin-bottom: var(--space-large);
          display: flex; flex-direction: column; align-items: center;
          gap: var(--space-medium);
        }
        .timer-display {
          font-size: 56px; font-weight: 700; letter-spacing: -0.02em;
          color: var(--color-text); font-variant-numeric: tabular-nums;
          line-height: 1;
        }
        .timer-task { width: 100%; max-width: 320px; }
        .form-label-inline {
          display: block; font-size: 13px; font-weight: 500;
          color: var(--color-text-secondary); margin-bottom: 4px;
        }
        .timer-btn { min-width: 160px; }

        .logs-section { margin-top: var(--space-large); }
        .logs-title {
          font-size: 16px; font-weight: 600; color: var(--color-text);
          margin: 0 0 var(--space-medium);
        }
        .logs-table { width: 100%; border-collapse: collapse; }
        .logs-table th, .logs-table td {
          padding: 12px var(--space-medium); font-size: 14px;
          border-bottom: 1px solid var(--color-divider); text-align: left;
        }
        .logs-table thead th {
          font-weight: 600; font-size: 13px;
          color: var(--color-text-secondary); background: var(--color-surface);
        }
        .log-date { color: var(--color-text-muted); font-size: 13px; }
        .logs-empty {
          font-size: 14px; color: var(--color-text-secondary);
          padding: var(--space-large) 0; text-align: center;
        }

        .skeleton-row {
          height: 48px; background: var(--color-surface);
          border-radius: var(--radius-medium); margin-bottom: var(--space-xsmall);
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @media (prefers-reduced-motion: reduce) { .skeleton-row { animation: none; } }

        .banner-error {
          padding: var(--space-xsmall) var(--space-medium);
          background: var(--red100); color: var(--red700);
          border: 1px solid var(--red700); border-radius: var(--radius-medium);
          font-size: 14px; display: flex; align-items: center; gap: var(--space-xsmall);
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
        }
      `}</style>
    </>
  )
}
