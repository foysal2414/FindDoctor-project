import { useState } from 'react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { getPharmacyEntity, savePharmacyEntity } from '../../utils/pharmacyProfiles'
import { usePageTitle } from '../../utils/pageTitle'

export default function PharmacyProfile() {
  const { profile, updateProfile } = useAuth()
  const pharmacy = getPharmacyEntity(profile)
  const [name, setName] = useState(pharmacy?.name || profile?.name || '')
  const [description, setDescription] = useState(pharmacy?.description || '')
  const [area, setArea] = useState(pharmacy?.area || '')
  const [city, setCity] = useState(pharmacy?.city || 'Dhaka')
  const [address, setAddress] = useState(pharmacy?.address || '')
  const [phone, setPhone] = useState(pharmacy?.phone || profile?.phone || '')
  const [lat, setLat] = useState(pharmacy?.lat || '')
  const [lng, setLng] = useState(pharmacy?.lng || '')
  usePageTitle('Pharmacy profile')
  const submit = (event) => {
    event.preventDefault()
    try {
      updateProfile({ name: name.trim(), phone: phone.trim(), location: `${area.trim()}, ${city.trim()}`.trim() })
      const record = savePharmacyEntity(profile, {
        name: name.trim(),
        description: description.trim(),
        area: area.trim(),
        city: city.trim(),
        address: address.trim(),
        phone: phone.trim(),
        location: [area.trim(), city.trim()].filter(Boolean).join(', '),
        lat: Number(lat) || undefined,
        lng: Number(lng) || undefined,
      })
      if (!profile.pharmacyId) updateProfile({ pharmacyId: record.id })
      toast.success('Pharmacy profile saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to save pharmacy profile.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Pharmacy profile" description="Keep your public pharmacy information current." action={<StatusBadge status={profile?.status || 'Pending'} />} /><div className="dashboard-panel form-panel"><form className="dashboard-form" onSubmit={submit}><label>Pharmacy name<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Contact phone<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required /></label><label>Area<input value={area} onChange={(event) => setArea(event.target.value)} required /></label><label>City<input value={city} onChange={(event) => setCity(event.target.value)} required /></label><label className="form-wide">Street address<textarea rows="2" value={address} onChange={(event) => setAddress(event.target.value)} required /></label><label>Latitude<input type="number" step="any" value={lat} onChange={(event) => setLat(event.target.value)} /></label><label>Longitude<input type="number" step="any" value={lng} onChange={(event) => setLng(event.target.value)} /></label><label className="form-wide">About your pharmacy<textarea rows="3" maxLength="500" value={description} onChange={(event) => setDescription(event.target.value)} /></label><div className="form-actions"><button className="button button-primary">Save profile</button></div></form><p className="demo-disclaimer">Listing approval and pharmacy verification are not real compliance or licensing checks.</p></div></div>
}
