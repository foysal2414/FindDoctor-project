const viteEnv = import.meta.env || {}
const developmentApiUrl = viteEnv.DEV ? 'http://localhost:5000/api' : ''
const defaultBaseUrl = viteEnv.VITE_API_BASE_URL || developmentApiUrl
const DEFAULT_TIMEOUT_MS = 15000

export class ApiError extends Error {
  constructor(message, { status = null, code = 'API_ERROR', cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function responseErrorMessage(status) {
  if (status === 401) return 'Your authentication session is no longer valid.'
  if (status === 403) return 'You are not permitted to perform this action.'
  if (status === 404) return 'The requested account or resource was not found.'
  if (status === 409) return 'The request conflicts with existing account data.'
  if (status === 422) return 'The request contains invalid data.'
  if (status >= 500) return 'The backend could not complete the request.'
  return 'The backend rejected the request.'
}

function normalizeBaseUrl(baseUrl) {
  return typeof baseUrl === 'string' ? baseUrl.trim().replace(/\/+$/, '') : ''
}

export function createApiClient({
  baseUrl = defaultBaseUrl,
  fetchImpl = globalThis.fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl)

  return async function apiRequest(
    path,
    { user, method = 'GET', body, timeout = timeoutMs } = {}
  ) {
    if (!normalizedBaseUrl) {
      throw new ApiError(
        'The backend API URL is not configured. Set VITE_API_BASE_URL.',
        { code: 'API_NOT_CONFIGURED' }
      )
    }

    if (typeof fetchImpl !== 'function') {
      throw new ApiError('This environment does not support backend requests.', {
        code: 'FETCH_UNAVAILABLE',
      })
    }

    if (typeof user?.getIdToken !== 'function') {
      throw new ApiError('A Firebase-authenticated user is required.', {
        status: 401,
        code: 'AUTHENTICATION_REQUIRED',
      })
    }

    let token
    try {
      token = await user.getIdToken()
    } catch (error) {
      throw new ApiError('Unable to obtain a Firebase authentication token.', {
        status: 401,
        code: 'FIREBASE_TOKEN_UNAVAILABLE',
        cause: error,
      })
    }

    if (typeof token !== 'string' || token.length === 0) {
      throw new ApiError('Unable to obtain a Firebase authentication token.', {
        status: 401,
        code: 'FIREBASE_TOKEN_UNAVAILABLE',
      })
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)
    const headers = new Headers({ Accept: 'application/json' })
    headers.set('Authorization', `Bearer ${token}`)

    const requestOptions = {
      method,
      headers,
      signal: controller.signal,
    }

    if (body !== undefined) {
      headers.set('Content-Type', 'application/json')
      requestOptions.body = JSON.stringify(body)
    }

    const endpoint = `${normalizedBaseUrl}/${String(path).replace(/^\/+/, '')}`

    try {
      const response = await fetchImpl(endpoint, requestOptions)
      const responseText = await response.text()
      let payload = null

      if (responseText) {
        try {
          payload = JSON.parse(responseText)
        } catch (error) {
          throw new ApiError('The backend returned an invalid response.', {
            status: response.status,
            code: 'INVALID_API_RESPONSE',
            cause: error,
          })
        }
      }

      if (!response.ok) {
        throw new ApiError(
          payload?.error?.message || responseErrorMessage(response.status),
          {
            status: response.status,
            code: payload?.error?.code || `HTTP_${response.status}`,
          }
        )
      }

      if (payload === null) return null
      if (payload.success !== true || !Object.hasOwn(payload, 'data')) {
        throw new ApiError('The backend returned an invalid response.', {
          status: response.status,
          code: 'INVALID_API_RESPONSE',
        })
      }

      return payload.data
    } catch (error) {
      if (error instanceof ApiError) throw error

      if (controller.signal.aborted) {
        throw new ApiError('The backend request timed out.', {
          code: 'API_TIMEOUT',
          cause: error,
        })
      }

      throw new ApiError('The backend is unavailable. Please try again.', {
        code: 'API_UNAVAILABLE',
        cause: error,
      })
    } finally {
      clearTimeout(timeoutId)
    }
  }
}

export const apiRequest = createApiClient()
