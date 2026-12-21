import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { getAppointments, updateAppointment } from '../../localStorage/appointments'
import { logActivity } from '../../localStorage/activity'
import { useAuth } from '../../context/useAuth'
import { getProviderEntity } from '../../utils/providerProfiles'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

const ACTIONS = {
  Pending: [['Confirmed', 'Accept'], ['Rejected', 'Reject']],
  Confirmed: [['Completed', 'Complete'], ['Cancelled', 'Cancel']],
}

export default function ProviderAppointments() {
  const { user, profile } = useAuth()
  const entity = getProviderEntity(profile)
  const [version, setVersion] = useState(0)
  const appointments = getAppointments().filter((item) =>
    item.doctorId === entity?.id || item.providerUid === user?.uid)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('Provider appointments')
  const changeStatus = (appointment, status, label) => {
    if (['Rejected', 'Cancelled', 'Completed'].includes(status)
      && !window.confirm(`${label} this appointment request?`)) return
    try {
      updateAppointment(appointment.id, { status, updatedAt: new Date().toISOString() })
      logActivity(`Appointment ${status.toLowerCase()} by provider`, user.uid)
      setVersion((value) => value + 1)
      toast.success(`Appointment ${status.toLowerCase()}.`)
    } catch (error) {
      toast.error(error.message || 'Unable to update appointment.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Appointments" description="Review patient requests and update their demo status." />{appointments.length ? <div className="dashboard-list appointment-list">{appointments.map((item) => <article className="dashboard-panel appointment-card" key={item.id}><div className="appointment-card-heading"><span className="list-icon"><CalendarDays size={18} /></span><div><h2>{item.patientInfo?.name || 'Patient'}</h2><small>{item.doctorName} · {item.chamberName}</small></div><StatusBadge status={item.status} /></div><div className="appointment-info"><span>{item.date} · {item.time}</span><span>{item.patientInfo?.phone || 'No phone provided'}</span><strong>{formatCurrency(item.fee)}</strong></div>{item.patientInfo?.notes && <p className="appointment-notes">Patient note: {item.patientInfo.notes}</p>}<div className="form-actions">{(ACTIONS[item.status] || []).map(([status, label]) => <button key={status} className={`button ${status === 'Confirmed' ? 'button-primary' : 'button-outline'} button-small`} onClick={() => changeStatus(item, status, label)}>{label}</button>)}</div></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No appointments" message="Patient appointment requests will appear here." /></div>}</div>
}
