import { Link } from 'react-router-dom'
import { CalendarDays, Clock3, Pill, ShoppingBag, Stethoscope } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { getAppointments } from '../../localStorage/appointments'
import { getOrders } from '../../localStorage/orders'
import { DashboardHeading, StatCard, StatusBadge } from '../../components/DashboardWidgets'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function UserDashboard() {
  const { user } = useAuth()
  const appointments = getAppointments().filter((item) => item.userUid === user?.uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const orders = getOrders().filter((item) => item.userUid === user?.uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('Patient dashboard')
  return <div className="dashboard-page"><DashboardHeading title="Patient Dashboard" description="Manage your healthcare journey, appointments, and orders." action={<Link className="button button-primary button-small" to="/doctors"><Stethoscope size={15} /> Find a doctor</Link>} />
    <div className="stat-grid"><StatCard label="Appointments" value={appointments.length} icon={CalendarDays} detail="All time" /><StatCard label="Upcoming" value={appointments.filter((item) => ['Pending', 'Confirmed'].includes(item.status)).length} icon={Clock3} detail="Pending or confirmed" /><StatCard label="Medicine orders" value={orders.length} icon={ShoppingBag} detail="All time" /><StatCard label="Order spend" value={formatCurrency(orders.reduce((sum, item) => sum + Number(item.total || 0), 0))} icon={Pill} detail="Demo total" /></div>
    <div className="dashboard-two-column"><section className="dashboard-panel"><div className="panel-heading"><div><h2>Recent appointments</h2><p>Your latest appointment requests</p></div><Link to="/user/appointments">View all</Link></div>{appointments.length ? <div className="dashboard-list">{appointments.slice(0, 4).map((appointment) => <article className="list-row" key={appointment.id}><span className="list-icon"><CalendarDays size={17} /></span><div className="list-row-main"><strong>{appointment.doctorName}</strong><small>{appointment.date} · {appointment.time}</small></div><StatusBadge status={appointment.status} /></article>)}</div> : <div className="dashboard-empty"><strong>No appointments yet</strong><p>Browse doctors to find a provider and request an appointment.</p><Link to="/doctors">Explore doctors →</Link></div>}</section>
      <section className="dashboard-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Your latest medicine orders</p></div><Link to="/user/orders">View all</Link></div>{orders.length ? <div className="dashboard-list">{orders.slice(0, 4).map((order) => <article className="list-row" key={order.id}><span className="list-icon"><ShoppingBag size={17} /></span><div className="list-row-main"><strong>{order.pharmacyName}</strong><small>{order.items?.length || 0} items · {formatCurrency(order.total)}</small></div><StatusBadge status={order.status} /></article>)}</div> : <div className="dashboard-empty"><strong>No orders yet</strong><p>Browse local medicine listings and add items to your cart.</p><Link to="/medicines">Browse medicines →</Link></div>}</section></div>
    <div className="dashboard-quick-links"><Link to="/user/profile"><span>01</span><strong>Update your profile</strong><small>Keep your contact details current</small></Link><Link to="/user/saved-doctors"><span>02</span><strong>Your saved doctors</strong><small>Quick access to providers you like</small></Link><Link to="/user/settings"><span>03</span><strong>Account settings</strong><small>Manage your demo preferences</small></Link></div>
  </div>
}
