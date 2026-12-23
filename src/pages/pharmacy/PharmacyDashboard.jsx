import { Link } from 'react-router-dom'
import { AlertCircle, ClipboardList, Package, Pill, ShoppingBag } from 'lucide-react'
import { DashboardHeading, StatCard, StatusBadge } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { getPharmacyEntity } from '../../utils/pharmacyProfiles'
import { getMedicines } from '../../localStorage/medicines'
import { getOrders } from '../../localStorage/orders'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function PharmacyDashboard() {
  const { profile } = useAuth()
  const pharmacy = getPharmacyEntity(profile)
  const medicines = getMedicines().filter((medicine) => medicine.pharmacyId === pharmacy?.id)
  const orders = getOrders().filter((order) => order.pharmacyId === pharmacy?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const prescriptionCount = orders.filter((order) => order.items?.some((item) => item.prescriptionRequired)).length
  usePageTitle('Pharmacy dashboard')
  return <div className="dashboard-page"><DashboardHeading title="Pharmacy Dashboard" description="Manage your pharmacy, medicines, inventory, and customer orders." action={<Link className="button button-primary button-small" to="/pharmacy/medicines/add"><Pill size={15} /> Add medicine</Link>} />
    {profile?.status === 'pending' && <div className="approval-notice"><AlertCircle size={18} /><div><strong>Your pharmacy application is pending review</strong><p>Your listing will not be public until approved.</p></div><StatusBadge status="Pending" /></div>}
    <div className="stat-grid"><StatCard label="Products" value={medicines.length} icon={Pill} detail="Listed inventory" /><StatCard label="Low stock" value={medicines.filter((medicine) => Number(medicine.stock) < 10).length} icon={Package} detail="Fewer than 10 units" /><StatCard label="Orders" value={orders.length} icon={ShoppingBag} detail="All time" /><StatCard label="Prescription reviews" value={prescriptionCount} icon={ClipboardList} detail="Demo review queue" /></div>
    <div className="dashboard-two-column"><section className="dashboard-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Latest local demo orders</p></div><Link to="/pharmacy/orders">View all</Link></div>{orders.length ? <div className="dashboard-list">{orders.slice(0, 5).map((order) => <article className="list-row" key={order.id}><span className="list-icon"><ShoppingBag size={17} /></span><div className="list-row-main"><strong>{order.customer?.name || 'Customer'}</strong><small>{order.items?.length || 0} items · {formatCurrency(order.total)}</small></div><StatusBadge status={order.status} /></article>)}</div> : <div className="dashboard-empty"><strong>No orders yet</strong><p>Orders for your listing will appear here.</p><Link to="/pharmacy/medicines">Review inventory →</Link></div>}</section>
      <section className="dashboard-panel"><div className="panel-heading"><div><h2>Prescription-required orders</h2><p>Illustrative queue only</p></div><Link to="/pharmacy/prescriptions">Review queue</Link></div><div className="pharmacy-queue-summary"><ClipboardList size={23} /><strong>{prescriptionCount}</strong><span>orders with prescription-required products</span></div><p className="demo-disclaimer">No prescription documents are collected or validated in this demo.</p></section></div>
  </div>
}
