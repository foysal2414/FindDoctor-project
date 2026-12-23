import { getDoctors } from '../localStorage/doctors'
import { getHospitals } from '../localStorage/hospitals'
import { getDistanceKm } from './distance'

export function getDoctorHospitals(doctor, hospitals = getHospitals()) {
  const approvedHospitals = hospitals.filter((hospital) => hospital.status === 'approved')
  if (doctor.hospitalIds?.length) {
    return approvedHospitals.filter((hospital) => doctor.hospitalIds.includes(hospital.id))
  }

  const specialization = doctor.specialization?.toLowerCase()
  const matchingHospitals = approvedHospitals.filter((hospital) =>
    hospital.departments?.some((department) => department.toLowerCase() === specialization))
  const candidates = matchingHospitals.length ? matchingHospitals : approvedHospitals
  const doctorArea = doctor.location?.split(',')[0].trim().toLowerCase()
  const sameArea = doctorArea ? candidates.filter((hospital) =>
    hospital.location?.split(',')[0].trim().toLowerCase() === doctorArea)
    : []
  const nearbyHospitals = sameArea.length ? sameArea : candidates

  return [...nearbyHospitals]
    .sort((a, b) => (getDistanceKm(doctor, a) ?? Infinity) - (getDistanceKm(doctor, b) ?? Infinity))
    .slice(0, 1)
}

export function getHospitalDepartments(hospital, doctors = getDoctors(), hospitals = getHospitals()) {
  const departments = new Set(hospital.departments || [])
  doctors.forEach((doctor) => {
    if (doctor.status === 'approved' && doctor.specialization
      && getDoctorHospitals(doctor, hospitals).some((item) => item.id === hospital.id)) {
      departments.add(doctor.specialization)
    }
  })
  return [...departments]
}
