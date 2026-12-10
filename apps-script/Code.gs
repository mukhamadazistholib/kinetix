/**
 * Code.gs — Google Apps Script Web App
 * Backend Kinetix: CRUD, peran, enkripsi key AI, audit log
 * Sumber: docs/design/06-arsitektur.md, docs/design/07-peran-hak-akses.md, docs/design/10-data.md
 *
 * Aturan keamanan:
 * - Setiap request wajib menyertakan X-API-Key yang cocok dengan Script Properties.
 * - owner_email selalu diisi dari parameter yang sudah divalidasi server Next.js.
 * - Hak akses diperiksa di sini (pertahanan terakhir) dengan logika yang sama dengan lib/authz.ts.
 * - API key AI disimpan di Script Properties, bukan di sheet.
 * - Jangan log isi prompt atau API key.
 */

// ── Konstanta ─────────────────────────────────────────────────────────────────

const SHEET_NAMES = {
  USERS: 'Users',
  TASKS: 'Tasks',
  CHECKINS: 'Checkins',
  TIMELOGS: 'TimeLogs',
  NOTES: 'Notes',
  SETTINGS: 'Settings',
  ACCESS_REQUESTS: 'AccessRequests',
  AUDIT_LOG: 'AuditLog',
  AI_USAGE: 'AIUsage',
}

const HEADERS = {
  Users: ['id', 'email', 'name', 'role', 'status', 'language', 'timezone', 'invited_by', 'onboarding_done', 'created_at', 'updated_at', 'last_login'],
  Tasks: ['id', 'owner_email', 'assignee_email', 'created_by', 'title', 'description', 'status', 'priority', 'due_date', 'tags', 'created_at', 'updated_at'],
  Checkins: ['id', 'owner_email', 'date', 'plan', 'blocker', 'done', 'shared', 'ai_assisted', 'created_at', 'updated_at'],
  TimeLogs: ['id', 'owner_email', 'task_id', 'start', 'end', 'minutes', 'created_at', 'updated_at'],
  Notes: ['id', 'owner_email', 'title', 'body', 'created_at', 'updated_at'],
  Settings: ['key', 'value', 'updated_by', 'updated_at'],
  AccessRequests: ['id', 'email', 'name', 'message', 'status', 'decided_by', 'decided_at', 'created_at'],
  AuditLog: ['id', 'at', 'actor_email', 'action', 'target', 'detail'],
  AIUsage: ['id', 'date', 'user_id', 'feature', 'provider', 'model', 'input_tokens_est', 'output_tokens_est', 'latency_ms', 'status'],
}

// ── Entry point ───────────────────────────────────────────────────────────────

function doPost(e) {
  try {
    // 1. Verifikasi API key
    const apiKey = PropertiesService.getScriptProperties().getProperty('API_KEY')
    const reqKey = e.parameter && e.parameter['X-API-Key']
      ? e.parameter['X-API-Key']
      : (JSON.parse(e.postData.contents || '{}').apiKey || '')

    // Ambil dari header jika tersedia (lewat fetch dari Next.js)
    const headers = e.headers || {}
    const keyFromHeader = headers['X-API-Key'] || headers['x-api-key'] || ''

    const providedKey = keyFromHeader || reqKey
    if (!apiKey || providedKey !== apiKey) {
      return jsonResponse({ ok: false, error: { code: 'UNAUTHORIZED', message: 'API key tidak valid.' } })
    }

    // 2. Parse body
    let body = {}
    try {
      body = JSON.parse(e.postData.contents || '{}')
    } catch {
      return jsonResponse({ ok: false, error: { code: 'INVALID_JSON', message: 'Body bukan JSON valid.' } })
    }

    const action = body.action
    if (!action) {
      return jsonResponse({ ok: false, error: { code: 'MISSING_ACTION', message: 'Field action wajib diisi.' } })
    }

    // 3. Dispatch ke handler
    return dispatch(action, body)
  } catch (err) {
    return jsonResponse({ ok: false, error: { code: 'INTERNAL_ERROR', message: err.message || 'Terjadi kesalahan.' } })
  }
}

