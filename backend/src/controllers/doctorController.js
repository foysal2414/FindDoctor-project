import {
  getDoctorProfile,
  initializeDoctorProfile,
  updateDoctorProfile,
  updateDoctorPublication,
} from '../services/doctorService.js'
import {
  validateDoctorInitializationBody,
  validateDoctorProfileUpdate,
  validateDoctorPublicationUpdate,
} from '../validations/doctorValidation.js'

export function createDoctorController({
  service = {
    getDoctorProfile,
    initializeDoctorProfile,
    updateDoctorProfile,
    updateDoctorPublication,
  },
} = {}) {
  return {
    getProfile: async (req, res, next) => {
      try {
        const doctor = await service.getDoctorProfile(req.user.id)
        return res.status(200).json({ success: true, data: { doctor } })
      } catch (error) {
        return next(error)
      }
    },

    initializeProfile: async (req, res, next) => {
      try {
        validateDoctorInitializationBody(req.body)
        const doctor = await service.initializeDoctorProfile(req.user.id)
        return res.status(201).json({ success: true, data: { doctor } })
      } catch (error) {
        return next(error)
      }
    },

    updateProfile: async (req, res, next) => {
      try {
        const updates = validateDoctorProfileUpdate(req.body)
        const doctor = await service.updateDoctorProfile(req.user.id, updates)
        return res.status(200).json({ success: true, data: { doctor } })
      } catch (error) {
        return next(error)
      }
    },

    updatePublication: async (req, res, next) => {
      try {
        const isPublic = validateDoctorPublicationUpdate(req.body)
        const doctor = await service.updateDoctorPublication(req.user.id, isPublic)
        return res.status(200).json({ success: true, data: { doctor } })
      } catch (error) {
        return next(error)
      }
    },
  }
}
