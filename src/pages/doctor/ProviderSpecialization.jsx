import { useState } from 'react'
import { toast } from 'react-toastify'
import PageHeading from '../../components/PageHeading'
import specializations from '../../data/specializations.json'
import { useAuth } from '../../context/useAuth'
import { getProviderEntity, saveProviderEntity } from '../../utils/providerProfiles'
import { formatCurrency } from '../../utils/currency'
import { usePageTitle } from '../../utils/pageTitle'

export default function ProviderSpecialization() {
  const { profile, updateProfile } = useAuth()
  const entity = getProviderEntity(profile)
  const [specialization, setSpecialization] = useState(entity?.specialization || profile?.specialization || 'Medicine')
  const [experience, setExperience] = useState(entity?.experience || '')
  const [fee, setFee] = useState(entity?.fee || '')
  usePageTitle('My specialization')
  const save = (event) => {
    event.preventDefault()
    try {
      updateProfile({ specialization })
      saveProviderEntity(profile, { specialization, experience: Number(experience) || 0, fee: Number(fee) || 0 })
      toast.success('Provider details saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to save provider details.')
    }
  }
  return <div className="dashboard-page"><PageHeading eyebrow="Provider details" title={profile?.providerType === 'hospital' ? 'Departments' : 'My specialization'} description={profile?.providerType === 'hospital' ? 'Manage hospital departments on the profile page.' : 'Set your listed specialty, experience and consultation fee.'} />{profile?.providerType === 'hospital' ? <div className="dashboard-panel"><p>Hospital departments can be managed from the hospital profile page.</p></div> : <div className="dashboard-panel form-panel"><form className="dashboard-form single-column" onSubmit={save}><label>Specialization<select value={specialization} onChange={(event) => setSpecialization(event.target.value)}>{specializations.map((item) => <option key={item.name}>{item.name}</option>)}</select></label><label>Years of experience<input type="number" min="0" max="70" value={experience} onChange={(event) => setExperience(event.target.value)} required /></label><label>Consultation fee<input type="number" min="0" step="50" value={fee} onChange={(event) => setFee(event.target.value)} required /></label><p className="field-note">Listed fee: {formatCurrency(fee)}. These are demo profile details, not a medical services offer.</p><div className="form-actions"><button className="button button-primary">Save details</button></div></form></div>}</div>
}
