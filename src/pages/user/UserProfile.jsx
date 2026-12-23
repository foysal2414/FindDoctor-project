import { useState } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { usePageTitle } from '../../utils/pageTitle'

export default function UserProfile() {
  const { profile, updateProfile } = useAuth()
  const [name, setName] = useState(profile?.name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [area, setArea] = useState(profile?.area || '')
  const [address, setAddress] = useState(profile?.address || '')
  usePageTitle('My profile')
  const submit = (event) => {
    event.preventDefault()
    try {
      updateProfile({ name: name.trim(), phone: phone.trim(), area: area.trim(), address: address.trim() })
      toast.success('Profile saved in this browser.')
    } catch (error) {
      toast.error(error.message || 'Unable to save profile.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="My profile" description="Manage the details associated with your patient account." /><div className="dashboard-panel form-panel"><form className="dashboard-form" onSubmit={submit}><label>Full name<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Email address<input value={profile?.email || ''} disabled /><small>Email is managed by your sign-in provider.</small></label><label>Phone number<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+880..." /></label><label>Area or city<input value={area} onChange={(event) => setArea(event.target.value)} placeholder="Dhanmondi, Dhaka" /></label><label className="form-wide">Address<textarea rows="3" value={address} onChange={(event) => setAddress(event.target.value)} maxLength="300" /></label><div className="form-actions"><button className="button button-primary">Save profile</button></div></form></div></div>
}
