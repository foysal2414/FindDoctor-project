import { Router } from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { httpError } from '../utils/httpErrors.js'
import { prisma } from '../config/database.js'
import { serializeUser } from '../services/userService.js'

const router = Router()

router.get('/users/me', authenticate, (req, res, next) => {
  if (!req.user) {
    return next(httpError(404, 'USER_NOT_FOUND', 'No CarePoint user profile was found.'))
  }

  return res.status(200).json({ success: true, data: { user: req.user } })
})

router.patch('/users/me', authenticate, async (req, res, next) => {
  try {
    if (!req.user) {
      throw httpError(404, 'USER_NOT_FOUND', 'No CarePoint user profile was found.')
    }

    const allowedFields = ['phone', 'address', 'dateOfBirth', 'gender', 'imageUrl']
    const updates = {}

    for (const field of allowedFields) {
      if (req.body?.[field] !== undefined) {
        updates[field] = req.body[field]
      }
    }

    if (Object.keys(updates).length === 0) {
      throw httpError(400, 'NO_PROFILE_UPDATES', 'Provide at least one valid profile field.')
    }

    if (updates.dateOfBirth !== undefined) {
      const date = new Date(updates.dateOfBirth)
      if (Number.isNaN(date.getTime())) {
        throw httpError(400, 'INVALID_DATE', 'dateOfBirth must be a valid date.')
      }
      updates.dateOfBirth = date
    }

    for (const field of ['phone', 'address', 'gender', 'imageUrl']) {
      if (updates[field] !== undefined) {
        if (typeof updates[field] !== 'string') {
          throw httpError(400, 'INVALID_PROFILE_FIELD', `${field} must be a string.`)
        }
      }
    }

    if (updates.phone && updates.phone.length > 30) {
      throw httpError(400, 'INVALID_PROFILE_FIELD', 'phone is too long.')
    }

    if (updates.address && updates.address.length > 500) {
      throw httpError(400, 'INVALID_PROFILE_FIELD', 'address is too long.')
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { profile: { update: updates } },
      include: { profile: true },
    })

    return res.status(200).json({ success: true, data: { user: serializeUser(user) } })
  } catch (error) {
    return next(error)
  }
})

export default router
