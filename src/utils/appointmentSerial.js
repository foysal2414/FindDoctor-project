import { getAppointments, updateAppointment } from '../localStorage/appointments'

function sessionKey(appointment) {
  return [
    appointment.doctorId || '',
    appointment.date || '',
    appointment.chamberId || appointment.chamberName || '',
  ].join('|')
}

export function ensureAppointmentSerials() {
  const appointments = getAppointments()
  const groups = new Map()

  appointments
    .filter((appointment) => appointment.status !== 'Cancelled')
    .sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || '') || (a.id || '').localeCompare(b.id || ''))
    .forEach((appointment) => {
      const key = sessionKey(appointment)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(appointment)
    })

  const usedByKey = new Map()
  groups.forEach((items, key) => {
    const used = new Set()
    items.forEach((appointment) => {
      if (appointment.serialNumber && Number.isFinite(Number(appointment.serialNumber))) {
        used.add(Number(appointment.serialNumber))
      }
    })
    usedByKey.set(key, used)

    items.forEach((appointment) => {
      if (appointment.serialNumber && Number.isFinite(Number(appointment.serialNumber))) return
      let serial = 1
      while (used.has(serial)) serial += 1
      used.add(serial)
      updateAppointment(appointment.id, { serialNumber: serial })
    })
  })
}

export function getAppointmentSerial(appointment) {
  ensureAppointmentSerials()
  const current = getAppointments().find((item) => item.id === appointment.id)
  return current?.serialNumber || appointment.serialNumber || null
}
