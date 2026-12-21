import { useState } from 'react'
import { Search, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { deleteOrder, getOrders, updateOrder } from '../../localStorage/orders'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

const STATUSES = ['New', 'Processing', 'Completed', 'Cancelled']

export default function AdminOrders() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [version, setVersion] = useState(0)
  const orders = getOrders().filter((order) => `${order.id} ${order.customer?.name} ${order.pharmacyName}`.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((order) => filter === 'All' || order.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('Order management')
  const change = (order, status) => {
    try {
      updateOrder(order.id, { status })
      setVersion((value) => value + 1)
      toast.success(`Order marked ${status.toLowerCase()}.`)
    } catch (error) {
      toast.error(error.message || 'Unable to update order.')
    }
  }
  const remove = (order) => {
    if (!window.confirm('Delete this order from local demo storage?')) return
    try {
      deleteOrder(order.id)
      setVersion((value) => value + 1)
      toast.success('Order deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete order.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Orders" description="Review local demo orders. No payments or fulfilment are processed." /><div className="admin-toolbar"><div className="directory-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, customer or pharmacy" /></div><select aria-label="Filter orders" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select><span>{orders.length} orders</span></div>{orders.length ? <div className="dashboard-list">{orders.map((order) => <article className="dashboard-panel order-card" key={order.id}><div className="order-card-heading"><div><h2>{order.pharmacyName} · {order.customer?.name}</h2><small>{order.id} · {new Date(order.createdAt).toLocaleString()}</small></div><StatusBadge status={order.status} /></div><div className="order-card-summary"><span>{order.items?.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</span><strong>{formatCurrency(order.total)}</strong></div><div className="form-actions"><label className="inline-select">Status<select value={order.status} onChange={(event) => change(order, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label><button className="icon-action danger" aria-label="Delete order" onClick={() => remove(order)}><Trash2 size={14} /></button></div>{order.prescriptionReview && <p className="demo-disclaimer">Prescription marker: {order.prescriptionReview} (demo only)</p>}</article>)}</div> : <div className="dashboard-panel"><EmptyState title="No orders found" message="Orders will appear here after local demo checkout." /></div>}</div>
}
