import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/useAuth'
import { getAppointments, saveAppointment } from '../localStorage/appointments'
import { logActivity } from '../localStorage/activity'
import { formatCurrency } from '../utils/currency'
import { ensureAppointmentSerials } from '../utils/appointmentSerial'

const DEFAULT_SLOTS = ['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM']

export default function BookingModal({ doctor, onClose }) {
  const { user, profile } = useAuth()
  const chambers = doctor.chambers?.length
    ? doctor.chambers
    : [{ id: `${doctor.id}-main`, name: doctor.chamber || 'Primary chamber', address: doctor.location, slots: DEFAULT_SLOTS }]
  const [chamberId, setChamberId] = useState(chambers[0].id)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [patientName, setPatientName] = useState(profile?.name || '')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const chamber = chambers.find((item) => item.id === chamberId) || chambers[0]
  const slots = useMemo(() => {
    const reserved = getAppointments().filter((appointment) =>
      appointment.doctorId === doctor.id && appointment.chamberId === chamberId
      && appointment.date === date && ['Pending', 'Confirmed'].includes(appointment.status))
      .map((appointment) => appointment.time)
    return (chamber.slots || DEFAULT_SLOTS).filter((slot) => !reserved.includes(slot))
  }, [doctor.id, chamber, chamberId, date])

  const submit = (event) => {
    event.preventDefault()
    if (!user || profile?.role !== 'user') {
      toast.error('Please sign in with a patient account to book an appointment.')
      return
    }
    if (!time) {
      toast.error('Choose an available appointment time.')
      return
    }
    setSubmitting(true)
    try {
      saveAppointment({
        userUid: user.uid,
        doctorId: doctor.id,
        doctorName: doctor.name,
        doctorSpecialization: doctor.specialization,
        chamberId,
        chamberName: chamber.name,
        date,
        time,
        fee: Number(doctor.fee) || 0,
        patientInfo: { name: patientName.trim(), phone: phone.trim(), notes: notes.trim() },
        status: 'Pending',
        createdAt: new Date().toISOString(),
      })
      ensureAppointmentSerials()
      logActivity(`Appointment requested with ${doctor.name}`, user.uid)
      toast.success('Appointment request saved in this browser demo.')
      onClose()
    } catch (error) {
      toast.error(error.message || 'Unable to save this appointment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button className="modal-close" type="button" aria-label="Close booking form" onClick={onClose}><X size={19} /></button>
        <span className="eyebrow">Appointment request</span>
        <h2 id="booking-title">Book with {doctor.name}</h2>
        <p>Consultation fee: <strong>{formatCurrency(doctor.fee)}</strong></p>
        <form className="auth-form" onSubmit={submit}>
          <label>Chamber<select value={chamberId} onChange={(event) => { setChamberId(event.target.value); setTime('') }}>{chambers.map((item) => <option value={item.id} key={item.id}>{item.name} — {item.address}</option>)}</select></label>
          <label>Date<input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => { setDate(event.target.value); setTime('') }} required /></label>
          <label>Available time<select value={time} onChange={(event) => setTime(event.target.value)} required disabled={!date || !slots.length}><option value="">{!date ? 'Choose a date first' : slots.length ? 'Select an available time' : 'No free slots for this date'}</option>{slots.map((slot) => <option value={slot} key={slot}>{slot}</option>)}</select></label>
          <label>Patient name<input value={patientName} onChange={(event) => setPatientName(event.target.value)} required /></label>
          <label>Phone<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required /></label>
          <label>Notes (optional)<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows="2" maxLength="300" /></label>
          <p className="demo-disclaimer">This request is stored locally in this browser and is not a confirmed real-world medical booking.</p>
          <button className="button button-primary auth-submit" disabled={submitting}>{submitting ? 'Saving…' : 'Confirm appointment request'}</button>
        </form>
      </section>
    </div>
  )
}
