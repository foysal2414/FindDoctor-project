import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError, createApiClient } from './apiClient.js'

function jsonResponse(payload, { status = 200, ok = true } = {}) {
  return {
    status,
    ok,
    async text() {
      return JSON.stringify(payload)
    },
  }
}

test('API client sends a fresh Firebase token and parses the backend envelope', async () => {
  let tokenRequests = 0
  let requestUrl
  let requestOptions
  const apiRequest = createApiClient({
    baseUrl: 'http://localhost:5000/api/',
    fetchImpl: async (url, options) => {
      requestUrl = url
      requestOptions = options
      return jsonResponse({
        success: true,
        data: { user: { id: 'database-id' } },
      })
    },
  })

  const data = await apiRequest('/auth/me', {
    user: {
      async getIdToken() {
        tokenRequests += 1
        return 'secret-test-token'
      },
    },
  })

  assert.equal(tokenRequests, 1)
  assert.equal(requestUrl, 'http://localhost:5000/api/auth/me')
  assert.equal(requestOptions.headers.get('Authorization'), 'Bearer secret-test-token')
  assert.equal(requestOptions.headers.get('Accept'), 'application/json')
  assert.equal(requestOptions.headers.has('Content-Type'), false)
  assert.deepEqual(data, { user: { id: 'database-id' } })
})

test('API client posts JSON and does not expose a token in thrown errors', async () => {
  let requestOptions
  const apiRequest = createApiClient({
    baseUrl: 'http://localhost:5000/api',
    fetchImpl: async (_url, options) => {
      requestOptions = options
      return jsonResponse({
        success: false,
        error: { code: 'ROLE_MISMATCH', message: 'This account has another role.' },
      }, { status: 403, ok: false })
    },
  })

  await assert.rejects(
    apiRequest('/auth/sync', {
      method: 'POST',
      body: { role: 'doctor' },
      user: { getIdToken: async () => 'never-include-this-token' },
    }),
    (error) => {
      assert.equal(error.status, 403)
      assert.equal(error.code, 'ROLE_MISMATCH')
      assert.doesNotMatch(error.message, /never-include-this-token/)
      return true
    }
  )

  assert.equal(requestOptions.headers.get('Content-Type'), 'application/json')
  assert.deepEqual(JSON.parse(requestOptions.body), { role: 'doctor' })
})

test('API client exposes backend status and response codes consistently', async () => {
  const cases = [
    [401, 'AUTHORIZATION_REQUIRED'],
    [403, 'ACCOUNT_BLOCKED'],
    [404, 'USER_NOT_FOUND'],
    [409, 'RESOURCE_CONFLICT'],
    [422, 'VALIDATION_FAILED'],
    [500, 'INTERNAL_SERVER_ERROR'],
  ]

  for (const [status, code] of cases) {
    const apiRequest = createApiClient({
      baseUrl: 'http://localhost:5000/api',
      fetchImpl: async () =>
        jsonResponse(
          { success: false, error: { code, message: 'Request failed.' } },
          { status, ok: false }
        ),
    })

    await assert.rejects(
      apiRequest('/auth/me', { user: { getIdToken: async () => 'token' } }),
      (error) => error instanceof ApiError && error.status === status && error.code === code
    )
  }
})

test('API client handles missing configuration, token failures, network errors, and timeouts', async () => {
  const noBaseUrl = createApiClient({ baseUrl: '' })
  await assert.rejects(
    noBaseUrl('/auth/me', { user: { getIdToken: async () => 'token' } }),
    { code: 'API_NOT_CONFIGURED' }
  )

  const noToken = createApiClient({
    baseUrl: 'http://localhost:5000/api',
  })
  await assert.rejects(noToken('/auth/me'), { code: 'AUTHENTICATION_REQUIRED' })

  const tokenFailure = createApiClient({
    baseUrl: 'http://localhost:5000/api',
  })
  await assert.rejects(
    tokenFailure('/auth/me', {
      user: { getIdToken: async () => { throw new Error('token failure') } },
    }),
    { code: 'FIREBASE_TOKEN_UNAVAILABLE' }
  )

  const networkFailure = createApiClient({
    baseUrl: 'http://localhost:5000/api',
    fetchImpl: async () => {
      throw new Error('network failure')
    },
  })
  await assert.rejects(
    networkFailure('/auth/me', { user: { getIdToken: async () => 'token' } }),
    { code: 'API_UNAVAILABLE' }
  )

  const timeout = createApiClient({
    baseUrl: 'http://localhost:5000/api',
    timeoutMs: 5,
    fetchImpl: (_url, { signal }) =>
      new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('aborted')))
      }),
  })
  await assert.rejects(
    timeout('/auth/me', { user: { getIdToken: async () => 'token' } }),
    { code: 'API_TIMEOUT' }
  )
})
