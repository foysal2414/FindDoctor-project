import { Activity, CalendarDays, Pill, ShoppingBag, Store, Users, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardHeading, StatCard, StatusBadge } from '../../components/DashboardWidgets'
import { getUsers } from '../../localStorage/users'
import { getDoctors } from '../../localStorage/doctors'
import { getHospitals } from '../../localStorage/hospitals'
import { getPharmacies } from '../../localStorage/pharmacies'
import { getAppointments } from '../../localStorage/appointments'
import { getOrders } from '../../localStorage/orders'
import { getActivity } from '../../localStorage/activity'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function AdminDashboard() {
  const users = getUsers()
  const doctors = getDoctors()
  const hospitals = getHospitals()
  const pharmacies = getPharmacies()
  const appointments = getAppointments().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const orders = getOrders().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const activities = getActivity().slice(-5).reverse()
  usePageTitle('Admin dashboard')
  return <div className="dashboard-page"><DashboardHeading title="Super Admin Dashboard" description="Manage and oversee the CarePoint healthcare platform." />
    <div className="stat-grid"><StatCard label="Registered accounts" value={users.length} icon={Users} detail="Stored in this browser" /><StatCard label="Doctors & hospitals" value={doctors.length + hospitals.length} icon={UserRound} detail={`${doctors.filter((item) => item.status === 'pending').length + hospitals.filter((item) => item.status === 'pending').length} pending`} /><StatCard label="Pharmacies" value={pharmacies.length} icon={Store} detail={`${pharmacies.filter((item) => item.status === 'pending').length} pending`} /><StatCard label="Appointments" value={appointments.length} icon={CalendarDays} detail="All demo statuses" /></div>
    <div className="admin-quick-stats"><div><ShoppingBag size={18} /><span>Orders</span><strong>{orders.length}</strong><small>Demo only</small></div><div><Pill size={18} /><span>Medicine orders value</span><strong>{formatCurrency(orders.reduce((sum, order) => sum + Number(order.total || 0), 0))}</strong><small>Local totals, not payments</small></div><div><Activity size={18} /><span>Activity entries</span><strong>{getActivity().length}</strong><small>Browser storage only</small></div></div>
    <div className="dashboard-two-column"><section className="dashboard-panel"><div className="panel-heading"><div><h2>Recent appointments</h2><p>Latest local records</p></div><Link to="/admin/appointments">Manage</Link></div>{appointments.length ? <div className="dashboard-list">{appointments.slice(0, 5).map((appointment) => <article className="list-row" key={appointment.id}><span className="list-icon"><CalendarDays size={16} /></span><div className="list-row-main"><strong>{appointment.doctorName}</strong><small>{appointment.date} · {appointment.patientInfo?.name || 'Patient'}</small></div><StatusBadge status={appointment.status} /></article>)}</div> : <div className="dashboard-empty"><strong>No appointments yet</strong><p>Appointment requests will appear here.</p></div>}</section>
      <section className="dashboard-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest platform actions stored locally</p></div><Link to="/admin/activity">View log</Link></div>{activities.length ? <div className="activity-list">{activities.map((item) => <article key={item.id}><span className="activity-dot" /><div><strong>{item.action}</strong><small>{new Date(item.createdAt).toLocaleString()}</small></div></article>)}</div> : <div className="dashboard-empty"><strong>No recent activity</strong><p>Registration and demo actions will be listed here.</p></div>}</section></div>
    <p className="demo-disclaimer">This admin dashboard uses browser-local data only. It is not a secure control plane and does not provide production authorization.</p>
  </div>
}
