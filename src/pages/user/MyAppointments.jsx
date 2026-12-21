import { useState } from 'react'
import { CalendarDays, MapPin } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth'
import { getAppointments, updateAppointment } from '../../localStorage/appointments'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { formatCurrency } from '../../utils/currency'
import { getAppointmentSerial } from '../../utils/appointmentSerial'
import { usePageTitle } from '../../utils/pageTitle'

export default function MyAppointments() {
  const { user } = useAuth()
  const [version, setVersion] = useState(0)
  const appointments = getAppointments().filter((item) => item.userUid === user?.uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('My appointments')
  const cancel = (appointment) => {
    if (!['Pending', 'Confirmed'].includes(appointment.status)) return
    if (!window.confirm('Cancel this appointment request?')) return
    try {
      updateAppointment(appointment.id, { status: 'Cancelled' })
      setVersion((value) => value + 1)
      toast.success('Appointment cancelled.')
    } catch (error) {
      toast.error(error.message || 'Unable to cancel appointment.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="My appointments" description="Review the status of your appointment requests." />{appointments.length ? <div className="dashboard-list appointment-list">{appointments.map((item) => {
    const serial = getAppointmentSerial(item)
    return <article className="dashboard-panel appointment-card" key={item.id}>
      <div className="appointment-card-heading"><span className="list-icon"><CalendarDays size={18} /></span><div><h2>{item.doctorName}</h2><small>{item.doctorSpecialization || 'Care provider'} · {item.chamberName}</small></div><StatusBadge status={item.status} /></div>
      <div className="appointment-info"><span>{item.date} · {item.time}</span><span><MapPin size={14} />{item.chamberName}</span><strong>{formatCurrency(item.fee)}</strong></div>
      <div className="appointment-queue"><span>Patient serial</span><strong>{serial ? String(serial).padStart(2, '0') : 'Pending'}</strong>{item.id && <small>Booking ID: {item.id}</small>}</div>
      {item.patientInfo?.notes && <p className="appointment-notes">Patient note: {item.patientInfo.notes}</p>}
      {['Pending', 'Confirmed'].includes(item.status) && <button className="button button-outline button-small" onClick={() => cancel(item)}>Cancel request</button>}
    </article>
  })}</div> : <div className="dashboard-panel"><EmptyState title="No appointments yet" message="Appointments you request will appear here." /></div>}</div>
}
