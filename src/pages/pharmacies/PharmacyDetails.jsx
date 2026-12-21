import { Link, useNavigate, useParams } from 'react-router-dom'
import { Heart, MapPin, Star } from 'lucide-react'
import { toast } from 'react-toastify'
import EmptyState from '../../components/EmptyState'
import MedicineCard from '../../components/MedicineCard'
import { useAuth } from '../../context/useAuth'
import { getMedicines } from '../../localStorage/medicines'
import { getPharmacy } from '../../localStorage/pharmacies'
import { usePageTitle } from '../../utils/pageTitle'

export default function PharmacyDetails() {
  const { id } = useParams()
  const pharmacy = getPharmacy(id)
  const medicines = getMedicines().filter((medicine) => medicine.pharmacyId === id && medicine.availability)
  const { user, profile, updateProfile } = useAuth()
  const navigate = useNavigate()
  usePageTitle(pharmacy?.name || 'Pharmacy details')
  if (!pharmacy || pharmacy.status !== 'approved') return <div className="content-page"><EmptyState title="Pharmacy not found" message="This listing may no longer be available." /><Link className="button button-primary" to="/pharmacies">Browse pharmacies</Link></div>
  const isSaved = profile?.savedPharmacies?.includes(id)
  const toggleSaved = () => {
    if (!user) {
      navigate('/user/login', { state: { from: { pathname: `/pharmacies/${id}` } } })
      return
    }
    if (profile?.role !== 'user') return toast.error('Saving pharmacies is available from a patient account.')
    const savedPharmacies = profile.savedPharmacies || []
    try {
      updateProfile({ savedPharmacies: isSaved ? savedPharmacies.filter((savedId) => savedId !== id) : [...savedPharmacies, id] })
      toast.success(isSaved ? 'Removed from saved pharmacies.' : 'Pharmacy saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to update saved pharmacies.')
    }
  }
  return <div className="content-page"><div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/pharmacies">Pharmacies</Link><span>/</span><span>{pharmacy.name}</span></div><section className="place-detail"><img src={pharmacy.image} alt="" /><div><span className="eyebrow">Pharmacy listing</span><h1>{pharmacy.name}</h1><p><MapPin size={16} /> {pharmacy.location}</p><p><Star size={16} fill="currentColor" /> {pharmacy.rating} community rating</p><p>Estimated delivery: <strong>{pharmacy.delivery || 'Contact pharmacy'}</strong></p><button className="button button-outline" onClick={toggleSaved}><Heart size={15} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved pharmacy' : 'Save pharmacy'}</button><p className="demo-disclaimer">This is a demo listing. Ordering and prescription review are illustrative only.</p></div></section><div className="subsection-heading"><h2>Available medicines</h2><Link to="/medicines">Browse all medicines →</Link></div>{medicines.length ? <div className="medicine-grid">{medicines.map((medicine) => <MedicineCard medicine={medicine} key={medicine.id} />)}</div> : <EmptyState title="No products listed yet" message="Browse the medicine directory for other listings." />}</div>
}