function dispatch(action, body) {
  const handlers = {
    // Users
    'users.getByEmail':  () => usersGetByEmail(body),
    'users.activate':    () => usersActivate(body),
    'users.list':        () => usersList(body),
    'users.invite':      () => usersInvite(body),
    'users.update':      () => usersUpdate(body),
    'users.suspend':     () => usersSuspend(body),
    'users.remove':      () => usersRemove(body),

    // Tasks
    'tasks.list':   () => tasksListOwn(body),
    'tasks.listAll': () => tasksListAll(body),
    'tasks.create': () => tasksCreate(body),
    'tasks.update': () => tasksUpdate(body),
    'tasks.delete': () => tasksDelete(body),

    // Checkins
    'checkins.list':   () => checkinsListOwn(body),
    'checkins.listAll': () => checkinsListAll(body),
    'checkins.create': () => checkinsCreate(body),
    'checkins.update': () => checkinsUpdate(body),

    // TimeLogs
    'timelogs.list':   () => timelogsListOwn(body),
    'timelogs.create': () => timelogsCreate(body),
    'timelogs.update': () => timelogsUpdate(body),
    'timelogs.delete': () => timelogsDelete(body),

    // Notes
    'notes.list':   () => notesListOwn(body),
    'notes.create': () => notesCreate(body),
    'notes.update': () => notesUpdate(body),
    'notes.delete': () => notesDelete(body),

    // Settings
    'settings.get':    () => settingsGet(body),
    'settings.set':    () => settingsSet(body),

    // Access requests
    'accessRequests.create': () => accessRequestsCreate(body),
    'accessRequests.list':   () => accessRequestsList(body),
    'accessRequests.decide': () => accessRequestsDecide(body),

    // AI key
    'ai.saveKey':   () => aiSaveKey(body),
    'ai.getCipher': () => aiGetCipher(body),
    'ai.deleteKey': () => aiDeleteKey(body),

    // Audit log
    'audit.list':   () => auditList(body),

    // AI usage
    'usage.log':    () => usageLog(body),
  }

  const handler = handlers[action]
  if (!handler) {
    return jsonResponse({ ok: false, error: { code: 'UNKNOWN_ACTION', message: `Aksi tidak dikenal: ${action}` } })
  }
  return handler()
}

// ── Setup ─────────────────────────────────────────────────────────────────────

/**
 * Jalankan satu kali setelah deploy untuk membuat semua sheet
 * dan mendaftarkan akun Google yang menjalankannya sebagai Admin pertama.
 */
function setup() {
  const ss = getSpreadsheet()
  const ownerEmail = Session.getActiveUser().getEmail()

  // Buat semua sheet
  Object.entries(HEADERS).forEach(([name, headers]) => {
    let sheet = ss.getSheetByName(name)
    if (!sheet) {
      sheet = ss.insertSheet(name)
      sheet.appendRow(headers)
      sheet.setFrozenRows(1)
    }
  })

  // Daftarkan Admin pertama jika belum ada di Users
  const usersSheet = ss.getSheetByName(SHEET_NAMES.USERS)
  const existing = findRowByField(usersSheet, 'email', ownerEmail)
  if (!existing) {
    const now = new Date().toISOString()
    usersSheet.appendRow([
      generateId(),       // id
      ownerEmail,         // email
      ownerEmail,         // name (sementara, bisa diubah di profil)
      'admin',            // role
      'active',           // status
      'id',               // language
      'Asia/Jakarta',     // timezone
      '',                 // invited_by
      'false',            // onboarding_done
      now,                // created_at
      now,                // updated_at
      now,                // last_login
    ])
  }

  Logger.log('Setup selesai. Admin: ' + ownerEmail)
}

// ── Users ─────────────────────────────────────────────────────────────────────

function usersGetByEmail(body) {
  const { email } = body
  if (!email) return err('MISSING_FIELD', 'email wajib diisi.')

  const sheet = getSheet(SHEET_NAMES.USERS)
  const row = findRowByField(sheet, 'email', email)
  if (!row) return jsonResponse({ ok: false, error: { code: 'NOT_FOUND', message: 'Pengguna tidak ditemukan.' } })

  return jsonResponse({ ok: true, data: row })
}

function usersActivate(body) {
  const { email } = body
  if (!email) return err('MISSING_FIELD', 'email wajib diisi.')

  const sheet = getSheet(SHEET_NAMES.USERS)
  const updated = updateRowField(sheet, 'email', email, {
    status: 'active',
    last_login: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  })

  if (!updated) return err('NOT_FOUND', 'Pengguna tidak ditemukan.')
  return jsonResponse({ ok: true })
}

