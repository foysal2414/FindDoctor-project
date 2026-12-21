import { useState } from 'react'
import { Flag, Star, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { deleteReview, getReviews, updateReview } from '../../localStorage/reviews'
import { usePageTitle } from '../../utils/pageTitle'

export default function AdminReviews() {
  const [filter, setFilter] = useState('All')
  const [version, setVersion] = useState(0)
  const reviews = getReviews().filter((review) => filter === 'All' || (filter === 'Reported' ? review.reported : !review.reported))
  usePageTitle('Reviews')
  const flag = (review) => {
    try {
      updateReview(review.id, { reported: !review.reported })
      setVersion((value) => value + 1)
      toast.success(review.reported ? 'Report flag cleared.' : 'Review marked reported.')
    } catch (error) {
      toast.error(error.message || 'Unable to update review.')
    }
  }
  const remove = (review) => {
    if (!window.confirm('Remove this review from the local demo?')) return
    try {
      deleteReview(review.id)
      setVersion((value) => value + 1)
      toast.success('Review removed.')
    } catch (error) {
      toast.error(error.message || 'Unable to remove review.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Reviews" description="Moderate user-submitted demo reviews." /><div className="admin-toolbar"><select aria-label="Review filter" value={filter} onChange={(event) => setFilter(event.target.value)}>{['All', 'Reported', 'Unreported'].map((value) => <option key={value}>{value}</option>)}</select><span>{reviews.length} reviews</span></div>{reviews.length ? <div className="review-list provider-review-list">{reviews.map((review) => <article className="dashboard-panel" key={review.id}><div className="review-list-title"><div><strong>{review.providerName || review.pharmacyName || 'Provider'}</strong><span className="review-stars">{Array.from({ length: review.rating }, (_, index) => <Star size={12} fill="currentColor" key={index} />)}</span></div><div>{review.reported && <span className="status-badge status-rejected">Reported</span>}<button className="icon-action" onClick={() => flag(review)}><Flag size={14} /> {review.reported ? 'Clear' : 'Flag'}</button><button className="icon-action danger" aria-label="Remove review" onClick={() => remove(review)}><Trash2 size={14} /></button></div></div><p>{review.comment}</p><small className="review-owner">{review.userUid} · {new Date(review.createdAt).toLocaleDateString()}</small></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No reviews" message="User reviews will be listed here." /></div>}</div>
}
