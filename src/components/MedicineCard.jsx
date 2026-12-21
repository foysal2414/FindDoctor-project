import { Link } from 'react-router-dom'
import { Pill, Plus } from 'lucide-react'
import { toast } from 'react-toastify'
import { useCart } from '../context/useCart'
import { formatCurrency } from '../utils/currency'

export default function MedicineCard({ medicine }) {
  const { addItem } = useCart()
  const addToCart = () => {
    if (medicine.stock < 1 || !medicine.availability) {
      toast.error('This medicine is currently unavailable.')
      return
    }
    addItem(medicine)
    toast.success(`${medicine.name} added to your cart.`)
  }

  return (
    <article className="medicine-card">
      <Link to={`/medicines/${medicine.id}`} className="medicine-card-image">
        {medicine.image ? <img src={medicine.image} alt="" loading="lazy" /> : <Pill size={36} />}
      </Link>
      <div className="medicine-card-content">
        <span className="medicine-category">{medicine.category}</span>
        <Link to={`/medicines/${medicine.id}`}><h3>{medicine.name}</h3></Link>
        <p>{medicine.generic}</p>
        {medicine.prescriptionRequired && <span className="prescription-tag">Prescription required</span>}
        <div className="medicine-card-bottom"><strong>{formatCurrency(medicine.price)}</strong><button className="icon-button" type="button" aria-label={`Add ${medicine.name} to cart`} onClick={addToCart}><Plus size={18} /></button></div>
      </div>
    </article>
  )
}
