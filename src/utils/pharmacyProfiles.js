import { getPharmacies, savePharmacy, updatePharmacy } from '../localStorage/pharmacies'

export function getPharmacyEntity(profile) {
  if (!profile?.uid) return null
  return getPharmacies().find((pharmacy) =>
    pharmacy.providerUid === profile.uid || pharmacy.id === profile.pharmacyId || pharmacy.id === profile.uid) || null
}

export function savePharmacyEntity(profile, updates = {}) {
  if (!profile?.uid || profile.role !== 'pharmacy') throw new Error('A pharmacy account is required.')
  const existing = getPharmacyEntity(profile)
  const record = {
    name: profile.name || 'Pharmacy',
    location: profile.location || '',
    ...existing,
    ...updates,
    id: existing?.id || profile.pharmacyId || profile.uid,
    providerUid: profile.uid,
    status: profile.status || existing?.status || 'pending',
  }
  return existing ? updatePharmacy(existing.id, record) : savePharmacy(record)
}

export function isPharmacyMedicine(profile, medicine) {
  const pharmacy = getPharmacyEntity(profile)
  return Boolean(pharmacy && medicine?.pharmacyId === pharmacy.id)
}
