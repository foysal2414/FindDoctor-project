import { Router } from 'express'
import { createDoctorController } from '../controllers/doctorController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { requireProviderType } from '../middleware/roleMiddleware.js'

export function createDoctorRouter({
  authenticateMiddleware = authenticate,
  providerTypeMiddleware = requireProviderType('DOCTOR'),
  controller = createDoctorController(),
} = {}) {
  const router = Router()

  router.get(
    '/doctors/me',
    authenticateMiddleware,
    providerTypeMiddleware,
    controller.getProfile
  )
  router.post(
    '/doctors/me',
    authenticateMiddleware,
    providerTypeMiddleware,
    controller.initializeProfile
  )
  router.patch(
    '/doctors/me',
    authenticateMiddleware,
    providerTypeMiddleware,
    controller.updateProfile
  )
  router.patch(
    '/doctors/me/publication',
    authenticateMiddleware,
    providerTypeMiddleware,
    controller.updatePublication
  )

  return router
}

export default createDoctorRouter()
