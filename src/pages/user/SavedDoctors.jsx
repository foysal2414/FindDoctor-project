import { Link } from 'react-router-dom'
import { Heart, MapPin, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth'
import { getDoctors } from '../../localStorage/doctors'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { usePageTitle } from '../../utils/pageTitle'

export default function SavedDoctors() {
  const { profile, updateProfile } = useAuth()
  const ids = profile?.savedDoctors || []
  const doctors = getDoctors().filter((doctor) => ids.includes(doctor.id))
  usePageTitle('Saved doctors')
  const remove = (id) => {
    try {
      updateProfile({ savedDoctors: ids.filter((savedId) => savedId !== id) })
      toast.success('Removed from saved doctors.')
    } catch (error) {
      toast.error(error.message || 'Unable to update saved doctors.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Saved doctors" description="Your bookmarked provider profiles." />{doctors.length ? <div className="saved-grid">{doctors.map((doctor) => <article className="saved-card" key={doctor.id}><img src={doctor.image} alt="" /><div><h2>{doctor.name}</h2><span>{doctor.specialization}</span><small><MapPin size={13} /> {doctor.location}</small><div><Link to={`/doctors/${doctor.id}`} className="button button-primary button-small">View profile</Link><button className="remove-saved" aria-label="Remove doctor" onClick={() => remove(doctor.id)}><Trash2 size={15} /></button></div></div></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No saved doctors" message="Open a doctor profile and save it for quick access." /><Link className="button button-primary" to="/doctors"><Heart size={15} /> Explore doctors</Link></div>}</div>
}
