import { useState } from 'react'
import { AlertTriangle, ClipboardCheck } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/useAuth'
import { getOrders, updateOrder } from '../../localStorage/orders'
import { getPharmacyEntity } from '../../utils/pharmacyProfiles'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function PrescriptionReview() {
  const { profile } = useAuth()
  const pharmacy = getPharmacyEntity(profile)
  const [version, setVersion] = useState(0)
  const orders = getOrders().filter((order) => order.pharmacyId === pharmacy?.id
    && order.items?.some((item) => item.prescriptionRequired))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  usePageTitle('Prescription review demo')
  const setReview = (order, status) => {
    if (!window.confirm(`Set this demo marker to "${status}"? No prescription is verified.`)) return
    try {
      updateOrder(order.id, { prescriptionReview: status, updatedAt: new Date().toISOString() })
      setVersion((value) => value + 1)
      toast.info('Demo marker updated. This does not constitute a real prescription review.')
    } catch (error) {
      toast.error(error.message || 'Unable to update demo review marker.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Prescription review" description="Illustrative order markers only. No documents are accepted or verified." /><div className="approval-notice"><AlertTriangle size={18} /><div><strong>Not a regulated workflow</strong><p>This page does not collect, verify or approve prescriptions and must not be used for real dispensing.</p></div></div>{orders.length ? <div className="dashboard-list">{orders.map((order) => <article className="dashboard-panel order-card" key={order.id}><div className="order-card-heading"><span className="list-icon"><ClipboardCheck size={18} /></span><div><h2>{order.customer?.name || 'Customer'}</h2><small>{order.items.filter((item) => item.prescriptionRequired).map((item) => item.name).join(', ')}</small></div><StatusBadge status={order.prescriptionReview || 'Pending'} /></div><div className="order-card-summary"><span>Order total</span><strong>{formatCurrency(order.total)}</strong></div><div className="form-actions"><button className="button button-outline button-small" onClick={() => setReview(order, 'Marked reviewed (demo)')}>Mark reviewed (demo)</button><button className="button button-outline button-small" onClick={() => setReview(order, 'Follow-up needed (demo)')}>Mark follow-up (demo)</button></div></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No flagged orders" message="Orders containing prescription-required items will appear here." /></div>}</div>
}
