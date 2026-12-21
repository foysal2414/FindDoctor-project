import { Link } from 'react-router-dom'
import { MapPin, Store, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth'
import { getPharmacies } from '../../localStorage/pharmacies'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { usePageTitle } from '../../utils/pageTitle'

export default function SavedPharmacies() {
  const { profile, updateProfile } = useAuth()
  const ids = profile?.savedPharmacies || []
  const pharmacies = getPharmacies().filter((pharmacy) => ids.includes(pharmacy.id))
  usePageTitle('Saved pharmacies')
  const remove = (id) => {
    try {
      updateProfile({ savedPharmacies: ids.filter((savedId) => savedId !== id) })
      toast.success('Removed from saved pharmacies.')
    } catch (error) {
      toast.error(error.message || 'Unable to update saved pharmacies.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Saved pharmacies" description="Your bookmarked local pharmacy listings." />{pharmacies.length ? <div className="saved-grid">{pharmacies.map((pharmacy) => <article className="saved-card" key={pharmacy.id}><img src={pharmacy.image} alt="" /><div><h2>{pharmacy.name}</h2><small><MapPin size={13} /> {pharmacy.location}</small><div><Link to={`/pharmacies/${pharmacy.id}`} className="button button-primary button-small">View listing</Link><button className="remove-saved" aria-label="Remove pharmacy" onClick={() => remove(pharmacy.id)}><Trash2 size={15} /></button></div></div></article>)}</div> : <div className="dashboard-panel"><EmptyState title="No saved pharmacies" message="Save a pharmacy listing to find it again quickly." /><Link className="button button-primary" to="/pharmacies"><Store size={15} /> Explore pharmacies</Link></div>}</div>
}
