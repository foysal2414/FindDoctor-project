import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import request from 'supertest'
import { createAuthRouter } from '../src/routes/authRoutes.js'
import { createAuthenticate } from '../src/middleware/authMiddleware.js'
import {
  getUserByFirebaseUid,
  serializeUser,
  synchronizeUser,
} from '../src/services/userService.js'
import { httpError } from '../src/utils/httpErrors.js'

function runMiddleware(middleware, req) {
  return new Promise((resolve) => {
    middleware(req, {}, (error) => resolve({ error, req }))
  })
}

function createMockDatabase({ byUid = null, byEmail = null } = {}) {
  const state = { user: byUid }
  const calls = { findUnique: [], update: [], create: [] }

  const database = {
    user: {
      async findUnique({ where }) {
        calls.findUnique.push(where)
        if (where.firebaseUid) {
          return state.user?.firebaseUid === where.firebaseUid ? state.user : null
        }
        if (where.email) {
          if (state.user?.email === where.email) return state.user
          if (byEmail?.email === where.email) {
            state.user = byEmail
            return state.user
          }
          return null
        }
        return null
      },
      async update({ where, data }) {
        calls.update.push({ where, data })
        state.user = { ...state.user, ...data }
        return state.user
      },
      async create({ data }) {
        calls.create.push(data)
        state.user = {
          id: 'database-user-id',
          ...data,
          profile: { id: 'profile-id' },
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
          updatedAt: new Date('2026-01-01T00:00:00.000Z'),
        }
        return state.user
      },
    },
  }

  return { database, calls, state }
}

function makeUser(overrides = {}) {
  return {
    id: 'database-user-id',
    firebaseUid: 'firebase-user-id',
    email: 'member@example.test',
    name: 'CarePoint member',
    role: 'USER',
    status: 'APPROVED',
    blocked: false,
    providerType: null,
    profile: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  }
}

function makeDecodedToken(overrides = {}) {
  return {
    uid: 'firebase-user-id',
    email: 'member@example.test',
    email_verified: true,
    name: 'Member Name',
    ...overrides,
  }
}

test('authenticate rejects missing and malformed bearer tokens', async () => {
  const authenticate = createAuthenticate({
    firebaseAdmin: { auth: () => ({ verifyIdToken: async () => ({ uid: 'u' }) }) },
    lookupUser: async () => null,
  })

  for (const authorization of [undefined, 'Basic abc', 'Bearer ']) {
    const { error } = await runMiddleware(authenticate, {
      headers: { authorization },
    })
    assert.equal(error.status, 401)
  }
})

test('authenticate returns a configuration error when Firebase Admin is absent', async () => {
  const authenticate = createAuthenticate({ firebaseAdmin: null })
  const { error } = await runMiddleware(authenticate, {
    headers: { authorization: 'Bearer token-value' },
  })

  assert.equal(error.status, 503)
  assert.equal(error.code, 'FIREBASE_NOT_CONFIGURED')
})

test('authenticate hides invalid, expired, and revoked token details', async () => {
  const tokenErrors = [
    Object.assign(new Error('expired token secret'), { code: 'auth/id-token-expired' }),
    Object.assign(new Error('revoked token secret'), { code: 'auth/id-token-revoked' }),
    Object.assign(new Error('invalid token secret'), { code: 'auth/argument-error' }),
  ]

  for (const tokenError of tokenErrors) {
    const authenticate = createAuthenticate({
      firebaseAdmin: {
        auth: () => ({
          verifyIdToken: async (_token, checkRevoked) => {
            assert.equal(checkRevoked, true)
            throw tokenError
          },
        }),
      },
    })
    const { error } = await runMiddleware(authenticate, {
      headers: { authorization: 'Bearer test-token' },
    })

    assert.equal(error.status, 401)
    assert.equal(error.code, 'INVALID_FIREBASE_TOKEN')
    assert.doesNotMatch(error.message, /secret/)
  }
})