function usersList(body) {
  const { requester_email } = body
  if (!requester_email) return err('MISSING_FIELD', 'requester_email wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Pengguna tidak ditemukan.')

  const sheet = getSheet(SHEET_NAMES.USERS)
  const rows = getAllRows(sheet)

  // Member hanya lihat nama dan peran, tidak lihat email
  if (requester.role === 'member') {
    return jsonResponse({ ok: true, data: rows.filter(r => r.status !== 'removed').map(r => ({
      id: r.id, name: r.name, role: r.role,
    }))} )
  }

  return jsonResponse({ ok: true, data: rows.filter(r => r.status !== 'removed') })
}

function usersInvite(body) {
  const { requester_email, email, role, name } = body
  if (!requester_email || !email || !role) return err('MISSING_FIELD', 'requester_email, email, dan role wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin yang bisa mengundang anggota.')

  const sheet = getSheet(SHEET_NAMES.USERS)
  const existing = findRowByField(sheet, 'email', email)
  if (existing && existing.status !== 'removed') return err('CONFLICT', 'Email sudah terdaftar.')

  const now = new Date().toISOString()
  const id = generateId()
  sheet.appendRow([
    id, email, name || email, role, 'invited', 'id', 'Asia/Jakarta',
    requester_email, 'false', now, now, '',
  ])

  appendAudit(requester_email, 'users.invite', email, `role: ${role}`)
  return jsonResponse({ ok: true, data: { id } })
}

function usersUpdate(body) {
  const { requester_email, target_email, updates } = body
  if (!requester_email || !target_email || !updates) return err('MISSING_FIELD', 'requester_email, target_email, updates wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin yang bisa mengubah pengguna.')

  // Pengguna tidak bisa mengubah perannya sendiri
  if (requester_email === target_email && updates.role) {
    return err('FORBIDDEN', 'Tidak bisa mengubah peran sendiri.')
  }

  const sheet = getSheet(SHEET_NAMES.USERS)
  const updated = updateRowField(sheet, 'email', target_email, {
    ...updates,
    updated_at: new Date().toISOString(),
  })

  if (!updated) return err('NOT_FOUND', 'Pengguna tidak ditemukan.')
  appendAudit(requester_email, 'users.update', target_email, JSON.stringify(updates))
  return jsonResponse({ ok: true })
}

function usersSuspend(body) {
  const { requester_email, target_email } = body
  if (!requester_email || !target_email) return err('MISSING_FIELD', 'requester_email dan target_email wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin.')

  // Jangan tangguhkan Admin terakhir
  if (isLastAdmin(target_email)) return err('FORBIDDEN', 'Tidak bisa menangguhkan Admin terakhir.')

  const sheet = getSheet(SHEET_NAMES.USERS)
  updateRowField(sheet, 'email', target_email, { status: 'suspended', updated_at: new Date().toISOString() })
  appendAudit(requester_email, 'users.suspend', target_email, '')
  return jsonResponse({ ok: true })
}

function usersRemove(body) {
  const { requester_email, target_email } = body
  if (!requester_email || !target_email) return err('MISSING_FIELD', 'requester_email dan target_email wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin.')

  if (isLastAdmin(target_email)) return err('FORBIDDEN', 'Tidak bisa menghapus Admin terakhir.')

  const sheet = getSheet(SHEET_NAMES.USERS)
  updateRowField(sheet, 'email', target_email, { status: 'removed', updated_at: new Date().toISOString() })

  // Hapus key AI milik pengguna demi privasi
  const props = PropertiesService.getScriptProperties()
  props.deleteProperty('aikey:' + target_email)

  appendAudit(requester_email, 'users.remove', target_email, '')
  return jsonResponse({ ok: true })
}

// ── Tasks ─────────────────────────────────────────────────────────────────────

