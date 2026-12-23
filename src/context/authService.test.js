import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError } from '../api/apiClient.js'
import {
  createAuthService,
  mapBackendProfile,
} from './authService.js'

function firebaseUser(uid = 'firebase-uid') {
  return {
    uid,
    async getIdToken() {
      return `token-for-${uid}`
    },
  }
}

function backendProfile(overrides = {}) {
  return {
    id: 'carepoint-id',
    firebaseUid: 'firebase-uid',
    email: 'doctor@example.test',
    name: 'Doctor Example',
    role: 'doctor',
    providerType: 'DOCTOR',
    status: 'pending',
    blocked: false,
    profile: {
      phone: '555-0100',
      address: null,
      dateOfBirth: null,
      gender: null,
      imageUrl: null,
    },
    ...overrides,
  }
}

function createService({ request, ...overrides }) {
  const calls = []
  const service = createAuthService({
    request: async (path, options) => {
      calls.push({ path, options })
      return request(path, options)
    },
    ...overrides,
  })
  return { service, calls }
}

test('backend profile mapping preserves authoritative fields and adapts frontend aliases', () => {
  const profile = mapBackendProfile(backendProfile())

  assert.equal(profile.id, 'carepoint-id')
  assert.equal(profile.firebaseUid, 'firebase-uid')
  assert.equal(profile.uid, 'firebase-uid')
  assert.equal(profile.role, 'doctor')
  assert.equal(profile.providerType, 'doctor')
  assert.equal(profile.status, 'pending')
  assert.equal(profile.blocked, false)
  assert.equal(profile.phone, '555-0100')
  assert.equal(profile.name, 'Doctor Example')
})

test('email registration creates the Firebase user and synchronizes the selected initial role', async () => {
  const identity = firebaseUser()
  let updatedDisplayName
  const { service, calls } = createService({
    request: async (path) => {
      assert.equal(path, '/auth/sync')
      return { user: backendProfile({ status: 'pending' }) }
    },
    createFirebaseUser: async (email, password) => {
      assert.equal(email, 'doctor@example.test')
      assert.equal(password, 'test-password')
      return { user: identity }
    },
    updateFirebaseProfile: async (user, updates) => {
      assert.equal(user, identity)
      updatedDisplayName = updates.displayName
    },
  })

  const result = await service.register({
    email: 'doctor@example.test',
    password: 'test-password',
    name: 'Doctor Example',
    role: 'doctor',
    providerType: 'doctor',
  })

  assert.equal(updatedDisplayName, 'Doctor Example')
  assert.equal(result.user, identity)
  assert.equal(result.profile.status, 'pending')
  assert.equal(calls.length, 1)
  assert.deepEqual(calls[0].options.body, {
    role: 'doctor',
    providerType: 'DOCTOR',
  })
})

test('email login resolves the existing database profile without requesting role changes', async () => {
  const identity = firebaseUser()
  const { service, calls } = createService({
    request: async () => ({ user: backendProfile({ status: 'approved' }) }),
    signInWithEmail: async () => ({ user: identity }),
  })

  const result = await service.login({
    email: 'doctor@example.test',
    password: 'test-password',
    requestedRole: 'doctor',
    providerType: 'doctor',
  })

  assert.equal(result.profile.status, 'approved')
  assert.equal(calls[0].path, '/auth/me')
  assert.equal(calls.length, 1)
})

test('Google login loads an existing account from the backend', async () => {
  const identity = firebaseUser()
  const { service, calls } = createService({
    request: async () => ({
      user: backendProfile({ role: 'user', providerType: null }),
    }),
    signInWithGoogle: async () => ({ user: identity }),
  })

  const result = await service.loginWithGoogle({ requestedRole: 'user' })

  assert.equal(result.profile.role, 'user')
  assert.equal(calls[0].path, '/auth/me')
})

test('first-time existing Firebase account requires explicit bootstrap', async () => {
  const identity = firebaseUser()
  const { service, calls } = createService({
    request: async (path) => {
      if (path === '/auth/me') {
        throw new ApiError('Not found.', { status: 404, code: 'USER_NOT_FOUND' })
      }
      return { user: backendProfile() }
    },
  })

  await assert.rejects(service.resolveProfile(identity), {
    code: 'ACCOUNT_SETUP_REQUIRED',
  })
  assert.deepEqual(calls.map((call) => call.path), ['/auth/me'])

  const profile = await service.synchronizeProfile(identity, {
    role: 'doctor',
    providerType: 'doctor',
  })
  assert.equal(profile.role, 'doctor')
  assert.deepEqual(calls[1].options.body, {
    role: 'doctor',
    providerType: 'DOCTOR',
  })
})