test('authenticate uses the verified Firebase UID and allows an unknown account to sync', async () => {
  let lookedUpUid
  const decoded = makeDecodedToken()
  const authenticate = createAuthenticate({
    firebaseAdmin: {
      auth: () => ({
        verifyIdToken: async (token, checkRevoked) => {
          assert.equal(token, 'valid-test-token')
          assert.equal(checkRevoked, true)
          return decoded
        },
      }),
    },
    lookupUser: async (uid) => {
      lookedUpUid = uid
      throw httpError(404, 'USER_NOT_FOUND', 'No CarePoint user profile was found.')
    },
  })
  const { error, req } = await runMiddleware(authenticate, {
    headers: { authorization: 'Bearer valid-test-token' },
  })

  assert.equal(error, undefined)
  assert.equal(lookedUpUid, decoded.uid)
  assert.equal(req.firebaseUser, decoded)
  assert.equal(req.user, null)
})

test('authenticate attaches the synchronized CarePoint user for a valid token', async () => {
  const user = { id: 'carepoint-id', role: 'user' }
  const authenticate = createAuthenticate({
    firebaseAdmin: {
      auth: () => ({ verifyIdToken: async () => makeDecodedToken() }),
    },
    lookupUser: async (uid) => {
      assert.equal(uid, 'firebase-user-id')
      return user
    },
  })
  const { error, req } = await runMiddleware(authenticate, {
    headers: { authorization: 'Bearer valid-test-token' },
  })

  assert.equal(error, undefined)
  assert.equal(req.user, user)
})

test('sync creates a USER with the Firebase UID and approved status', async () => {
  const { database, calls } = createMockDatabase()
  const user = await synchronizeUser(makeDecodedToken(), undefined, undefined, database)

  assert.equal(calls.create.length, 1)
  assert.equal(calls.create[0].firebaseUid, 'firebase-user-id')
  assert.equal(calls.create[0].role, 'USER')
  assert.equal(calls.create[0].status, 'APPROVED')
  assert.equal(calls.create[0].providerType, null)
  assert.equal(user.providerType, null)
})

test('sync updates an existing USER without changing its authorization fields', async () => {
  const { database, calls } = createMockDatabase({
    byUid: makeUser({
      role: 'USER',
      status: 'PENDING',
      blocked: false,
    }),
  })

  const user = await synchronizeUser(makeDecodedToken(), 'user', undefined, database)

  assert.equal(calls.create.length, 0)
  assert.equal(user.role, 'user')
  assert.equal(user.status, 'pending')
  assert.equal(user.blocked, false)
  assert.equal(user.name, 'Member Name')
})

test('sync creates DOCTOR accounts with either supported provider type as pending', async (t) => {
  for (const providerType of ['DOCTOR', 'HOSPITAL']) {
    await t.test(providerType, async () => {
      const { database, calls } = createMockDatabase()
      const user = await synchronizeUser(
        makeDecodedToken(),
        'doctor',
        providerType,
        database
      )

      assert.equal(calls.create[0].role, 'DOCTOR')
      assert.equal(calls.create[0].status, 'PENDING')
      assert.equal(calls.create[0].providerType, providerType)
      assert.equal(user.providerType, providerType)
    })
  }
})

test('sync does not assign providerType to a pharmacy account', async () => {
  const { database, calls } = createMockDatabase()
  const user = await synchronizeUser(
    makeDecodedToken(),
    'pharmacy',
    undefined,
    database
  )

  assert.equal(calls.create[0].role, 'PHARMACY')
  assert.equal(calls.create[0].status, 'PENDING')
  assert.equal(calls.create[0].providerType, null)
  assert.equal(user.providerType, null)
})

test('serialized non-DOCTOR accounts never expose a providerType', () => {
  const user = serializeUser(
    makeUser({ role: 'PHARMACY', providerType: 'HOSPITAL' })
  )

  assert.equal(user.providerType, null)
})

test('sync rejects invalid role and providerType combinations', async () => {
  const { database, calls } = createMockDatabase()

  await assert.rejects(
    synchronizeUser(makeDecodedToken(), 'invalid-role', undefined, database),
    { code: 'INVALID_ROLE', status: 400 }
  )
  await assert.rejects(
    synchronizeUser(makeDecodedToken(), 'user', 'HOSPITAL', database),
    { code: 'INVALID_PROVIDER_TYPE_ROLE', status: 400 }
  )
  await assert.rejects(
    synchronizeUser(makeDecodedToken(), 'doctor', 'CLINIC', database),
    { code: 'INVALID_PROVIDER_TYPE', status: 400 }
  )
  assert.equal(calls.create.length, 0)
})