function tasksListOwn(body) {
  const { owner_email } = body
  if (!owner_email) return err('MISSING_FIELD', 'owner_email wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.TASKS)
  const rows = getAllRows(sheet).filter(r => r.owner_email === owner_email)
  return jsonResponse({ ok: true, data: rows })
}

function tasksListAll(body) {
  const { requester_email } = body
  if (!requester_email) return err('MISSING_FIELD', 'requester_email wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')
  if (requester.role === 'member') return err('FORBIDDEN', 'Member tidak bisa melihat semua tugas.')

  const sheet = getSheet(SHEET_NAMES.TASKS)
  return jsonResponse({ ok: true, data: getAllRows(sheet) })
}

function tasksCreate(body) {
  const { owner_email, title, status, priority, due_date, tags, assignee_email, created_by } = body
  if (!owner_email || !title) return err('MISSING_FIELD', 'owner_email dan title wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const now = new Date().toISOString()
  const id = generateId()
  getSheet(SHEET_NAMES.TASKS).appendRow([
    id, owner_email, assignee_email || '', created_by || owner_email,
    title, '', status || 'todo', priority || 'med',
    due_date || '', tags || '', now, now,
  ])
  return jsonResponse({ ok: true, data: { id } })
}

function tasksUpdate(body) {
  const { requester_email, id, updates } = body
  if (!requester_email || !id || !updates) return err('MISSING_FIELD', 'requester_email, id, updates wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.TASKS)
  const row = findRowByField(sheet, 'id', id)
  if (!row) return err('NOT_FOUND', 'Tugas tidak ditemukan.')

  // Member hanya bisa ubah tugas milik sendiri
  if (requester.role === 'member' && row.owner_email !== requester_email) {
    return err('FORBIDDEN', 'Tidak boleh mengubah tugas milik orang lain.')
  }

  updateRowField(sheet, 'id', id, { ...updates, updated_at: new Date().toISOString() })
  return jsonResponse({ ok: true })
}

function tasksDelete(body) {
  const { requester_email, id } = body
  if (!requester_email || !id) return err('MISSING_FIELD', 'requester_email dan id wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.TASKS)
  const row = findRowByField(sheet, 'id', id)
  if (!row) return err('NOT_FOUND', 'Tugas tidak ditemukan.')

  if (requester.role === 'member' && row.owner_email !== requester_email) {
    return err('FORBIDDEN', 'Tidak boleh menghapus tugas milik orang lain.')
  }

  deleteRowByField(sheet, 'id', id)
  return jsonResponse({ ok: true })
}

// ── Checkins ──────────────────────────────────────────────────────────────────

function checkinsListOwn(body) {
  const { owner_email } = body
  if (!owner_email) return err('MISSING_FIELD', 'owner_email wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.CHECKINS)
  return jsonResponse({ ok: true, data: getAllRows(sheet).filter(r => r.owner_email === owner_email) })
}

function checkinsListAll(body) {
  const { requester_email } = body
  if (!requester_email) return err('MISSING_FIELD', 'requester_email wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')
  if (requester.role === 'member') return err('FORBIDDEN', 'Member tidak bisa melihat semua check-in.')

  return jsonResponse({ ok: true, data: getAllRows(getSheet(SHEET_NAMES.CHECKINS)) })
}

function checkinsCreate(body) {
  const { owner_email, date, plan, blocker, done, shared, ai_assisted } = body
  if (!owner_email || !date) return err('MISSING_FIELD', 'owner_email dan date wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const now = new Date().toISOString()
  const id = generateId()
  getSheet(SHEET_NAMES.CHECKINS).appendRow([
    id, owner_email, date, plan || '', blocker || '', done || '',
    shared === true ? 'true' : 'false',
    ai_assisted === true ? 'true' : 'false',
    now, now,
  ])
  return jsonResponse({ ok: true, data: { id } })
}

function checkinsUpdate(body) {
  const { requester_email, id, updates } = body
  if (!requester_email || !id || !updates) return err('MISSING_FIELD', 'requester_email, id, updates wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.CHECKINS)
  const row = findRowByField(sheet, 'id', id)
  if (!row) return err('NOT_FOUND', 'Check-in tidak ditemukan.')
  if (row.owner_email !== requester_email) return err('FORBIDDEN', 'Tidak boleh mengubah check-in milik orang lain.')

  // Hanya boleh ubah di hari yang sama
  if (row.date !== new Date().toISOString().slice(0, 10)) {
    return err('FORBIDDEN', 'Check-in hanya bisa diubah di hari yang sama.')
  }

  updateRowField(sheet, 'id', id, { ...updates, updated_at: new Date().toISOString() })
  return jsonResponse({ ok: true })
}

// ── TimeLogs ──────────────────────────────────────────────────────────────────

function timelogsListOwn(body) {
  const { owner_email } = body
  if (!owner_email) return err('MISSING_FIELD', 'owner_email wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  return jsonResponse({ ok: true, data: getAllRows(getSheet(SHEET_NAMES.TIMELOGS)).filter(r => r.owner_email === owner_email) })
}

function timelogsCreate(body) {
  const { owner_email, task_id, start, end, minutes } = body
  if (!owner_email || !start) return err('MISSING_FIELD', 'owner_email dan start wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const now = new Date().toISOString()
  const id = generateId()
  getSheet(SHEET_NAMES.TIMELOGS).appendRow([
    id, owner_email, task_id || '', start, end || '', minutes || '', now, now,
  ])
  return jsonResponse({ ok: true, data: { id } })
}

function timelogsUpdate(body) {
  const { requester_email, id, updates } = body
  if (!requester_email || !id || !updates) return err('MISSING_FIELD', 'requester_email, id, updates wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.TIMELOGS)
  const row = findRowByField(sheet, 'id', id)
  if (!row) return err('NOT_FOUND', 'Catatan waktu tidak ditemukan.')
  if (row.owner_email !== requester_email && requester.role !== 'admin') {
    return err('FORBIDDEN', 'Tidak boleh mengubah catatan waktu milik orang lain.')
  }

  updateRowField(sheet, 'id', id, { ...updates, updated_at: new Date().toISOString() })
  return jsonResponse({ ok: true })
}

function timelogsDelete(body) {
  const { requester_email, id } = body
  if (!requester_email || !id) return err('MISSING_FIELD', 'requester_email dan id wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.TIMELOGS)
  const row = findRowByField(sheet, 'id', id)
  if (!row) return err('NOT_FOUND', 'Catatan waktu tidak ditemukan.')
  if (row.owner_email !== requester_email && requester.role !== 'admin') {
    return err('FORBIDDEN', 'Tidak boleh menghapus catatan waktu milik orang lain.')
  }

  deleteRowByField(sheet, 'id', id)
  return jsonResponse({ ok: true })
}

// ── Notes ─────────────────────────────────────────────────────────────────────

function notesListOwn(body) {
  const { owner_email } = body
  if (!owner_email) return err('MISSING_FIELD', 'owner_email wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  return jsonResponse({ ok: true, data: getAllRows(getSheet(SHEET_NAMES.NOTES)).filter(r => r.owner_email === owner_email) })
}

function notesCreate(body) {
  const { owner_email, title, note_body } = body
  if (!owner_email || !title) return err('MISSING_FIELD', 'owner_email dan title wajib diisi.')
  if (!getActiveUser(owner_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const now = new Date().toISOString()
  const id = generateId()
  getSheet(SHEET_NAMES.NOTES).appendRow([id, owner_email, title, note_body || '', now, now])
  return jsonResponse({ ok: true, data: { id } })
}

function notesUpdate(body) {
  const { requester_email, id, updates } = body
  if (!requester_email || !id || !updates) return err('MISSING_FIELD', 'requester_email, id, updates wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.NOTES)
  const row = findRowByField(sheet, 'id', id)
  if (!row) return err('NOT_FOUND', 'Catatan tidak ditemukan.')
  if (row.owner_email !== requester_email) return err('FORBIDDEN', 'Catatan bersifat pribadi.')

  updateRowField(sheet, 'id', id, { ...updates, updated_at: new Date().toISOString() })
  return jsonResponse({ ok: true })
}

function notesDelete(body) {
  const { requester_email, id } = body
  if (!requester_email || !id) return err('MISSING_FIELD', 'requester_email dan id wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const sheet = getSheet(SHEET_NAMES.NOTES)
  const row = findRowByField(sheet, 'id', id)
  if (!row) return err('NOT_FOUND', 'Catatan tidak ditemukan.')
  if (row.owner_email !== requester_email) return err('FORBIDDEN', 'Catatan bersifat pribadi.')

  deleteRowByField(sheet, 'id', id)
  return jsonResponse({ ok: true })
}

// ── Settings ──────────────────────────────────────────────────────────────────

function settingsGet(body) {
  const { key } = body
  const sheet = getSheet(SHEET_NAMES.SETTINGS)
  if (key) {
    const row = findRowByField(sheet, 'key', key)
    return jsonResponse({ ok: true, data: row })
  }
  return jsonResponse({ ok: true, data: getAllRows(sheet) })
}

function settingsSet(body) {
  const { requester_email, key, value } = body
  if (!requester_email || !key) return err('MISSING_FIELD', 'requester_email dan key wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin.')

  const sheet = getSheet(SHEET_NAMES.SETTINGS)
  const now = new Date().toISOString()
  const existing = findRowByField(sheet, 'key', key)
  if (existing) {
    updateRowField(sheet, 'key', key, { value, updated_by: requester_email, updated_at: now })
  } else {
    sheet.appendRow([key, value, requester_email, now])
  }
  appendAudit(requester_email, 'settings.set', key, '')
  return jsonResponse({ ok: true })
}

// ── Access requests ───────────────────────────────────────────────────────────

function accessRequestsCreate(body) {
  const { email, name, message } = body
  if (!email) return err('MISSING_FIELD', 'email wajib diisi.')

  const now = new Date().toISOString()
  const id = generateId()
  getSheet(SHEET_NAMES.ACCESS_REQUESTS).appendRow([
    id, email, name || '', message || '', 'pending', '', '', now,
  ])
  return jsonResponse({ ok: true, data: { id } })
}

function accessRequestsList(body) {
  const { requester_email } = body
  if (!requester_email) return err('MISSING_FIELD', 'requester_email wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin.')

  return jsonResponse({ ok: true, data: getAllRows(getSheet(SHEET_NAMES.ACCESS_REQUESTS)) })
}

function accessRequestsDecide(body) {
  const { requester_email, request_id, decision, role } = body
  if (!requester_email || !request_id || !decision) return err('MISSING_FIELD', 'requester_email, request_id, decision wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin.')

  const sheet = getSheet(SHEET_NAMES.ACCESS_REQUESTS)
  const row = findRowByField(sheet, 'id', request_id)
  if (!row) return err('NOT_FOUND', 'Permintaan tidak ditemukan.')

  const now = new Date().toISOString()
  updateRowField(sheet, 'id', request_id, {
    status: decision === 'approve' ? 'approved' : 'rejected',
    decided_by: requester_email,
    decided_at: now,
  })

  if (decision === 'approve') {
    // Undang pengguna
    usersInvite({ requester_email, email: row.email, name: row.name, role: role || 'member' })
  }

  appendAudit(requester_email, 'accessRequests.decide', row.email, decision)
  return jsonResponse({ ok: true })
}

// ── AI key ────────────────────────────────────────────────────────────────────

/**
 * Simpan key AI terenkripsi (dikirim dari server Next.js, sudah dienkripsi AES-256-GCM).
 * Disimpan di Script Properties, BUKAN di sheet.
 */
function aiSaveKey(body) {
  const { requester_email, cipher } = body
  if (!requester_email || !cipher) return err('MISSING_FIELD', 'requester_email dan cipher wajib diisi.')
  if (!getActiveUser(requester_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  PropertiesService.getScriptProperties().setProperty('aikey:' + requester_email, cipher)
  return jsonResponse({ ok: true })
}

/** Ambil key terenkripsi — hanya untuk pemiliknya sendiri. */
function aiGetCipher(body) {
  const { requester_email } = body
  if (!requester_email) return err('MISSING_FIELD', 'requester_email wajib diisi.')
  if (!getActiveUser(requester_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  const cipher = PropertiesService.getScriptProperties().getProperty('aikey:' + requester_email)
  if (!cipher) return jsonResponse({ ok: false, error: { code: 'AI_NOT_CONFIGURED', message: 'Key AI belum diatur.' } })
  return jsonResponse({ ok: true, data: { cipher } })
}

function aiDeleteKey(body) {
  const { requester_email } = body
  if (!requester_email) return err('MISSING_FIELD', 'requester_email wajib diisi.')
  if (!getActiveUser(requester_email)) return err('UNAUTHORIZED', 'Akun tidak aktif.')

  PropertiesService.getScriptProperties().deleteProperty('aikey:' + requester_email)
  return jsonResponse({ ok: true })
}

// ── Audit log ─────────────────────────────────────────────────────────────────

function auditList(body) {
  const { requester_email } = body
  if (!requester_email) return err('MISSING_FIELD', 'requester_email wajib diisi.')

  const requester = getActiveUser(requester_email)
  if (!requester || requester.role !== 'admin') return err('FORBIDDEN', 'Hanya Admin.')

  return jsonResponse({ ok: true, data: getAllRows(getSheet(SHEET_NAMES.AUDIT_LOG)) })
}

// ── AI usage log ──────────────────────────────────────────────────────────────

/** Catat pemakaian AI — tanpa isi prompt, hanya metadata. */
function usageLog(body) {
  const { user_id, feature, provider, model, input_tokens_est, output_tokens_est, latency_ms, status } = body
  if (!user_id || !feature) return err('MISSING_FIELD', 'user_id dan feature wajib diisi.')

  const now = new Date().toISOString()
  const id = generateId()
  getSheet(SHEET_NAMES.AI_USAGE).appendRow([
    id, now.slice(0, 10), user_id, feature, provider || '', model || '',
    input_tokens_est || 0, output_tokens_est || 0, latency_ms || 0, status || 'ok',
  ])
  return jsonResponse({ ok: true })
}

// ── Helper: spreadsheet ───────────────────────────────────────────────────────

function getSpreadsheet() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID')
  if (!id) throw new Error('SHEET_ID belum diisi di Script Properties.')
  return SpreadsheetApp.openById(id)
}

function getSheet(name) {
  return getSpreadsheet().getSheetByName(name)
}

/** Konversi semua baris sheet menjadi array of objects menggunakan baris header. */
function getAllRows(sheet) {
  const data = sheet.getDataRange().getValues()
  if (data.length <= 1) return []
  const headers = data[0]
  return data.slice(1).map(row => {
    const obj = {}
    headers.forEach((h, i) => { obj[h] = row[i] !== undefined ? String(row[i]) : '' })
    return obj
  })
}

/** Cari satu baris berdasarkan field dan nilai. */
function findRowByField(sheet, field, value) {
  const rows = getAllRows(sheet)
  return rows.find(r => r[field] === value) || null
}

/** Update field-field tertentu di baris yang cocok. */
function updateRowField(sheet, keyField, keyValue, updates) {
  const data = sheet.getDataRange().getValues()
  if (data.length <= 1) return false
  const headers = data[0]
  const keyIdx = headers.indexOf(keyField)
  if (keyIdx === -1) return false

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyIdx]) === String(keyValue)) {
      Object.entries(updates).forEach(([field, val]) => {
        const idx = headers.indexOf(field)
        if (idx !== -1) sheet.getRange(i + 1, idx + 1).setValue(val)
      })
      return true
    }
  }
  return false
}

/** Hapus baris berdasarkan field dan nilai. */
function deleteRowByField(sheet, keyField, keyValue) {
  const data = sheet.getDataRange().getValues()
  const headers = data[0]
  const keyIdx = headers.indexOf(keyField)
  if (keyIdx === -1) return

  for (let i = data.length - 1; i >= 1; i--) {
    if (String(data[i][keyIdx]) === String(keyValue)) {
      sheet.deleteRow(i + 1)
      return
    }
  }
}

// ── Helper: auth ──────────────────────────────────────────────────────────────

/** Ambil pengguna aktif (status active atau invited). */
function getActiveUser(email) {
  const sheet = getSheet(SHEET_NAMES.USERS)
  const user = findRowByField(sheet, 'email', email)
  if (!user) return null
  if (user.status === 'suspended' || user.status === 'removed') return null
  return user
}

/** Cek apakah target_email adalah satu-satunya Admin aktif. */
function isLastAdmin(email) {
  const sheet = getSheet(SHEET_NAMES.USERS)
  const admins = getAllRows(sheet).filter(r =>
    r.role === 'admin' && r.status === 'active' && r.email !== email
  )
  return admins.length === 0
}

// ── Helper: umum ──────────────────────────────────────────────────────────────

function generateId() {
  return Utilities.getUuid()
}

function appendAudit(actor_email, action, target, detail) {
  const sheet = getSheet(SHEET_NAMES.AUDIT_LOG)
  if (!sheet) return
  sheet.appendRow([generateId(), new Date().toISOString(), actor_email, action, target, detail])
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON)
}

function err(code, message) {
  return jsonResponse({ ok: false, error: { code, message } })
}
