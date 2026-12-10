/**
 * app/(app)/settings/ai/AISettingsClient.tsx — Personal AI settings form
 * Key field: password type, Test connection button, shows last 4 characters only.
 * Source: docs/design/09-ai-assistant.md
 */

'use client'

import { useState, useEffect, useTransition } from 'react'

const PROVIDER_OPTIONS = [
  { value: 'gemini',        label: 'Google Gemini',              defaultModel: 'gemini-2.0-flash',         note: 'Free tier: data may be used by Google to improve their services.' },
  { value: 'groq',          label: 'Groq',                       defaultModel: 'llama-3.3-70b-versatile',  note: 'Fast, great for Daily Brief and check-ins.' },
  { value: 'openai-compat', label: 'OpenAI-compatible provider', defaultModel: '',                         note: 'OpenRouter and other providers compatible with the OpenAI format.' },
]

interface AIConfig {
  provider: string
  model: string
  baseUrl: string
  hasKey: boolean
  keyHint: string
}

export default function AISettingsClient() {
  const [config, setConfig] = useState<AIConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Form state
  const [provider, setProvider] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState('')
  const [baseUrl, setBaseUrl] = useState('')

  // Test connection
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'fail'>('idle')
  const [testMessage, setTestMessage] = useState('')

  const [isPending, startTransition] = useTransition()

  // ── Load ──────────────────────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/ai/settings')
        const json = await res.json()
        if (json.ok) {
          setConfig(json.data)
          setProvider(json.data.provider ?? '')
          setModel(json.data.model ?? '')
          setBaseUrl(json.data.baseUrl ?? '')
        } else {
          setError(json.error?.message ?? 'Failed to load AI settings.')
        }
      } catch { setError('Connection error. Please try again.') }
      finally { setLoading(false) }
    }
    load()
  }, [])

  // ── Saat provider berubah, isi model default ──────────────────────────────

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider)
    setTestStatus('idle')
    const opt = PROVIDER_OPTIONS.find((p) => p.value === newProvider)
    if (opt?.defaultModel && !model) setModel(opt.defaultModel)
  }

  // ── Simpan ────────────────────────────────────────────────────────────────

  const handleSave = () => {
    setError(null)
    if (!provider) { setError('Please select a provider first.'); return }

    startTransition(async () => {
      const payload: Record<string, string> = { provider, model, baseUrl }
      if (apiKey.trim()) payload.apiKey = apiKey.trim()

      const res = await fetch('/api/ai/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (json.ok) {
        setApiKey('') // Clear key field after saving
        setTestStatus('idle')
        showToast('AI settings saved.')
        // Reload untuk dapat keyHint terbaru
        const r = await fetch('/api/ai/settings')
        const j = await r.json()
        if (j.ok) setConfig(j.data)
      } else {
        setError(json.error?.message ?? 'Failed to save.')
      }
    })
  }

  // ── Uji koneksi ───────────────────────────────────────────────────────────

  const handleTest = () => {
    setTestStatus('testing')
    setTestMessage('')

    startTransition(async () => {
      const res = await fetch('/api/ai/test', { method: 'POST' })
      const json = await res.json()
      if (json.ok) {
        setTestStatus('ok')
        setTestMessage('Connected.')
      } else {
        setTestStatus('fail')
        setTestMessage(json.error?.message ?? 'Connection failed.')
      }
    })
  }

  // ── Hapus key ─────────────────────────────────────────────────────────────

  const handleDelete = () => {
    startTransition(async () => {
      const res = await fetch('/api/ai/settings', { method: 'DELETE' })
      const json = await res.json()
      if (json.ok) {
        setConfig((prev) => prev ? { ...prev, hasKey: false, keyHint: '' } : prev)
        setTestStatus('idle')
        showToast('API key deleted.')
      } else {
        showToast(json.error?.message ?? 'Failed to delete key.')
      }
    })
  }

  const showToast = (msg: string) => {
    setToast(msg); setTimeout(() => setToast(null), 4000)
  }

  const selectedProviderNote = PROVIDER_OPTIONS.find((p) => p.value === provider)?.note

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Loading AI settings…">
        {[1, 2, 3].map((i) => <div key={i} className="skeleton-field" />)}
      </div>
    )
  }

  return (
    <>
      {error && <div role="alert" className="banner-error">{error}</div>}

      <div className="ai-settings-card">
        {/* Provider */}
        <div className="form-group">
          <label htmlFor="ai-provider" className="form-label">Provider</label>
          <select
            id="ai-provider"
            className="input"
            value={provider}
            onChange={(e) => handleProviderChange(e.target.value)}
          >
            <option value="">— Select a provider —</option>
            {PROVIDER_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
          {selectedProviderNote && (
            <div className="form-note">{selectedProviderNote}</div>
          )}
        </div>

        {/* API Key */}
        <div className="form-group">
          <label htmlFor="ai-key" className="form-label">API Key</label>
          <input
            id="ai-key"
            type="password"
            className="input"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={config?.hasKey ? config.keyHint : 'Paste your API key here'}
            autoComplete="new-password"
            aria-describedby="ai-key-help"
          />
          <div id="ai-key-help" className="form-note">
            {config?.hasKey
              ? 'Key saved. Fill this field only to replace the key.'
              : 'The key is encrypted before saving and is never sent to the browser.'}
          </div>
        </div>

        {/* Model */}
        <div className="form-group">
          <label htmlFor="ai-model" className="form-label">Model</label>
          <input
            id="ai-model"
            type="text"
            className="input"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="mis. gemini-2.0-flash"
          />
        </div>

        {/* Base URL (hanya untuk openai-compat) */}
        {provider === 'openai-compat' && (
          <div className="form-group">
            <label htmlFor="ai-baseurl" className="form-label">Base URL</label>
            <input
              id="ai-baseurl"
              type="url"
              className="input"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.example.com/v1"
            />
          </div>
        )}

        {/* Uji koneksi */}
        {config?.hasKey && (
          <div className="ai-test-row">
            <button
              className="button button-secondary"
              onClick={handleTest}
              disabled={isPending || testStatus === 'testing'}
            >
              {testStatus === 'testing' ? 'Testing…' : 'Test connection'}
            </button>
            {testStatus === 'ok' && (
              <span className="test-status ok" role="status">✓ {testMessage}</span>
            )}
            {testStatus === 'fail' && (
              <span className="test-status fail" role="alert">{testMessage}</span>
            )}
          </div>
        )}

        {/* Tombol aksi */}
        <div className="ai-actions">
          {config?.hasKey && (
            <button className="button button-danger" onClick={handleDelete} disabled={isPending}>
              Delete key
            </button>
          )}
          <button className="button button-primary" onClick={handleSave} disabled={isPending}>
            {isPending ? 'Saving…' : 'Save'}
          </button>
        </div>

        {/* Privasi disclaimer */}
        <p className="privacy-note">
          Task and check-in data is sent to the provider when you use AI features.
          Kinetix does not store conversation content.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div role="status" aria-live="polite" className="toast">{toast}</div>
      )}

      <style>{`
        .ai-settings-card {
          background: #fff; border: 1px solid var(--color-divider);
          border-radius: var(--radius-medium);
          padding: var(--space-large);
        }
        .form-group { margin-bottom: var(--space-medium); }
        .form-label { display: block; font-size: 14px; font-weight: 500; color: var(--color-text); margin-bottom: 6px; }
        .form-note { font-size: 12px; color: var(--color-text-muted); margin-top: 4px; }
        .ai-test-row {
          display: flex; align-items: center; gap: var(--space-xsmall);
          margin-bottom: var(--space-medium);
        }
        .test-status { font-size: 13px; }
        .test-status.ok { color: var(--green700); }
        .test-status.fail { color: var(--red700); }
        .ai-actions {
          display: flex; gap: var(--space-xsmall); justify-content: flex-end;
          padding-top: var(--space-medium);
          border-top: 1px solid var(--color-divider);
        }
        .privacy-note {
          font-size: 12px; color: var(--color-text-muted);
          margin: var(--space-medium) 0 0;
          padding-top: var(--space-xsmall);
          border-top: 1px solid var(--color-divider);
        }
        .banner-error {
          padding: var(--space-xsmall) var(--space-medium);
          background: var(--red100); color: var(--red700);
          border: 1px solid var(--red700); border-radius: var(--radius-medium);
          font-size: 14px; margin-bottom: var(--space-medium);
        }
        .skeleton-field {
          height: 56px; background: var(--color-surface);
          border-radius: var(--radius-medium); margin-bottom: var(--space-medium);
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @media (prefers-reduced-motion: reduce) { .skeleton-field { animation: none; } }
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