test('ordinary sync preserves existing role, status, blocked, and providerType fields', async () => {
  const existingUser = makeUser({
    role: 'DOCTOR',
    status: 'PENDING',
    blocked: false,
    providerType: 'HOSPITAL',
  })
  const { database, calls } = createMockDatabase({ byUid: existingUser })
  const user = await synchronizeUser(makeDecodedToken(), 'doctor', undefined, database)

  assert.equal(user.role, 'doctor')
  assert.equal(user.status, 'pending')
  assert.equal(user.blocked, false)
  assert.equal(user.providerType, 'HOSPITAL')
  assert.equal(calls.update[0].data.name, 'Member Name')
  assert.deepEqual(Object.keys(calls.update[0].data).sort(), [
    'email',
    'firebaseUid',
    'name',
  ])
})

test('sync links a verified Firebase email to an existing account without duplicating it', async () => {
  const existingUser = makeUser({ firebaseUid: 'previous-firebase-uid' })
  const { database, calls } = createMockDatabase({ byEmail: existingUser })
  const user = await synchronizeUser(makeDecodedToken(), undefined, undefined, database)

  assert.equal(calls.create.length, 0)
  assert.equal(calls.update.length, 1)
  assert.equal(calls.update[0].data.firebaseUid, 'firebase-user-id')
  assert.equal(user.firebaseUid, 'firebase-user-id')
})

test('sync rejects attempts to change an existing role', async () => {
  const { database, calls } = createMockDatabase({
    byUid: makeUser({ role: 'USER' }),
  })

  await assert.rejects(
    synchronizeUser(makeDecodedToken(), 'doctor', 'DOCTOR', database),
    { code: 'ROLE_MISMATCH', status: 403 }
  )
  assert.equal(calls.update.length, 0)
})

test('sync does not grant Super Admin from a client role request', async () => {
  const previousAllowlist = process.env.SUPER_ADMIN_EMAILS
  process.env.SUPER_ADMIN_EMAILS = ''
  const { database, calls } = createMockDatabase()

  try {
    await assert.rejects(
      synchronizeUser(makeDecodedToken(), 'super_admin', undefined, database),
      { code: 'SUPER_ADMIN_NOT_ALLOWED', status: 403 }
    )
    assert.equal(calls.create.length, 0)
  } finally {
    if (previousAllowlist === undefined) {
      delete process.env.SUPER_ADMIN_EMAILS
    } else {
      process.env.SUPER_ADMIN_EMAILS = previousAllowlist
    }
  }
})

test('sync cannot change or initially assign providerType on an existing account', async () => {
  const { database: changeDatabase, calls: changeCalls } = createMockDatabase({
    byUid: makeUser({ role: 'DOCTOR', providerType: 'HOSPITAL' }),
  })
  await assert.rejects(
    synchronizeUser(makeDecodedToken(), 'doctor', 'DOCTOR', changeDatabase),
    { code: 'PROVIDER_TYPE_IMMUTABLE', status: 403 }
  )
  assert.equal(changeCalls.update.length, 0)

  const { database: sameDatabase, calls: sameCalls } = createMockDatabase({
    byUid: makeUser({ role: 'DOCTOR', providerType: 'HOSPITAL' }),
  })
  const sameTypeUser = await synchronizeUser(
    makeDecodedToken(),
    'doctor',
    'HOSPITAL',
    sameDatabase
  )
  assert.equal(sameTypeUser.providerType, 'HOSPITAL')
  assert.equal('providerType' in sameCalls.update[0].data, false)

  const { database, calls } = createMockDatabase({
    byUid: makeUser({ role: 'DOCTOR', providerType: null }),
  })
  await assert.rejects(
    synchronizeUser(makeDecodedToken(), 'doctor', 'DOCTOR', database),
    { code: 'PROVIDER_TYPE_IMMUTABLE', status: 403 }
  )
  assert.equal(calls.update.length, 0)
})

