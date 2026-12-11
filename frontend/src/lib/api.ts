const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')
const AUTH_STORAGE_KEY = 'ajil-plus-auth-session'

export type AccountRole = 'employer' | 'job-seeker'
export type AuthSession = { access: string; refresh: string; role: AccountRole; profile: Record<string, unknown> }

export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return value ? JSON.parse(value) as AuthSession : null
  } catch {
    return null
  }
}

export function saveAuthSession(session: AuthSession) {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
  window.localStorage.removeItem(AUTH_STORAGE_KEY)
}

let refreshInFlight: Promise<AuthSession | null> | null = null

function refreshAuthSession(session: AuthSession): Promise<AuthSession | null> {
  if (refreshInFlight) return refreshInFlight
  refreshInFlight = fetch(`${API_BASE}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: session.refresh }),
  }).then(async response => {
    if (!response.ok) throw new Error('Session expired')
    const payload = await response.json() as { access: string; refresh?: string }
    const nextSession = { ...session, access: payload.access, refresh: payload.refresh ?? session.refresh }
    saveAuthSession(nextSession)
    return nextSession
  }).catch(() => {
    clearAuthSession()
    return null
  }).finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response
  const session = getAuthSession()
  const originalHeaders = new Headers(init.headers)
  const send = (access?: string) => {
    const headers = new Headers(init.headers)
    if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
    if (access) headers.set('Authorization', `Bearer ${access}`)
    else if (session?.access && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${session.access}`)
    return fetch(`${API_BASE}${path}`, { ...init, cache: 'no-store', headers })
  }
  try {
    response = await send()
    const publicAuthRequest = path.startsWith('/auth/login/') || path.startsWith('/auth/register/') || path.startsWith('/auth/token/refresh/')
    if (response.status === 401 && session?.refresh && !originalHeaders.has('Authorization') && !publicAuthRequest) {
      const refreshed = await refreshAuthSession(session)
      if (refreshed) response = await send(refreshed.access)
    }
  } catch {
    throw new ApiError('Backend-тэй холбогдож чадсангүй. Серверээ асаагаад дахин оролдоно уу.')
  }

  if (response.status === 204) return undefined as T
  const payload = await response.json().catch(() => null) as unknown
  if (!response.ok) {
    const detail = payload && typeof payload === 'object' && 'detail' in payload
      ? String((payload as { detail: unknown }).detail)
      : payload && typeof payload === 'object'
        ? String(Object.values(payload).flat().find(value => typeof value === 'string') ?? 'Оруулсан мэдээллээ шалгана уу.')
        : 'Хүсэлтийг боловсруулах үед алдаа гарлаа.'
    throw new ApiError(detail, response.status)
  }
  return payload as T
}

export function apiQuery(values: Record<string, string | number | undefined>) {
  const params = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value))
  })
  const query = params.toString()
  return query ? `?${query}` : ''
}
