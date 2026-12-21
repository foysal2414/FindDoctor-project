import { Link, useParams } from 'react-router-dom'
import { MapPin, Pill, ShoppingBag } from 'lucide-react'
import { toast } from 'react-toastify'
import EmptyState from '../../components/EmptyState'
import { useCart } from '../../context/useCart'
import { getMedicine } from '../../localStorage/medicines'
import { getPharmacy } from '../../localStorage/pharmacies'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function MedicineDetails() {
  const { id } = useParams()
  const medicine = getMedicine(id)
  const pharmacy = medicine?.pharmacyId ? getPharmacy(medicine.pharmacyId) : null
  const { addItem } = useCart()
  usePageTitle(medicine?.name || 'Medicine details')
  if (!medicine) return <div className="content-page"><EmptyState title="Medicine not found" message="This product may no longer be listed." /><Link className="button button-primary" to="/medicines">Browse medicines</Link></div>
  const add = () => {
    if (!medicine.availability || medicine.stock < 1) return toast.error('This medicine is currently unavailable.')
    addItem(medicine)
    toast.success(`${medicine.name} added to your cart.`)
  }
  return <div className="content-page"><div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/medicines">Medicines</Link><span>/</span><span>{medicine.name}</span></div><section className="medicine-detail"><div className="medicine-detail-image">{medicine.image ? <img src={medicine.image} alt={medicine.name} /> : <Pill size={54} />}</div><div><span className="eyebrow">{medicine.category}</span><h1>{medicine.name}</h1><p className="medicine-generic">Generic: {medicine.generic}</p><p>Manufacturer: {medicine.manufacturer || 'Not listed'}</p>{medicine.prescriptionRequired && <span className="prescription-tag">Prescription required</span>}<p className="medicine-price">{formatCurrency(medicine.price)}</p><p>{medicine.availability && medicine.stock > 0 ? `${medicine.stock} listed in demo stock` : 'Currently unavailable'}</p>{pharmacy && <Link className="pharmacy-inline-link" to={`/pharmacies/${pharmacy.id}`}><MapPin size={15} /> Listed by {pharmacy.name}</Link>}<button className="button button-primary medicine-add-button" onClick={add} disabled={!medicine.availability || medicine.stock < 1}><ShoppingBag size={16} /> Add to cart</button><p className="demo-disclaimer">Product listings are not a recommendation. Prescription review and ordering shown here are demo workflows only.</p></div></section></div>
}
