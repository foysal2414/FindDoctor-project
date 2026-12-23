import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { getOrders } from '../../localStorage/orders'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function MyOrders() {
  const { user } = useAuth()
  const [selected, setSelected] = useState(null)
  const orders = getOrders().filter((item) => item.userUid === user?.uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('Medicine orders')
  return <div className="dashboard-page"><DashboardHeading title="My medicine orders" description="Track demo order status and review order details." />{orders.length ? <div className="dashboard-list">{orders.map((order) => <article className="dashboard-panel order-card" key={order.id}><div className="order-card-heading"><span className="list-icon"><Package size={18} /></span><div><h2>{order.pharmacyName}</h2><small>Order {order.id} · {new Date(order.createdAt).toLocaleDateString()}</small></div><StatusBadge status={order.status} /></div><div className="order-card-summary"><span>{order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} items</span><strong>{formatCurrency(order.total)}</strong><button className="button button-outline button-small" onClick={() => setSelected(selected === order.id ? null : order.id)}>{selected === order.id ? 'Hide details' : 'View details'}</button></div>{selected === order.id && <div className="order-details"><ul>{order.items?.map((item) => <li key={item.medicineId}>{item.name} × {item.quantity}{item.prescriptionRequired && <span className="prescription-tag">Prescription required · demo only</span>}</li>)}</ul><p>Delivery to: {order.customer?.address || 'Address not provided'}</p><p>Phone: {order.customer?.phone || 'Not provided'}</p><p>Status updates in this demo are local to this browser. Orders are not fulfilled.</p></div>}</article>)}</div> : <div className="dashboard-panel"><EmptyState title="No orders yet" message="Medicine orders you place will appear here." /><Link className="button button-primary" to="/medicines"><ShoppingBag size={15} /> Browse medicines</Link></div>}</div>
}
