import { useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import MedicineForm from '../pharmacy/MedicineForm'
import { deleteMedicine, getMedicines, saveMedicine, updateMedicine } from '../../localStorage/medicines'
import { getPharmacies } from '../../localStorage/pharmacies'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function AdminMedicines() {
  const [query, setQuery] = useState('')
  const [version, setVersion] = useState(0)
  const [editing, setEditing] = useState(null)
  const [adding, setAdding] = useState(false)
  const [pharmacyId, setPharmacyId] = useState('')
  const pharmacies = getPharmacies()
  const medicines = getMedicines().filter((medicine) => `${medicine.name} ${medicine.generic} ${medicine.category}`.toLowerCase().includes(query.trim().toLowerCase()))
  usePageTitle('Medicine management')
  const addedOrUpdated = (medicine, data, isEdit) => {
    try {
      if (isEdit) updateMedicine(medicine.id, data)
      else saveMedicine({ ...data, pharmacyId: pharmacyId || pharmacies[0]?.id || 'unassigned' })
      setVersion((value) => value + 1)
      setEditing(null)
      setAdding(false)
      toast.success(isEdit ? 'Medicine updated.' : 'Medicine added.')
    } catch (error) {
      toast.error(error.message || 'Unable to save medicine.')
    }
  }
  const remove = (medicine) => {
    if (!window.confirm(`Delete "${medicine.name}" from the catalog?`)) return
    try {
      deleteMedicine(medicine.id)
      setVersion((value) => value + 1)
      toast.success('Medicine deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete medicine.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Medicine management" description="Manage product records in the local demo catalog." action={<button className="button button-primary button-small" onClick={() => { setAdding(!adding); setEditing(null) }}><Plus size={15} /> Add medicine</button>} />
    {adding && <section className="dashboard-panel form-panel"><div className="panel-heading"><div><h2>Add catalog item</h2><p>Choose an associated pharmacy for this listing.</p></div><button className="button button-text button-small" onClick={() => setAdding(false)}>Close</button></div><label className="admin-pharmacy-select">Associated pharmacy<select value={pharmacyId} onChange={(event) => setPharmacyId(event.target.value)}><option value="">Choose pharmacy</option>{pharmacies.map((pharmacy) => <option value={pharmacy.id} key={pharmacy.id}>{pharmacy.name}</option>)}</select></label><MedicineForm submitLabel="Add medicine" onSubmit={(values) => addedOrUpdated(null, values, false)} /></section>}
    {editing && <section className="dashboard-panel form-panel"><div className="panel-heading"><div><h2>Edit {editing.name}</h2><p>Change local catalog details.</p></div><button className="button button-text button-small" onClick={() => setEditing(null)}>Close</button></div><MedicineForm key={editing.id} initialData={editing} submitLabel="Save changes" onSubmit={(values) => addedOrUpdated(editing, values, true)} /></section>}
    <div className="admin-toolbar"><div className="directory-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search medicines" /></div><span>{medicines.length} items</span></div><div className="dashboard-panel inventory-panel"><div className="responsive-table"><table className="dashboard-table"><thead><tr><th>Medicine</th><th>Category</th><th>Pharmacy</th><th>Price</th><th>Stock</th><th>Rx flag</th><th>Actions</th></tr></thead><tbody>{medicines.map((medicine) => <tr key={medicine.id}><td><strong>{medicine.name}</strong><small>{medicine.generic}</small></td><td>{medicine.category}</td><td>{pharmacies.find((item) => item.id === medicine.pharmacyId)?.name || 'Unassigned'}</td><td>{formatCurrency(medicine.price)}</td><td>{medicine.stock}</td><td>{medicine.prescriptionRequired ? 'Required' : 'Not required'}</td><td><div className="table-actions"><button className="icon-action" aria-label="Edit medicine" onClick={() => { setEditing(medicine); setAdding(false) }}><Pencil size={14} /></button><button className="icon-action danger" aria-label="Delete medicine" onClick={() => remove(medicine)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div></div><p className="demo-disclaimer">Product records and prescription flags are illustrative only.</p>
  </div>
}
