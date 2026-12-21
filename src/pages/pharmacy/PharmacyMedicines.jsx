import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { deleteMedicine, getMedicines, updateMedicine } from '../../localStorage/medicines'
import { getPharmacyEntity } from '../../utils/pharmacyProfiles'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function PharmacyMedicines() {
  const { profile } = useAuth()
  const pharmacy = getPharmacyEntity(profile)
  const [query, setQuery] = useState('')
  const [version, setVersion] = useState(0)
  const medicines = getMedicines().filter((medicine) => medicine.pharmacyId === pharmacy?.id
    && `${medicine.name} ${medicine.generic} ${medicine.category}`.toLowerCase().includes(query.trim().toLowerCase()))
  usePageTitle('Medicine inventory')
  const changeStock = (medicine) => {
    const value = window.prompt(`Set stock quantity for ${medicine.name}:`, String(medicine.stock))
    if (value === null) return
    const stock = Number(value)
    if (!Number.isInteger(stock) || stock < 0) {
      toast.error('Stock must be a whole number greater than or equal to zero.')
      return
    }
    try {
      updateMedicine(medicine.id, { stock })
      setVersion((current) => current + 1)
      toast.success('Stock updated.')
    } catch (error) {
      toast.error(error.message || 'Unable to update stock.')
    }
  }
  const remove = (medicine) => {
    if (!window.confirm(`Delete "${medicine.name}" from your inventory?`)) return
    try {
      deleteMedicine(medicine.id)
      setVersion((current) => current + 1)
      toast.success('Medicine removed.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete medicine.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Medicine inventory" description="Search, edit and update stock for your local product listings." action={<Link className="button button-primary button-small" to="/pharmacy/medicines/add"><Plus size={15} /> Add medicine</Link>} /><div className="dashboard-panel inventory-panel"><div className="inventory-toolbar"><div className="directory-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory" /></div><span>{medicines.length} products</span></div>{medicines.length ? <div className="responsive-table"><table className="dashboard-table"><thead><tr><th>Medicine</th><th>Category</th><th>Price</th><th>Stock</th><th>Availability</th><th>Actions</th></tr></thead><tbody>{medicines.map((medicine) => <tr key={medicine.id}><td><strong>{medicine.name}</strong><small>{medicine.generic}{medicine.prescriptionRequired ? ' · Rx required' : ''}</small></td><td>{medicine.category}</td><td>{formatCurrency(medicine.price)}</td><td>{medicine.stock}</td><td><span className={`inventory-status ${medicine.availability && medicine.stock > 0 ? 'is-available' : ''}`}>{medicine.availability && medicine.stock > 0 ? 'Available' : 'Unavailable'}</span></td><td><div className="table-actions"><Link className="icon-action" aria-label="Edit medicine" to={`/pharmacy/medicines/edit/${medicine.id}`}><Pencil size={14} /></Link><button className="icon-action" onClick={() => changeStock(medicine)}>Stock</button><button className="icon-action danger" aria-label="Delete medicine" onClick={() => remove(medicine)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div> : <div className="dashboard-empty"><strong>No medicines in inventory</strong><p>Add a product to get started.</p><Link to="/pharmacy/medicines/add">Add medicine →</Link></div>}</div><p className="demo-disclaimer">Inventory changes are local demo data, not a real pharmacy stock or dispensing system.</p></div>
}
