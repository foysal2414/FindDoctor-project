import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { createDoctorController } from '../src/controllers/doctorController.js'
import { createDoctorRouter } from '../src/routes/doctorRoutes.js'
import {
  getDoctorProfile,
  initializeDoctorProfile,
  updateDoctorProfile,
  updateDoctorPublication,
} from '../src/services/doctorService.js'
import { httpError } from '../src/utils/httpErrors.js'

const profile = {
  id: 'doctor-id',
  bio: null,
  imageUrl: null,
  consultationFee: null,
  isPublic: false,
  specializations: [],
  chambers: [],
  qualifications: [],
  experiences: [],
  hospitalLinks: [],
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
}

function makeUser(overrides = {}) {
  return {
    id: 'owner-a',
    role: 'doctor',
    providerType: 'DOCTOR',
    status: 'approved',
    blocked: false,
    ...overrides,
  }
}

function makeApp({ user = makeUser(), service = {} } = {}) {
  const app = express()
  app.use(express.json())
  app.use(
    createDoctorRouter({
      authenticateMiddleware: (req, res, next) => {
        if (!user) {
          return next(httpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.'))
        }
        if (
          user.blocked ||
          user.status === 'blocked' ||
          user.status === 'rejected'
        ) {
          return next(httpError(403, 'ACCOUNT_BLOCKED', 'This account is currently blocked.'))
        }
        req.user = user
        return next()
      },
      controller: createDoctorController({ service }),
    })
  )
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    return res.status(error.status || 500).json({
      success: false,
      error: { code: error.code || 'INTERNAL_SERVER_ERROR', message: error.message },
    })
  })
  return app
}

function makeDatabase({
  existingDoctor = null,
  ownerStatus = 'APPROVED',
  ownerBlocked = false,
} = {}) {
  const calls = { findUnique: [], create: [], update: [] }
  const database = {
    doctor: {
      async findUnique(args) {
        calls.findUnique.push(args)
        if (args.include?.owner) {
          return existingDoctor
            ? {
                ...existingDoctor,
                owner: { status: ownerStatus, blocked: ownerBlocked },
              }
            : null
        }
        return existingDoctor
      },
      async create(args) {
        calls.create.push(args)
        return { ...profile, ...args.data }
      },
      async update(args) {
        calls.update.push(args)
        return { ...profile, ...existingDoctor, ...args.data }
      },
    },
    async $transaction(callback) {
      return callback(database)
    },
  }

  return { database, calls }
}

test('doctor providers can initialize a private profile owned by their account', async () => {
  const { database, calls } = makeDatabase()
  const doctor = await initializeDoctorProfile('owner-a', database)

  assert.equal(doctor.isPublic, false)
  assert.deepEqual(calls.create[0].data, {
    ownerUserId: 'owner-a',
    isPublic: false,
  })
})

test('profile serialization omits ownership fields and returns existing relations', async () => {
  const doctorRecord = {
    ...profile,
    ownerUserId: 'owner-a',
    specializations: [{
      id: 'link-id',
      specializationId: 'spec-id',
      isPrimary: true,
      specialization: {
        id: 'spec-id',
        name: 'Cardiology',
        slug: 'cardiology',
        description: null,
        isActive: true,
      },
    }],
  }
  const { database, calls } = makeDatabase({ existingDoctor: doctorRecord })
  const doctor = await getDoctorProfile('owner-a', database)

  assert.equal(calls.findUnique[0].where.ownerUserId, 'owner-a')
  assert.equal(doctor.specializations[0].specialization.name, 'Cardiology')
  assert.equal(Object.hasOwn(doctor, 'ownerUserId'), false)
})

test('GET returns setup-required and does not create a missing profile', async () => {
  let initializeCalled = false
  const app = makeApp({
    service: {
      getDoctorProfile: async () => {
        throw httpError(
          404,
          'DOCTOR_PROFILE_SETUP_REQUIRED',
          'A doctor profile has not been initialized for this account.'
        )
      },
      initializeDoctorProfile: async () => {
        initializeCalled = true
        return profile
      },
    },
  })

  test('doctor API requires a Firebase bearer token', async () => {
    const response = await request(createApp()).get('/api/doctors/me')

    assert.equal(response.status, 401)
    assert.equal(response.body.error.code, 'AUTHORIZATION_REQUIRED')
  })

  const response = await request(app).get('/doctors/me')

  assert.equal(response.status, 404)
  assert.equal(response.body.error.code, 'DOCTOR_PROFILE_SETUP_REQUIRED')
  assert.equal(initializeCalled, false)
})

test('POST initializes a doctor profile and rejects client ownership fields', async () => {
  let initializedFor
  const app = makeApp({
    service: {
      initializeDoctorProfile: async (userId) => {
        initializedFor = userId
        return profile
      },
    },
  })

  const created = await request(app).post('/doctors/me').send({})
  const malicious = await request(app)
    .post('/doctors/me')
    .send({ ownerUserId: 'owner-b' })

  assert.equal(created.status, 201)
  assert.equal(created.body.data.doctor.isPublic, false)
  assert.equal(initializedFor, 'owner-a')
  assert.equal(malicious.status, 400)
  assert.equal(malicious.body.error.code, 'PROTECTED_FIELD')
})

test('duplicate profile creation maps Prisma unique violations to 409', async () => {
  const { database } = makeDatabase()
  database.doctor.create = async () => {
    throw Object.assign(new Error('database details'), { code: 'P2002' })
  }

  await assert.rejects(initializeDoctorProfile('owner-a', database), {
    status: 409,
    code: 'RESOURCE_CONFLICT',
  })
})

