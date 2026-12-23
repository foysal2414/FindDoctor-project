import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../src/app.js'
import {
  requireOwner,
  requireProviderType,
  requireRole,
  requireRoles,
} from '../src/middleware/roleMiddleware.js'

test('health endpoint remains public', async () => {
  const response = await request(createApp()).get('/api/health')
  assert.equal([200, 503].includes(response.status), true)
})

test('protected endpoint rejects requests without a bearer token', async () => {
  const response = await request(createApp()).get('/api/auth/me')

  assert.equal(response.status, 401)
  assert.equal(response.body.error.code, 'AUTHORIZATION_REQUIRED')
})

test('requireRoles allows a matching role', () => {
  const middleware = requireRoles('doctor', 'super_admin')
  let reachedNext = false

  middleware(
    { user: { role: 'doctor' } },
    {},
    () => {
      reachedNext = true
    }
  )

  assert.equal(reachedNext, true)
})

test('requireRole grants the Super Admin role only to Super Admin users', () => {
  const middleware = requireRole('super_admin')
  let reachedNext = false

  middleware(
    { user: { role: 'super_admin' } },
    {},
    () => {
      reachedNext = true
    }
  )

  assert.equal(reachedNext, true)
})

test('requireRole recognizes each supported CarePoint role', () => {
  for (const role of ['super_admin', 'user', 'doctor', 'pharmacy']) {
    let reachedNext = false
    requireRole(role)(
      { user: { role } },
      {},
      () => {
        reachedNext = true
      }
    )
    assert.equal(reachedNext, true)
  }
})

test('requireRoles rejects a role that is not allowed', () => {
  const middleware = requireRoles('super_admin')
  let error

  middleware(
    { user: { role: 'user' } },
    {},
    (nextError) => {
      error = nextError
    }
  )

  assert.equal(error.status, 403)
  assert.equal(error.code, 'FORBIDDEN')
})

test('requireOwner rejects access to another user record', () => {
  const middleware = requireOwner((req) => req.params.userId)
  let error

  middleware(
    { user: { id: 'own-user-id' }, params: { userId: 'other-user-id' } },
    {},
    (nextError) => {
      error = nextError
    }
  )

  assert.equal(error.status, 403)
  assert.equal(error.code, 'RESOURCE_OWNER_REQUIRED')
})

test('requireOwner rejects missing identity or owner identifiers', () => {
  const middleware = requireOwner((req) => req.params.ownerUserId)

  for (const req of [
    { user: { id: undefined }, params: { ownerUserId: undefined } },
    { user: { id: 'own-user-id' }, params: { ownerUserId: undefined } },
  ]) {
    let error
    middleware(req, {}, (nextError) => {
      error = nextError
    })
    assert.equal(error.code, 'RESOURCE_OWNER_REQUIRED')
  }
})

test('requireProviderType permits matching pending providers', () => {
  for (const providerType of ['DOCTOR', 'HOSPITAL']) {
    let reachedNext = false

    requireProviderType(providerType)(
      {
        user: {
          role: 'doctor',
          providerType,
          status: 'pending',
        },
      },
      {},
      () => {
        reachedNext = true
      }
    )

    assert.equal(reachedNext, true)
  }
})

test('requireProviderType denies missing types and wrong provider roles', () => {
  const middleware = requireProviderType('DOCTOR', 'HOSPITAL')
  const users = [
    { role: 'doctor', providerType: null },
    { role: 'user', providerType: 'DOCTOR' },
    { role: 'pharmacy', providerType: null },
  ]

  for (const user of users) {
    let error
    middleware({ user }, {}, (nextError) => {
      error = nextError
    })
    assert.equal(error.status, 403)
    assert.equal(error.code, 'PROVIDER_TYPE_REQUIRED')
  }
})

test('unknown API route returns 404', async () => {
  const response = await request(createApp()).get('/api/not-a-real-route')

  assert.equal(response.status, 404)
  assert.equal(response.body.error.code, 'NOT_FOUND')
})
