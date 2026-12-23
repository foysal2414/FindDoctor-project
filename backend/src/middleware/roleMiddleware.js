import { httpError } from '../utils/httpErrors.js'

export function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        httpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
      )
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        httpError(
          403,
          'FORBIDDEN',
          'You do not have permission to perform this action.'
        )
      )
    }

    return next()
  }
}

export function requireRole(...allowedRoles) {
  return requireRoles(...allowedRoles)
}

export function requireProviderType(...allowedProviderTypes) {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        httpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
      )
    }

    if (
      req.user.role !== 'doctor' ||
      !allowedProviderTypes.includes(req.user.providerType)
    ) {
      return next(
        httpError(
          403,
          'PROVIDER_TYPE_REQUIRED',
          'A matching provider type is required to perform this action.'
        )
      )
    }

    return next()
  }
}

export function requireOwner(getOwnerUserId) {
  if (typeof getOwnerUserId !== 'function') {
    throw new TypeError('requireOwner expects a resource owner resolver.')
  }

  return (req, res, next) => {
    if (!req.user) {
      return next(
        httpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
      )
    }

    const ownerUserId = getOwnerUserId(req)

    if (
      typeof req.user.id !== 'string' ||
      typeof ownerUserId !== 'string' ||
      ownerUserId !== req.user.id
    ) {
      return next(
        httpError(
          403,
          'RESOURCE_OWNER_REQUIRED',
          'You can only access resources owned by your CarePoint account.'
        )
      )
    }

    return next()
  }
}
