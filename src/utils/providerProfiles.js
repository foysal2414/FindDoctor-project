import { getDoctors, saveDoctor, updateDoctor } from '../localStorage/doctors'
import { getHospitals, saveHospital, updateHospital } from '../localStorage/hospitals'
import { getAppointments } from '../localStorage/appointments'

export function getProviderEntity(profile) {
  if (!profile?.uid) return null
  const collection = profile.providerType === 'hospital' ? getHospitals() : getDoctors()
  return collection.find((record) => record.providerUid === profile.uid || record.id === profile.uid || record.id === profile.providerId) || null
}

export function saveProviderEntity(profile, updates = {}) {
  if (!profile?.uid || !['doctor', 'hospital'].includes(profile.providerType)) {
    throw new Error('A doctor or hospital provider profile is required.')
  }
  const existing = getProviderEntity(profile)
  const base = profile.providerType === 'hospital'
    ? { name: profile.name || 'Hospital provider', location: profile.location || '', departments: [], rating: 0 }
    : { name: profile.name || 'Doctor provider', location: profile.location || '', specialization: profile.specialization || 'Medicine', experience: 0, fee: 0, rating: 0, reviews: 0, image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=640&q=80' }
  const record = {
    ...base,
    ...existing,
    ...updates,
    id: existing?.id || profile.uid,
    providerUid: profile.uid,
    status: profile.status || existing?.status || 'pending',
  }
  if (profile.providerType === 'hospital') {
    return existing ? updateHospital(existing.id, record) : saveHospital(record)
  }
  return existing ? updateDoctor(existing.id, record) : saveDoctor(record)
}

export function getProviderAppointments(profile) {
  const entity = getProviderEntity(profile)
  return getAppointments().filter((appointment) =>
    appointment.doctorId === entity?.id || appointment.providerUid === profile?.uid)
}
