import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/useAuth'
import { getMedicine, updateMedicine } from '../../localStorage/medicines'
import { usePageTitle } from '../../utils/pageTitle'
import { getPharmacyEntity } from '../../utils/pharmacyProfiles'
import MedicineForm from './MedicineForm'

export default function EditMedicine() {
  const { id } = useParams()
  const { profile } = useAuth()
  const medicine = getMedicine(id)
  const pharmacy = getPharmacyEntity(profile)
  const navigate = useNavigate()
  usePageTitle('Edit medicine')
  const submit = (values) => {
    try {
      updateMedicine(id, values)
      toast.success('Medicine listing updated.')
      navigate('/pharmacy/medicines')
    } catch (error) {
      toast.error(error.message || 'Unable to update medicine.')
    }
  }
  if (!medicine || medicine.pharmacyId !== pharmacy?.id) return <div className="dashboard-page"><DashboardHeading title="Edit medicine" /><div className="dashboard-panel"><EmptyState title="Medicine listing not found" message="This item is not in your pharmacy inventory." /><Link className="button button-primary" to="/pharmacy/medicines">Back to inventory</Link></div></div>
  return <div className="dashboard-page"><DashboardHeading title="Edit medicine" description={`Update details for ${medicine.name}.`} /><div className="dashboard-panel form-panel"><MedicineForm key={medicine.id} initialData={medicine} submitLabel="Save changes" onSubmit={submit} /></div></div>
}
