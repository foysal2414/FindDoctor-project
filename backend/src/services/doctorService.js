import { prisma } from '../config/database.js'
import { httpError } from '../utils/httpErrors.js'
import { mapPrismaError } from '../utils/prismaErrors.js'

const doctorInclude = {
  specializations: {
    include: { specialization: true },
    orderBy: { createdAt: 'asc' },
  },
  chambers: {
    include: { availability: { orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }] } },
    orderBy: { createdAt: 'asc' },
  },
  qualifications: { orderBy: { createdAt: 'asc' } },
  experiences: { orderBy: { startDate: 'desc' } },
  hospitalLinks: {
    include: { hospital: { select: { id: true, name: true, isPublic: true } } },
    orderBy: { createdAt: 'asc' },
  },
}

export function serializeDoctor(doctor) {
  return {
    id: doctor.id,
    bio: doctor.bio,
    imageUrl: doctor.imageUrl,
    consultationFee:
      doctor.consultationFee === null || doctor.consultationFee === undefined
        ? null
        : doctor.consultationFee.toString(),
    isPublic: doctor.isPublic,
    specializations: (doctor.specializations || []).map((link) => ({
      id: link.id,
      specializationId: link.specializationId,
      isPrimary: link.isPrimary,
      createdAt: link.createdAt,
      specialization: link.specialization
        ? {
            id: link.specialization.id,
            name: link.specialization.name,
            slug: link.specialization.slug,
            description: link.specialization.description,
            isActive: link.specialization.isActive,
          }
        : null,
    })),
    chambers: (doctor.chambers || []).map((chamber) => ({
      id: chamber.id,
      name: chamber.name,
      address: chamber.address,
      area: chamber.area,
      city: chamber.city,
      phone: chamber.phone,
      latitude: chamber.latitude,
      longitude: chamber.longitude,
      timeZone: chamber.timeZone,
      isPrimary: chamber.isPrimary,
      availability: (chamber.availability || []).map((availability) => ({
        id: availability.id,
        weekday: availability.weekday,
        startTime: availability.startTime,
        endTime: availability.endTime,
        isActive: availability.isActive,
      })),
      createdAt: chamber.createdAt,
      updatedAt: chamber.updatedAt,
    })),
    qualifications: (doctor.qualifications || []).map((qualification) => ({
      id: qualification.id,
      title: qualification.title,
      institution: qualification.institution,
      year: qualification.year,
      description: qualification.description,
      createdAt: qualification.createdAt,
      updatedAt: qualification.updatedAt,
    })),
    experiences: (doctor.experiences || []).map((experience) => ({
      id: experience.id,
      position: experience.position,
      organization: experience.organization,
      startDate: experience.startDate,
      endDate: experience.endDate,
      isCurrent: experience.isCurrent,
      description: experience.description,
      createdAt: experience.createdAt,
      updatedAt: experience.updatedAt,
    })),
    hospitalLinks: (doctor.hospitalLinks || []).map((link) => ({
      id: link.id,
      hospitalId: link.hospitalId,
      status: link.status,
      createdAt: link.createdAt,
      updatedAt: link.updatedAt,
      hospital: link.hospital
        ? {
            id: link.hospital.id,
            name: link.hospital.name,
            isPublic: link.hospital.isPublic,
          }
        : null,
    })),
    createdAt: doctor.createdAt,
    updatedAt: doctor.updatedAt,
  }
}

async function findOwnedDoctor(userId, database) {
  return database.doctor.findUnique({
    where: { ownerUserId: userId },
    include: doctorInclude,
  })
}

function requireDoctor(doctor) {
  if (!doctor) {
    throw httpError(
      404,
      'DOCTOR_PROFILE_SETUP_REQUIRED',
      'A doctor profile has not been initialized for this account.'
    )
  }
  return doctor
}

export async function getDoctorProfile(userId, database = prisma) {
  const doctor = requireDoctor(await findOwnedDoctor(userId, database))
  return serializeDoctor(doctor)
}

export async function initializeDoctorProfile(userId, database = prisma) {
  try {
    const doctor = await database.doctor.create({
      data: { ownerUserId: userId, isPublic: false },
      include: doctorInclude,
    })
    return serializeDoctor(doctor)
  } catch (error) {
    throw mapPrismaError(error)
  }
}

export async function updateDoctorProfile(userId, updates, database = prisma) {
  const doctor = requireDoctor(await findOwnedDoctor(userId, database))

  try {
    const updatedDoctor = await database.doctor.update({
      where: { id: doctor.id },
      data: updates,
      include: doctorInclude,
    })
    return serializeDoctor(updatedDoctor)
  } catch (error) {
    throw mapPrismaError(error)
  }
}

export async function updateDoctorPublication(
  userId,
  isPublic,
  database = prisma
) {
  try {
    const updatedDoctor = await database.$transaction(async (transaction) => {
      const doctor = await transaction.doctor.findUnique({
        where: { ownerUserId: userId },
        include: { owner: { select: { status: true, blocked: true } } },
      })
      requireDoctor(doctor)

      if (
        isPublic &&
        (doctor.owner.status !== 'APPROVED' || doctor.owner.blocked)
      ) {
        throw httpError(
          403,
          'PROVIDER_APPROVAL_REQUIRED',
          'An approved, unblocked account is required to publish a doctor profile.'
        )
      }

      return transaction.doctor.update({
        where: { id: doctor.id },
        data: { isPublic },
        include: doctorInclude,
      })
    })

    return serializeDoctor(updatedDoctor)
  } catch (error) {
    throw mapPrismaError(error)
  }
}
