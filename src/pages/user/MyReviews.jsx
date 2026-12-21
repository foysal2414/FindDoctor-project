import { useState } from 'react'
import { Star, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth'
import { getReviews, saveReview, updateReview, deleteReview } from '../../localStorage/reviews'
import { getDoctors } from '../../localStorage/doctors'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { usePageTitle } from '../../utils/pageTitle'

export default function MyReviews() {
  const { user } = useAuth()
  const [version, setVersion] = useState(0)
  const [editing, setEditing] = useState(null)
  const [doctorId, setDoctorId] = useState('')
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const reviews = getReviews().filter((review) => review.userUid === user?.uid)
  const doctors = getDoctors().filter((doctor) => doctor.status === 'approved')
  usePageTitle('My reviews')

  const reset = () => {
    setEditing(null)
    setDoctorId('')
    setRating('5')
    setComment('')
  }
  const submit = (event) => {
    event.preventDefault()
    try {
      const doctor = doctors.find((item) => item.id === doctorId)
      if (!doctor) throw new Error('Choose a doctor to review.')
      const existing = reviews.find((review) => review.doctorId === doctorId && review.id !== editing)
      if (existing) throw new Error('You already reviewed this provider. Edit your existing review instead.')
      const data = { userUid: user.uid, doctorId, providerName: doctor.name, rating: Number(rating), comment: comment.trim(), createdAt: new Date().toISOString() }
      if (editing) updateReview(editing, data)
      else saveReview(data)
      setVersion((value) => value + 1)
      reset()
      toast.success(editing ? 'Review updated.' : 'Review saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to save review.')
    }
  }
  const edit = (review) => {
    setEditing(review.id)
    setDoctorId(review.doctorId)
    setRating(String(review.rating))
    setComment(review.comment)
  }
  const remove = (review) => {
    if (!window.confirm('Delete this review?')) return
    try {
      deleteReview(review.id)
      setVersion((value) => value + 1)
      if (editing === review.id) reset()
      toast.success('Review deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete review.')
    }
  }
  const refreshKey = version

  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="My reviews" description="Share or update your experience with listed providers." /><div className="dashboard-two-column review-layout"><section className="dashboard-panel"><h2>{editing ? 'Edit your review' : 'Write a review'}</h2><form className="dashboard-form single-column" onSubmit={submit}><label>Doctor<select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required><option value="">Choose a provider</option>{doctors.map((doctor) => <option value={doctor.id} key={doctor.id}>{doctor.name} — {doctor.specialization}</option>)}</select></label><label>Rating<select value={rating} onChange={(event) => setRating(event.target.value)}>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value > 1 ? 's' : ''}</option>)}</select></label><label>Review<textarea rows="5" minLength="8" maxLength="500" value={comment} onChange={(event) => setComment(event.target.value)} required placeholder="Share a respectful, helpful note." /></label><div className="form-actions"><button className="button button-primary">{editing ? 'Update review' : 'Submit review'}</button>{editing && <button className="button button-outline" type="button" onClick={reset}>Cancel edit</button>}</div><p className="field-note">Reviews are a demo feature and do not represent verified medical outcomes.</p></form></section><section className="dashboard-panel"><div className="panel-heading"><div><h2>Your reviews</h2><p>{reviews.length} saved review{reviews.length === 1 ? '' : 's'}</p></div></div>{reviews.length ? <div className="review-list">{reviews.map((review) => <article key={review.id}><div className="review-list-title"><div><strong>{review.providerName}</strong><span className="review-stars">{Array.from({ length: review.rating }, (_, index) => <Star size={12} fill="currentColor" key={index} />)}</span></div><div><button className="button button-text button-small" onClick={() => edit(review)}>Edit</button><button className="remove-saved" aria-label="Delete review" onClick={() => remove(review)}><Trash2 size={15} /></button></div></div><p>{review.comment}</p></article>)}</div> : <div className="dashboard-empty"><strong>No reviews yet</strong><p>Your provider reviews will show here.</p></div>}</section></div></div>
}