test('sync blocks email linking without verified email', async () => {
  const existing = makeUser()
  const { database, calls } = createMockDatabase({ byEmail: existing })
  await assert.rejects(
    synchronizeUser(
      makeDecodedToken({ email_verified: false }),
      undefined,
      undefined,
      database
    ),
    { code: 'EMAIL_NOT_VERIFIED', status: 403 }
  )
  assert.equal(calls.update.length, 0)
})

test('getUserByFirebaseUid allows approved and pending accounts', async () => {
  for (const status of ['APPROVED', 'PENDING']) {
    const { database } = createMockDatabase({
      byUid: makeUser({ status }),
    })
    const user = await getUserByFirebaseUid('firebase-user-id', database)
    assert.equal(user.status, status.toLowerCase())
  }
})

test('getUserByFirebaseUid denies rejected and blocked account states', async () => {
  const deniedUsers = [
    makeUser({ status: 'REJECTED' }),
    makeUser({ status: 'BLOCKED' }),
    makeUser({ blocked: true }),
    makeUser({ status: 'BLOCKED', blocked: true }),
  ]

  for (const deniedUser of deniedUsers) {
    const { database } = createMockDatabase({ byUid: deniedUser })
    await assert.rejects(
      getUserByFirebaseUid('firebase-user-id', database),
      { code: 'ACCOUNT_BLOCKED', status: 403 }
    )
  }
})

test('sync route ignores client attempts to set protected user fields', async () => {
  let syncArguments
  const app = express()
  app.use(express.json())
  app.use(
    '/api',
    createAuthRouter({
      authenticateMiddleware: (req, res, next) => {
        req.firebaseUser = makeDecodedToken()
        next()
      },
      synchronize: async (...args) => {
        syncArguments = args
        return { id: 'carepoint-id' }
      },
    })
  )
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    return res.status(error.status || 500).json({
      success: false,
      error: { code: error.code || 'INTERNAL_SERVER_ERROR' },
    })
  })

  const response = await request(app)
    .post('/api/auth/sync')
    .send({
      role: 'user',
      status: 'BLOCKED',
      blocked: true,
      ownerUserId: 'other-user',
    })

  assert.equal(response.status, 200)
  assert.equal(syncArguments[1], 'user')
  assert.equal(syncArguments[2], undefined)
})

test('sync route rejects providerType for a non-DOCTOR role', async () => {
  let synchronizeCalled = false
  const app = express()
  app.use(express.json())
  app.use(
    '/api',
    createAuthRouter({
      authenticateMiddleware: (req, res, next) => {
        req.firebaseUser = makeDecodedToken()
        next()
      },
      synchronize: async () => {
        synchronizeCalled = true
        return {}
      },
    })
  )
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    return res.status(error.status || 500).json({
      success: false,
      error: { code: error.code || 'INTERNAL_SERVER_ERROR' },
    })
  })

  const response = await request(app)
    .post('/api/auth/sync')
    .send({ role: 'user', providerType: 'HOSPITAL' })

  assert.equal(response.status, 400)
  assert.equal(response.body.error.code, 'INVALID_PROVIDER_TYPE_ROLE')
  assert.equal(synchronizeCalled, false)
})

test('auth/me does not create a CarePoint user for an unknown Firebase identity', async () => {
  let synchronizeCalled = false
  const app = express()
  app.use(
    '/api',
    createAuthRouter({
      authenticateMiddleware: (req, res, next) => {
        req.firebaseUser = makeDecodedToken()
        req.user = null
        next()
      },
      synchronize: async () => {
        synchronizeCalled = true
        return { id: 'unexpected-user', role: 'user' }
      },
    })
  )
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    return res.status(error.status || 500).json({
      success: false,
      error: { code: error.code || 'INTERNAL_SERVER_ERROR' },
    })
  })

  const response = await request(app).get('/api/auth/me')

  assert.equal(response.status, 404)
  assert.equal(response.body.error.code, 'USER_NOT_FOUND')
  assert.equal(synchronizeCalled, false)
})