test('concurrent explicit bootstrap requests synchronize only once', async () => {
  let syncCount = 0
  const identity = firebaseUser()
  const { service } = createService({
    request: async (path) => {
      assert.equal(path, '/auth/sync')
      syncCount += 1
      await new Promise((resolve) => setTimeout(resolve, 5))
      return { user: backendProfile() }
    },
  })

  const [first, second] = await Promise.all([
    service.synchronizeProfile(identity, {
      role: 'doctor',
      providerType: 'doctor',
    }),
    service.synchronizeProfile(identity, {
      role: 'doctor',
      providerType: 'doctor',
    }),
  ])

  assert.equal(first.id, second.id)
  assert.equal(syncCount, 1)
})

test('synchronization cannot grant Super Admin or accept unsupported roles', async () => {
  let called = false
  const { service } = createService({
    request: async () => {
      called = true
      return { user: backendProfile() }
    },
  })

  await assert.rejects(
    service.synchronizeProfile(firebaseUser(), { role: 'super_admin' }),
    { code: 'INVALID_INITIAL_ROLE' }
  )
  assert.equal(called, false)
})

test('pending and approved providers use the backend-provided status', async () => {
  for (const status of ['pending', 'approved']) {
    const { service } = createService({
      request: async () => ({ user: backendProfile({ status }) }),
      signInWithEmail: async () => ({ user: firebaseUser() }),
    })
    const result = await service.login({
      email: 'doctor@example.test',
      password: 'test-password',
      requestedRole: 'doctor',
      providerType: 'doctor',
    })
    assert.equal(result.profile.status, status)
  }
})

test('rejected and blocked accounts propagate backend denial without local fallback', async () => {
  for (const [code, message] of [
    ['ACCOUNT_BLOCKED', 'The account is blocked or rejected.'],
    ['ACCOUNT_BLOCKED', 'The blocked flag is set.'],
  ]) {
    const { service } = createService({
      request: async () => {
        throw new ApiError(message, { status: 403, code })
      },
      signInWithEmail: async () => ({ user: firebaseUser() }),
    })

    await assert.rejects(
      service.login({
        email: 'doctor@example.test',
        password: 'test-password',
        requestedRole: 'doctor',
      }),
      { status: 403, code: 'ACCOUNT_BLOCKED' }
    )
  }
})

test('role mismatch does not trigger synchronization or alter the database profile', async () => {
  const { service, calls } = createService({
    request: async () => ({
      user: backendProfile({ role: 'pharmacy', providerType: null }),
    }),
    signInWithEmail: async () => ({ user: firebaseUser() }),
  })

  await assert.rejects(
    service.login({
      email: 'doctor@example.test',
      password: 'test-password',
      requestedRole: 'doctor',
    }),
    (error) => error.code === 'ROLE_MISMATCH' && error.profile.role === 'pharmacy'
  )
  assert.equal(calls.length, 1)
  assert.equal(calls[0].path, '/auth/me')
})

test('database provider type wins over the selected login portal', async () => {
  const { service, calls } = createService({
    request: async () => ({
      user: backendProfile({ providerType: 'HOSPITAL' }),
    }),
    signInWithEmail: async () => ({ user: firebaseUser() }),
  })

  const result = await service.login({
    email: 'hospital@example.test',
    password: 'test-password',
    requestedRole: 'doctor',
  })

  assert.equal(result.profile.providerType, 'hospital')
  assert.equal(calls.length, 1)
  assert.equal(calls[0].path, '/auth/me')
})

test('backend unavailability remains an error and does not fall back to LocalStorage', async () => {
  const { service } = createService({
    request: async () => {
      throw new ApiError('Backend unavailable.', { code: 'API_UNAVAILABLE' })
    },
    signInWithEmail: async () => ({ user: firebaseUser() }),
  })

  await assert.rejects(
    service.login({
      email: 'doctor@example.test',
      password: 'test-password',
      requestedRole: 'doctor',
    }),
    { code: 'API_UNAVAILABLE' }
  )
})

test('page reload profile restoration requests once and logout clears cached profiles', async () => {
  let lookupCount = 0
  let signedOut = false
  const identity = firebaseUser()
  const { service } = createService({
    request: async () => {
      lookupCount += 1
      await new Promise((resolve) => setTimeout(resolve, 5))
      return { user: backendProfile() }
    },
  })

  const [first, concurrent] = await Promise.all([
    service.resolveProfile(identity),
    service.resolveProfile(identity),
  ])
  assert.equal(first.id, 'carepoint-id')
  assert.equal(concurrent.id, 'carepoint-id')
  assert.equal(lookupCount, 1)

  await service.logout(async () => {
    signedOut = true
  })
  assert.equal(signedOut, true)

  await service.resolveProfile(identity)
  assert.equal(lookupCount, 2)
})