test('profile updates accept valid fields and reject empty, unknown, or protected data', async () => {
  let updates
  const app = makeApp({
    service: {
      updateDoctorProfile: async (userId, value) => {
        assert.equal(userId, 'owner-a')
        updates = value
        return { ...profile, ...value }
      },
    },
  })

  const valid = await request(app)
    .patch('/doctors/me')
    .send({ bio: '  Physician  ', consultationFee: 125.15 })
  const protectedUpdate = await request(app)
    .patch('/doctors/me')
    .send({ providerType: 'HOSPITAL' })
  const publicationUpdate = await request(app)
    .patch('/doctors/me')
    .send({ isPublic: true })
  const unknown = await request(app).patch('/doctors/me').send({ status: 'approved' })
  const empty = await request(app).patch('/doctors/me').send({})

  assert.equal(valid.status, 200)
  assert.deepEqual(updates, { bio: 'Physician', consultationFee: 125.15 })
  assert.equal(protectedUpdate.body.error.code, 'PROTECTED_FIELD')
  assert.equal(publicationUpdate.body.error.code, 'PROTECTED_FIELD')
  assert.equal(unknown.body.error.code, 'PROTECTED_FIELD')
  assert.equal(empty.body.error.code, 'NO_PROFILE_UPDATES')
})

test('profile validation enforces types, lengths, fee precision, and image URL format', async () => {
  const app = makeApp({ service: { updateDoctorProfile: async () => profile } })
  const invalidBodies = [
    { bio: '' },
    { bio: 'x'.repeat(5001) },
    { imageUrl: 'javascript:alert(1)' },
    { consultationFee: -1 },
    { consultationFee: 1.234 },
    { consultationFee: '10' },
  ]

  for (const body of invalidBodies) {
    const response = await request(app).patch('/doctors/me').send(body)
    assert.equal(response.status, 400, JSON.stringify(body))
  }
})

test('a provider cannot update another doctor profile by owner ID', async () => {
  const { database, calls } = makeDatabase()
  await assert.rejects(
    updateDoctorProfile('owner-a', { bio: 'Changed' }, database),
    { status: 404, code: 'DOCTOR_PROFILE_SETUP_REQUIRED' }
  )
  assert.equal(calls.update.length, 0)
})

test('doctor-specific endpoints reject non-doctor roles and hospital providers', async (t) => {
  const forbiddenUsers = [
    makeUser({ role: 'user', providerType: null }),
    makeUser({ role: 'pharmacy', providerType: null }),
    makeUser({ role: 'doctor', providerType: 'HOSPITAL' }),
    makeUser({ role: 'super_admin', providerType: null }),
  ]

  for (const user of forbiddenUsers) {
    await t.test(`${user.role}/${user.providerType}`, async () => {
      const response = await request(makeApp({ user })).get('/doctors/me')
      assert.equal(response.status, 403)
    })
  }
})

test('rejected and blocked accounts are denied before doctor profile access', async () => {
  for (const user of [
    makeUser({ status: 'rejected' }),
    makeUser({ status: 'blocked' }),
    makeUser({ blocked: true }),
  ]) {
    const response = await request(makeApp({ user })).get('/doctors/me')
    assert.equal(response.status, 403)
  }
})

test('approved doctor can publish and unpublish a profile', async () => {
  const { database, calls } = makeDatabase({
    existingDoctor: { ...profile, ownerUserId: 'owner-a' },
  })

  const published = await updateDoctorPublication('owner-a', true, database)
  const unpublished = await updateDoctorPublication('owner-a', false, database)

  assert.equal(published.isPublic, true)
  assert.equal(unpublished.isPublic, false)
  assert.equal(calls.update.length, 2)
})

test('pending doctor can keep a draft private but cannot publish', async () => {
  const { database } = makeDatabase({
    existingDoctor: { ...profile, ownerUserId: 'owner-a' },
    ownerStatus: 'PENDING',
  })

  const unpublished = await updateDoctorPublication('owner-a', false, database)
  assert.equal(unpublished.isPublic, false)
  await assert.rejects(updateDoctorPublication('owner-a', true, database), {
    status: 403,
    code: 'PROVIDER_APPROVAL_REQUIRED',
  })
})

test('blocked owner cannot publish even if the doctor record exists', async () => {
  const { database } = makeDatabase({
    existingDoctor: { ...profile, ownerUserId: 'owner-a' },
    ownerBlocked: true,
  })

  await assert.rejects(updateDoctorPublication('owner-a', true, database), {
    status: 403,
    code: 'PROVIDER_APPROVAL_REQUIRED',
  })
})

test('publication endpoint requires a boolean and an existing profile', async () => {
  const app = makeApp({
    service: {
      updateDoctorPublication: async () => {
        throw httpError(
          404,
          'DOCTOR_PROFILE_SETUP_REQUIRED',
          'A doctor profile has not been initialized for this account.'
        )
      },
    },
  })

  const invalid = await request(app)
    .patch('/doctors/me/publication')
    .send({ isPublic: 'true' })
  const missingProfile = await request(app)
    .patch('/doctors/me/publication')
    .send({ isPublic: false })

  assert.equal(invalid.status, 400)
  assert.equal(invalid.body.error.code, 'INVALID_PUBLICATION_STATE')
  assert.equal(missingProfile.status, 404)
})
