
import Cookies from 'js-cookie'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

const PUBLIC_ENDPOINTS = new Set([
  '/token/',
  '/users/register/',
  '/users/forgot-password/question/',
  '/users/forgot-password/reset/',
])

// Save access and refresh tokens in cookies
export function saveToken(access, refresh) {
  Cookies.set('access_token', access, { expires: 1, path: '/' })

  if (refresh) {
    Cookies.set('refresh_token', refresh, { expires: 7, path: '/' })
  }
}

// Get access token from cookies
export function getToken() {
  return Cookies.get('access_token') || null
}

export function hasAuthSession() {
  return Boolean(getToken() || Cookies.get('refresh_token'))
}

export function getActiveRole() {
  const token = getToken()
  if (!token) return null

  try {
    const payload = JSON.parse(
      atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
    )
    return payload.active_role === 'seller' ? 'seller' : 'buyer'
  } catch {
    return 'buyer'
  }
}

// Remove both tokens during logout
export function removeToken() {
  Cookies.remove('access_token', { path: '/' })
  Cookies.remove('refresh_token', { path: '/' })
}

// Refresh expired access token
async function refreshAccessToken() {
  const refresh = Cookies.get('refresh_token')

  if (!refresh) {
    removeToken()
    return null
  }

  try {
    const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh }),
    })

    if (!response.ok) {
      removeToken()
      return null
    }

    const data = await response.json()

    saveToken(data.access, data.refresh || refresh)

    return data.access
  } catch {
    return null
  }
}

// Logout and blacklist the refresh token
export async function logoutUser() {
  const refresh = Cookies.get('refresh_token')

  try {
    if (refresh) {
      const response = await fetch(`${API_BASE_URL}/token/blacklist/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh }),
      })

      if (!response.ok) {
        throw new Error('Failed to blacklist refresh token')
      }
    }
  } finally {
    // Always clear tokens from browser cookies
    removeToken()
  }
}

// Centralized API request helper
export async function apiFetch(endpoint, options = {}) {
  const isPublicEndpoint = PUBLIC_ENDPOINTS.has(endpoint.split('?')[0])

  const makeRequest = (token) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    })
  }

  let response = await makeRequest(isPublicEndpoint ? null : getToken())

  // Refresh expired access token and retry once
  if (
    response.status === 401 &&
    !isPublicEndpoint &&
    !endpoint.includes('/token/') &&
    Cookies.get('refresh_token')
  ) {
    const newAccessToken = await refreshAccessToken()

    if (newAccessToken) {
      response = await makeRequest(newAccessToken)
    }
  }

  if (response.status === 204) return null

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data.detail ||
      data.error ||
      Object.values(data).flat().join(', ') ||
      'Something went wrong'
    )
  }

  return data
}
