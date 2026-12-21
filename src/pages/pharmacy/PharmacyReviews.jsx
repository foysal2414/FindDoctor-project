import { Star } from 'lucide-react'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { getReviews } from '../../localStorage/reviews'
import { useAuth } from '../../context/useAuth'
import { getPharmacyEntity } from '../../utils/pharmacyProfiles'
import { usePageTitle } from '../../utils/pageTitle'

export default function PharmacyReviews() {
  const { profile } = useAuth()
  const pharmacy = getPharmacyEntity(profile)
  const reviews = getReviews().filter((review) => review.pharmacyId === pharmacy?.id)
  usePageTitle('Customer reviews')
  return <div className="dashboard-page"><DashboardHeading title="Customer reviews" description="Reviews associated with your pharmacy demo listing." />{reviews.length ? <div className="review-list provider-review-list">{reviews.map((review) => <article className="dashboard-panel" key={review.id}><div className="review-list-title"><div><strong>{review.customerName || 'Customer'}</strong><span className="review-stars">{Array.from({ length: review.rating }, (_, index) => <Star size={12} fill="currentColor" key={index} />)}</span></div><small>{new Date(review.createdAt).toLocaleDateString()}</small></div><p>{review.comment}</p></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No customer reviews" message="Customer reviews will appear here if created in the demo." /></div>}</div>
}
