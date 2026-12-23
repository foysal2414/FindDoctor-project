import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { saveMedicine } from '../../localStorage/medicines'
import { usePageTitle } from '../../utils/pageTitle'
import { getPharmacyEntity, savePharmacyEntity } from '../../utils/pharmacyProfiles'
import MedicineForm from './MedicineForm'

export default function AddMedicine() {
  const { profile, updateProfile } = useAuth()
  const navigate = useNavigate()
  usePageTitle('Add medicine')
  const submit = (values) => {
    try {
      let pharmacy = getPharmacyEntity(profile)
      if (!pharmacy) {
        pharmacy = savePharmacyEntity(profile, { name: profile.name, location: profile.location || '' })
        if (!profile.pharmacyId) updateProfile({ pharmacyId: pharmacy.id })
      }
      saveMedicine({ ...values, pharmacyId: pharmacy.id })
      toast.success('Medicine added to your inventory.')
      navigate('/pharmacy/medicines')
    } catch (error) {
      toast.error(error.message || 'Unable to add this medicine.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Add medicine" description="Create a product listing in your local demo inventory." /><div className="dashboard-panel form-panel"><MedicineForm submitLabel="Add medicine" onSubmit={submit} /></div></div>
}
