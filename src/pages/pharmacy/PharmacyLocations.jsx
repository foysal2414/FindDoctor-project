import { useState } from 'react'
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { createId } from '../../utils/id'
import { useAuth } from '../../context/useAuth'
import { getPharmacyEntity, savePharmacyEntity } from '../../utils/pharmacyProfiles'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { usePageTitle } from '../../utils/pageTitle'

export default function PharmacyLocations() {
  const { profile } = useAuth()
  const pharmacy = getPharmacyEntity(profile)
  const locations = pharmacy?.locations || []
  const [version, setVersion] = useState(0)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [area, setArea] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  usePageTitle('Pharmacy locations')
  const reset = () => { setEditing(null); setName(''); setAddress(''); setArea(''); setLat(''); setLng('') }
  const save = (event) => {
    event.preventDefault()
    try {
      const next = locations.map((location) => location.id === editing
        ? { ...location, name: name.trim(), address: address.trim(), area: area.trim(), lat: Number(lat) || undefined, lng: Number(lng) || undefined }
        : location)
      if (!editing) next.push({ id: createId('location'), name: name.trim(), address: address.trim(), area: area.trim(), lat: Number(lat) || undefined, lng: Number(lng) || undefined })
      savePharmacyEntity(profile, { locations: next })
      setVersion((value) => value + 1)
      reset()
      toast.success(editing ? 'Location updated.' : 'Location added.')
    } catch (error) {
      toast.error(error.message || 'Unable to save location.')
    }
  }
  const edit = (location) => { setEditing(location.id); setName(location.name); setAddress(location.address); setArea(location.area); setLat(location.lat || ''); setLng(location.lng || '') }
  const remove = (location) => {
    if (!window.confirm(`Delete "${location.name}"?`)) return
    try {
      savePharmacyEntity(profile, { locations: locations.filter((item) => item.id !== location.id) })
      setVersion((value) => value + 1)
      toast.success('Location removed.')
    } catch (error) {
      toast.error(error.message || 'Unable to remove location.')
    }
  }
  const currentLocations = getPharmacyEntity(profile)?.locations || locations
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Location management" description="Maintain one or more service addresses for your pharmacy." /><div className="dashboard-two-column provider-location-layout"><section className="dashboard-panel"><h2>{editing ? 'Edit location' : 'Add location'}</h2><form className="dashboard-form single-column" onSubmit={save}><label>Location name<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Street address<input value={address} onChange={(event) => setAddress(event.target.value)} required /></label><label>Area or city<input value={area} onChange={(event) => setArea(event.target.value)} required /></label><div className="schedule-hours"><label>Latitude<input type="number" step="any" value={lat} onChange={(event) => setLat(event.target.value)} /></label><label>Longitude<input type="number" step="any" value={lng} onChange={(event) => setLng(event.target.value)} /></label></div><div className="form-actions"><button className="button button-primary"><Plus size={15} /> {editing ? 'Update location' : 'Add location'}</button>{editing && <button className="button button-outline" type="button" onClick={reset}>Cancel</button>}</div></form></section><section className="dashboard-panel"><div className="panel-heading"><div><h2>Saved locations</h2><p>{currentLocations.length} location{currentLocations.length === 1 ? '' : 's'}</p></div></div>{currentLocations.length ? <div className="provider-location-list">{currentLocations.map((location) => <article key={location.id}><span className="list-icon"><MapPin size={16} /></span><div><strong>{location.name}</strong><small>{location.address}</small><small>{location.area}</small></div><button className="remove-saved" aria-label="Edit location" onClick={() => edit(location)}><Pencil size={14} /></button><button className="remove-saved" aria-label="Delete location" onClick={() => remove(location)}><Trash2 size={14} /></button></article>)}</div> : <EmptyState title="No additional locations" message="Add service addresses to manage multiple pharmacy areas." />}</section></div></div>
}
