import { useState } from 'react'
import { Package, ShoppingBag } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/useAuth'
import { getOrders, updateOrder } from '../../localStorage/orders'
import { logActivity } from '../../localStorage/activity'
import { getPharmacyEntity } from '../../utils/pharmacyProfiles'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

const TABS = ['All', 'New', 'Processing', 'Completed', 'Cancelled']
const ACTIONS = {
  New: [['Processing', 'Start processing'], ['Cancelled', 'Cancel']],
  Processing: [['Completed', 'Mark completed'], ['Cancelled', 'Cancel']],
}

export default function PharmacyOrders() {
  const { user, profile } = useAuth()
  const pharmacy = getPharmacyEntity(profile)
  const [filter, setFilter] = useState('All')
  const [version, setVersion] = useState(0)
  const orders = getOrders().filter((order) => order.pharmacyId === pharmacy?.id)
    .filter((order) => filter === 'All' || order.status === filter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('Order management')
  const changeStatus = (order, status, label) => {
    if (['Cancelled', 'Completed'].includes(status) && !window.confirm(`${label} this order?`)) return
    try {
      updateOrder(order.id, { status, updatedAt: new Date().toISOString() })
      logActivity(`Order ${status.toLowerCase()} by pharmacy`, user.uid)
      setVersion((value) => value + 1)
      toast.success(`Order marked ${status.toLowerCase()}.`)
    } catch (error) {
      toast.error(error.message || 'Unable to update order.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Order management" description="Process local demo orders and update their status." /><div className="filter-tabs">{TABS.map((tab) => <button className={filter === tab ? 'is-active' : ''} key={tab} onClick={() => setFilter(tab)}>{tab}</button>)}</div>{orders.length ? <div className="dashboard-list">{orders.map((order) => <article className="dashboard-panel order-card" key={order.id}><div className="order-card-heading"><span className="list-icon"><Package size={18} /></span><div><h2>{order.customer?.name || 'Customer'}</h2><small>Order {order.id} · {new Date(order.createdAt).toLocaleDateString()}</small></div><StatusBadge status={order.status} /></div><div className="order-card-summary"><span>{order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} items · {order.customer?.phone || 'No phone'}</span><strong>{formatCurrency(order.total)}</strong></div><div className="order-details"><p>Address: {order.customer?.address || 'Not provided'}</p><ul>{order.items?.map((item) => <li key={item.medicineId}>{item.name} × {item.quantity}{item.prescriptionRequired && <span className="prescription-tag">Prescription required · demo only</span>}</li>)}</ul>{order.prescriptionReview && <p>Demo prescription review status: <strong>{order.prescriptionReview}</strong></p>}<div className="form-actions">{(ACTIONS[order.status] || []).map(([status, label]) => <button className={`button ${status === 'Processing' ? 'button-primary' : 'button-outline'} button-small`} key={status} onClick={() => changeStatus(order, status, label)}>{label}</button>)}</div></div></article>)}</div> : <div className="dashboard-panel"><EmptyState title={`No ${filter === 'All' ? '' : `${filter.toLowerCase()} `}orders`} message="Orders for this pharmacy will appear here after a demo checkout." /><ShoppingBag size={18} className="muted-icon" /></div>}</div>
}
