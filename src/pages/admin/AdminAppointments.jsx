import { useState } from 'react'
import { CalendarDays, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { deleteAppointment, getAppointments, updateAppointment } from '../../localStorage/appointments'
import { usePageTitle } from '../../utils/pageTitle'

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected']

export default function AdminAppointments() {
  const [filter, setFilter] = useState('All')
  const [version, setVersion] = useState(0)
  const appointments = getAppointments().filter((item) => filter === 'All' || item.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('Appointments')
  const setStatus = (item, status) => {
    try {
      updateAppointment(item.id, { status })
      setVersion((value) => value + 1)
      toast.success(`Appointment marked ${status.toLowerCase()}.`)
    } catch (error) {
      toast.error(error.message || 'Unable to update appointment.')
    }
  }
  const remove = (item) => {
    if (!window.confirm('Delete this appointment record from local demo storage?')) return
    try {
      deleteAppointment(item.id)
      setVersion((value) => value + 1)
      toast.success('Appointment record deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete appointment.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Appointments" description="Review and manage browser-local appointment records." /><div className="admin-toolbar"><select aria-label="Filter appointments" value={filter} onChange={(event) => setFilter(event.target.value)}>{['All', ...STATUSES].map((status) => <option key={status}>{status}</option>)}</select><span>{appointments.length} appointments</span></div>{appointments.length ? <div className="dashboard-list">{appointments.map((item) => <article className="dashboard-panel appointment-card" key={item.id}><div className="appointment-card-heading"><span className="list-icon"><CalendarDays size={18} /></span><div><h2>{item.doctorName} · {item.patientInfo?.name}</h2><small>{item.date} · {item.time} · {item.chamberName}</small></div><StatusBadge status={item.status} /></div><div className="appointment-info"><span>{item.patientInfo?.phone}</span><span>{item.userUid}</span></div><div className="form-actions"><label className="inline-select">Status<select value={item.status} onChange={(event) => setStatus(item, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label><button className="icon-action danger" aria-label="Delete appointment" onClick={() => remove(item)}><Trash2 size={14} /></button></div></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No appointments" message="Appointment records will be listed here." /></div>}</div>
}
