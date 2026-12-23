import { Router } from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import {
  normalizeRole,
  normalizeProviderType,
  synchronizeUser,
} from '../services/userService.js'
import { httpError } from '../utils/httpErrors.js'

export function createAuthRouter({
  authenticateMiddleware = authenticate,
  synchronize = synchronizeUser,
} = {}) {
  const router = Router()

  router.post('/auth/sync', authenticateMiddleware, async (req, res, next) => {
    try {
      const requestedRole =
        typeof req.body?.role === 'string'
          ? normalizeRole(req.body.role.trim().toLowerCase())
          : undefined

      if (req.body?.role !== undefined && !requestedRole) {
        throw httpError(400, 'INVALID_ROLE', 'The requested CarePoint role is invalid.')
      }

      let requestedProviderType
      if (req.body?.providerType !== undefined) {
        if (typeof req.body.providerType !== 'string') {
          throw httpError(
            400,
            'INVALID_PROVIDER_TYPE',
            'providerType must be DOCTOR or HOSPITAL.'
          )
        }

        requestedProviderType = normalizeProviderType(req.body.providerType)
        if (!requestedProviderType) {
          throw httpError(
            400,
            'INVALID_PROVIDER_TYPE',
            'providerType must be DOCTOR or HOSPITAL.'
          )
        }

        if (requestedRole && requestedRole !== 'doctor') {
          throw httpError(
            400,
            'INVALID_PROVIDER_TYPE_ROLE',
            'providerType is only valid for DOCTOR accounts.'
          )
        }
      }

      const user = await synchronize(
        req.firebaseUser,
        requestedRole,
        requestedProviderType
      )
      return res.status(200).json({ success: true, data: { user } })
    } catch (error) {
      return next(error)
    }
  })

  router.get('/auth/me', authenticateMiddleware, async (req, res, next) => {
    try {
      if (!req.user) {
        throw httpError(
          404,
          'USER_NOT_FOUND',
          'No CarePoint user profile was found. Initialize the account through POST /api/auth/sync.'
        )
      }

      return res.status(200).json({ success: true, data: { user: req.user } })
    } catch (error) {
      return next(error)
    }
  })

  return router
}

export default createAuthRouter()
