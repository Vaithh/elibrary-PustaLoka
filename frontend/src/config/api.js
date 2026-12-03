// Klien API tunggal untuk backend Node/Express (/api/...).
const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const API_URL = `${base}/api`

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}
export const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}
export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

async function request(method, path, { body, query } = {}) {
  const url = new URL(`${API_URL}${path}`, window.location.origin)
  for (const [k, v] of Object.entries(query || {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
  }

  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.')
  }

  const payload = res.status === 204 ? null : await res.json().catch(() => null)

  if (!res.ok) {
    // Token kedaluwarsa/tidak valid -> paksa keluar.
    if (res.status === 401 && token) {
      clearSession()
      window.dispatchEvent(new Event('auth:expired'))
    }
    const detail = payload?.errors?.[0]?.message
    const message = detail
      ? `${payload.message} ${detail}`
      : payload?.message || 'Terjadi kesalahan pada server.'
    throw new ApiError(res.status, message, payload?.errors)
  }
  return payload
}

export const api = {
  get: (path, query) => request('GET', path, { query }),
  post: (path, body) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body }),
  patch: (path, body) => request('PATCH', path, { body }),
  delete: (path) => request('DELETE', path),
}

// Ambil seluruh buku (server membatasi 100 per halaman).
export async function fetchAllBooks(query = {}) {
  const all = []
  let page = 1
  let totalPages = 1
  do {
    const res = await api.get('/books', { ...query, page, limit: 100 })
    all.push(...res.data)
    totalPages = res.meta.totalPages
    page += 1
  } while (page <= totalPages)
  return all
}

export const fetchCategories = async () => (await api.get('/categories')).data
