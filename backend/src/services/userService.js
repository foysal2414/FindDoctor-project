import { prisma } from '../config/database.js'
import { httpError } from '../utils/httpErrors.js'

const roleValues = new Set(['super_admin', 'user', 'doctor', 'pharmacy'])
const providerTypeValues = new Set(['DOCTOR', 'HOSPITAL'])
const superAdminEmails = () =>
  (process.env.SUPER_ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)

export function normalizeRole(value) {
  return roleValues.has(value) ? value : null
}

export function normalizeProviderType(value) {
  if (typeof value !== 'string') return null

  const providerType = value.trim().toUpperCase()
  return providerTypeValues.has(providerType) ? providerType : null
}

export function databaseRole(role) {
  return {
    super_admin: 'SUPER_ADMIN',
    user: 'USER',
    doctor: 'DOCTOR',
    pharmacy: 'PHARMACY',
  }[role]
}

export function apiRole(role) {
  return {
    SUPER_ADMIN: 'super_admin',
    USER: 'user',
    DOCTOR: 'doctor',
    PHARMACY: 'pharmacy',
  }[role]
}

export async function synchronizeUser(
  decodedToken,
  requestedRole,
  requestedProviderType,
  database = prisma
) {
  const firebaseUid = decodedToken.uid
  const email = decodedToken.email?.trim().toLowerCase()

  if (!firebaseUid) {
    throw httpError(401, 'INVALID_FIREBASE_TOKEN', 'The Firebase identity is invalid.')
  }

  if (!email) {
    throw httpError(
      400,
      'EMAIL_REQUIRED',
      'A verified email address is required to use CarePoint.'
    )
  }

  const normalizedRequestedRole =
    requestedRole === undefined ? undefined : normalizeRole(requestedRole)
  if (requestedRole !== undefined && !normalizedRequestedRole) {
    throw httpError(400, 'INVALID_ROLE', 'The requested CarePoint role is invalid.')
  }

  const normalizedRequestedProviderType =
    requestedProviderType === undefined
      ? undefined
      : normalizeProviderType(requestedProviderType)
  if (
    requestedProviderType !== undefined &&
    !normalizedRequestedProviderType
  ) {
    throw httpError(
      400,
      'INVALID_PROVIDER_TYPE',
      'providerType must be DOCTOR or HOSPITAL.'
    )
  }

  let user = await database.user.findUnique({
    where: { firebaseUid },
    include: { profile: true },
  })

  if (!user) {
    user = await database.user.findUnique({
      where: { email },
      include: { profile: true },
    })

    if (user && decodedToken.email_verified !== true) {
      throw httpError(
        403,
        'EMAIL_NOT_VERIFIED',
        'Verify this email address before linking it to an existing CarePoint account.'
      )
    }
  }

  const claimRole = normalizeRole(decodedToken.role)
  const isAllowlistedSuperAdmin = superAdminEmails().includes(email)
  const intendedRole =
    claimRole === 'super_admin' || isAllowlistedSuperAdmin
      ? 'super_admin'
      : normalizedRequestedRole || 'user'

  if (intendedRole === 'super_admin' && !isAllowlistedSuperAdmin && claimRole !== 'super_admin') {
    throw httpError(
      403,
      'SUPER_ADMIN_NOT_ALLOWED',
      'This account is not allowed to use the Super Admin role.'
    )
  }

  const name =
    decodedToken.name ||
    decodedToken.email?.split('@')[0] ||
    'CarePoint member'

  if (user) {
    if (user.blocked || user.status === 'BLOCKED' || user.status === 'REJECTED') {
      throw httpError(403, 'ACCOUNT_BLOCKED', 'This account is currently blocked.')
    }

    if (normalizedRequestedRole && apiRole(user.role) !== normalizedRequestedRole) {
      throw httpError(
        403,
        'ROLE_MISMATCH',
        `This account belongs to the ${apiRole(user.role).replace('_', ' ')} role.`
      )
    }

    if (normalizedRequestedProviderType !== undefined) {
      if (user.role !== 'DOCTOR') {
        throw httpError(
          400,
          'INVALID_PROVIDER_TYPE_ROLE',
          'providerType is only valid for DOCTOR accounts.'
        )
      }

      if (user.providerType !== normalizedRequestedProviderType) {
        throw httpError(
          403,
          'PROVIDER_TYPE_IMMUTABLE',
          'Provider type can only be set during initial provider account setup.'
        )
      }
    }

    user = await database.user.update({
      where: { id: user.id },
      data: {
        firebaseUid,
        email,
        name,
      },
      include: { profile: true },
    })
  } else {
    if (
      normalizedRequestedProviderType !== undefined &&
      intendedRole !== 'doctor'
    ) {
      throw httpError(
        400,
        'INVALID_PROVIDER_TYPE_ROLE',
        'providerType is only valid for DOCTOR accounts.'
      )
    }

    const dbRole = databaseRole(intendedRole)
    const status =
      intendedRole === 'doctor' || intendedRole === 'pharmacy'
        ? 'PENDING'
        : 'APPROVED'

    user = await database.user.create({
      data: {
        firebaseUid,
        email,
        name,
        role: dbRole,
        status,
        providerType:
          intendedRole === 'doctor'
            ? normalizedRequestedProviderType ?? null
            : null,
        profile: { create: {} },
      },
      include: { profile: true },
    })
  }

  return serializeUser(user)
}

export async function getUserByFirebaseUid(firebaseUid, database = prisma) {
  const user = await database.user.findUnique({
    where: { firebaseUid },
    include: { profile: true },
  })

  if (!user) {
    throw httpError(404, 'USER_NOT_FOUND', 'No CarePoint user profile was found.')
  }

  if (user.blocked || user.status === 'BLOCKED' || user.status === 'REJECTED') {
    throw httpError(403, 'ACCOUNT_BLOCKED', 'This account is currently blocked.')
  }

  return serializeUser(user)
}

export function serializeUser(user) {
  return {
    id: user.id,
    firebaseUid: user.firebaseUid,
    email: user.email,
    name: user.name,
    role: apiRole(user.role),
    status: user.status.toLowerCase(),
    blocked: user.blocked,
    providerType:
      user.role === 'DOCTOR' ? user.providerType ?? null : null,
    profile: user.profile
      ? {
          id: user.profile.id,
          phone: user.profile.phone,
          address: user.profile.address,
          dateOfBirth: user.profile.dateOfBirth,
          gender: user.profile.gender,
          imageUrl: user.profile.imageUrl,
        }
      : null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}
