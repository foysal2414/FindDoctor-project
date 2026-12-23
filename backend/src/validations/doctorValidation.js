import { httpError } from '../utils/httpErrors.js'

const profileFields = new Set(['bio', 'imageUrl', 'consultationFee'])
const publicationFields = new Set(['isPublic'])
const forbiddenProfileFields = new Set([
  'ownerUserId',
  'role',
  'status',
  'blocked',
  'providerType',
  'firebaseUid',
])
const protectedProfileFields = new Set([...forbiddenProfileFields, 'isPublic'])

function assertBodyObject(body) {
  if (
    body === undefined ||
    body === null ||
    typeof body !== 'object' ||
    Array.isArray(body)
  ) {
    throw httpError(400, 'INVALID_REQUEST_BODY', 'The request body must be a JSON object.')
  }
}

function rejectUnknownFields(body, allowedFields, forbiddenFields = new Set()) {
  const keys = Object.keys(body)
  const forbidden = keys.filter((key) => forbiddenFields.has(key))

  if (forbidden.length > 0) {
    throw httpError(
      400,
      'PROTECTED_FIELD',
      `These fields cannot be changed here: ${forbidden.join(', ')}.`
    )
  }

  const unknown = keys.filter((key) => !allowedFields.has(key))
  if (unknown.length > 0) {
    throw httpError(
      400,
      'UNKNOWN_FIELD',
      `Unknown request fields: ${unknown.join(', ')}.`
    )
  }
}

function validateNullableString(value, field, maxLength) {
  if (value === null) return

  if (typeof value !== 'string') {
    throw httpError(400, 'INVALID_FIELD', `${field} must be a string or null.`)
  }

  if (value.trim().length === 0) {
    throw httpError(400, 'INVALID_FIELD', `${field} cannot be empty.`)
  }

  if (value.length > maxLength) {
    throw httpError(400, 'INVALID_FIELD', `${field} must be at most ${maxLength} characters.`)
  }
}

function validateImageUrl(value) {
  validateNullableString(value, 'imageUrl', 2048)
  if (value === null) return

  let url
  try {
    url = new URL(value)
  } catch {
    throw httpError(400, 'INVALID_IMAGE_URL', 'imageUrl must be a valid HTTP or HTTPS URL.')
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    !url.hostname ||
    url.username ||
    url.password
  ) {
    throw httpError(400, 'INVALID_IMAGE_URL', 'imageUrl must be a valid HTTP or HTTPS URL.')
  }
}

function validateConsultationFee(value) {
  if (value === null) return

  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 99999999.99 ||
    Number(value.toFixed(2)) !== value
  ) {
    throw httpError(
      400,
      'INVALID_CONSULTATION_FEE',
      'consultationFee must be a nonnegative number with no more than two decimal places.'
    )
  }
}

export function validateDoctorInitializationBody(body) {
  if (body === undefined) return
  assertBodyObject(body)
  rejectUnknownFields(body, new Set(), protectedProfileFields)
}

export function validateDoctorProfileUpdate(body) {
  assertBodyObject(body)
  rejectUnknownFields(body, profileFields, protectedProfileFields)

  if (Object.keys(body).length === 0) {
    throw httpError(400, 'NO_PROFILE_UPDATES', 'Provide at least one valid doctor profile field.')
  }

  const updates = { ...body }
  if (updates.bio !== undefined) {
    validateNullableString(updates.bio, 'bio', 5000)
    if (updates.bio !== null) updates.bio = updates.bio.trim()
  }
  if (updates.imageUrl !== undefined) {
    if (typeof updates.imageUrl === 'string') {
      updates.imageUrl = updates.imageUrl.trim()
    }
    validateImageUrl(updates.imageUrl)
  }
  if (updates.consultationFee !== undefined) {
    validateConsultationFee(updates.consultationFee)
  }

  return updates
}

export function validateDoctorPublicationUpdate(body) {
  assertBodyObject(body)
  rejectUnknownFields(body, publicationFields, forbiddenProfileFields)

  if (typeof body.isPublic !== 'boolean') {
    throw httpError(400, 'INVALID_PUBLICATION_STATE', 'isPublic must be a boolean.')
  }

  return body.isPublic
}
