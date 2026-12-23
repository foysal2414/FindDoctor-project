import { useState } from 'react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { getProviderEntity, saveProviderEntity } from '../../utils/providerProfiles'
import { usePageTitle } from '../../utils/pageTitle'

export default function ProviderProfile() {
  const { profile, updateProfile } = useAuth()
  const entity = getProviderEntity(profile)
  const isHospital = profile?.providerType === 'hospital'
  const [name, setName] = useState(entity?.name || profile?.name || '')
  const [description, setDescription] = useState(entity?.description || '')
  const [location, setLocation] = useState(entity?.location || profile?.location || '')
  const [phone, setPhone] = useState(entity?.phone || profile?.phone || '')
  const [lat, setLat] = useState(entity?.lat || '')
  const [lng, setLng] = useState(entity?.lng || '')
  const [departments, setDepartments] = useState((entity?.departments || []).join(', '))
  usePageTitle('Provider profile')
  const save = (event) => {
    event.preventDefault()
    try {
      updateProfile({ name: name.trim(), location: location.trim(), phone: phone.trim() })
      saveProviderEntity(profile, {
        name: name.trim(),
        description: description.trim(),
        location: location.trim(),
        phone: phone.trim(),
        lat: Number(lat) || undefined,
        lng: Number(lng) || undefined,
        ...(isHospital ? { departments: departments.split(',').map((item) => item.trim()).filter(Boolean) } : {}),
      })
      toast.success('Provider profile saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to save provider profile.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title={isHospital ? 'Hospital profile' : 'My profile'} description="Update the information shown on your provider listing." action={<StatusBadge status={profile?.status || 'Pending'} />} /><div className="dashboard-panel form-panel"><form className="dashboard-form" onSubmit={save}><label>{isHospital ? 'Hospital name' : 'Display name'}<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Contact phone<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></label><label className="form-wide">Description<textarea rows="4" maxLength="800" value={description} onChange={(event) => setDescription(event.target.value)} /></label><label>Location or area<input value={location} onChange={(event) => setLocation(event.target.value)} required /></label><label>Latitude<input type="number" step="any" value={lat} onChange={(event) => setLat(event.target.value)} /></label><label>Longitude<input type="number" step="any" value={lng} onChange={(event) => setLng(event.target.value)} /></label>{isHospital && <label className="form-wide">Departments (comma separated)<textarea rows="3" value={departments} onChange={(event) => setDepartments(event.target.value)} placeholder="Cardiology, Pediatrics, Diagnostics" /></label>}<div className="form-actions"><button className="button button-primary">Save profile</button></div></form><p className="demo-disclaimer">Provider changes are saved in this browser demo. Approval is not a real credential check.</p></div></div>
}
