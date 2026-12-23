import { Link } from 'react-router-dom'
import { CalendarDays, CheckCircle2, Clock3, MapPin, Star } from 'lucide-react'
import { DashboardHeading, StatCard, StatusBadge } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { getProviderAppointments, getProviderEntity } from '../../utils/providerProfiles'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function DoctorDashboard() {
  const { profile } = useAuth()
  const entity = getProviderEntity(profile)
  const appointments = getProviderAppointments(profile).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const providerName = profile?.providerType === 'hospital' ? 'Hospital' : 'Provider'
  usePageTitle(`${providerName} dashboard`)
  return <div className="dashboard-page"><DashboardHeading title="Doctor Dashboard" description="Manage your professional profile, appointments, and patient consultations." action={entity ? <Link className="button button-outline button-small" to={profile.providerType === 'hospital' ? `/hospitals/${entity.id}` : `/doctors/${entity.id}`}>View public listing</Link> : null} />
    {profile?.status === 'pending' && <div className="approval-notice"><Clock3 size={18} /><div><strong>Your provider application is pending review</strong><p>Your profile is not shown in public search until an administrator approves it.</p></div><StatusBadge status="Pending" /></div>}
    {profile?.status === 'rejected' && <div className="approval-notice rejected"><Clock3 size={18} /><div><strong>Your application needs attention</strong><p>Contact the platform administrator to learn more.</p></div><StatusBadge status="Rejected" /></div>}
    <div className="stat-grid"><StatCard label="Appointments" value={appointments.length} icon={CalendarDays} detail="All time" /><StatCard label="Awaiting response" value={appointments.filter((item) => item.status === 'Pending').length} icon={Clock3} detail="Requests to review" /><StatCard label="Completed" value={appointments.filter((item) => item.status === 'Completed').length} icon={CheckCircle2} detail="Demo records" /><StatCard label="Consultation fee" value={formatCurrency(entity?.fee)} icon={Star} detail={entity?.specialization || 'Profile setup needed'} /></div>
    <div className="dashboard-two-column"><section className="dashboard-panel"><div className="panel-heading"><div><h2>Recent appointments</h2><p>Latest patient requests</p></div><Link to="/doctor/appointments">View all</Link></div>{appointments.length ? <div className="dashboard-list">{appointments.slice(0, 5).map((appointment) => <article className="list-row" key={appointment.id}><span className="list-icon"><CalendarDays size={17} /></span><div className="list-row-main"><strong>{appointment.patientInfo?.name || 'Patient'}</strong><small>{appointment.date} · {appointment.time}</small></div><StatusBadge status={appointment.status} /></article>)}</div> : <div className="dashboard-empty"><strong>No appointments yet</strong><p>Requests will appear here after a patient creates a demo booking.</p></div>}</section>
      <section className="dashboard-panel"><div className="panel-heading"><div><h2>Profile readiness</h2><p>Keep your public listing up to date</p></div></div><div className="provider-profile-summary"><span><MapPin size={16} />{entity?.location || 'Add your location'}</span><span><Star size={16} />{entity?.specialization || (profile?.providerType === 'hospital' ? `${entity?.departments?.length || 0} departments` : 'Add specialization')}</span><Link to="/doctor/profile">Manage profile →</Link></div></section></div>
  </div>
}
