import { Star } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { getReviews } from '../../localStorage/reviews'
import { getProviderEntity } from '../../utils/providerProfiles'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { usePageTitle } from '../../utils/pageTitle'

export default function ProviderReviews() {
  const { profile } = useAuth()
  const entity = getProviderEntity(profile)
  const reviews = getReviews().filter((review) => review.doctorId === entity?.id)
  usePageTitle('Patient reviews')
  return <div className="dashboard-page"><DashboardHeading title="Patient reviews" description="Reviews saved by users for your listed provider profile." />{reviews.length ? <div className="review-list provider-review-list">{reviews.map((review) => <article className="dashboard-panel" key={review.id}><div className="review-list-title"><div><strong>{review.providerName}</strong><span className="review-stars">{Array.from({ length: review.rating }, (_, index) => <Star size={12} fill="currentColor" key={index} />)}</span></div><small>{new Date(review.createdAt).toLocaleDateString()}</small></div><p>{review.comment}</p></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No reviews yet" message="Patient reviews will be visible here when saved in this demo." /></div>}</div>
}
