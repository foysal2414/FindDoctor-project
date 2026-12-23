import { useState } from 'react'
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { createId } from '../../utils/id'
import { useAuth } from '../../context/useAuth'
import { getProviderEntity, saveProviderEntity } from '../../utils/providerProfiles'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { usePageTitle } from '../../utils/pageTitle'

export default function ProviderLocations() {
  const { profile } = useAuth()
  const entity = getProviderEntity(profile)
  const isHospital = profile?.providerType === 'hospital'
  const field = isHospital ? 'locations' : 'chambers'
  const locations = entity?.[field] || []
  const [version, setVersion] = useState(0)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [contact, setContact] = useState('')
  usePageTitle('Chambers and locations')
  const reset = () => { setEditing(null); setName(''); setAddress(''); setContact('') }
  const save = (event) => {
    event.preventDefault()
    try {
      const next = locations.map((item) => item.id === editing ? { ...item, name: name.trim(), address: address.trim(), contact: contact.trim() } : item)
      if (!editing) next.push({ id: createId(isHospital ? 'location' : 'chamber'), name: name.trim(), address: address.trim(), contact: contact.trim(), slots: [] })
      saveProviderEntity(profile, { [field]: next })
      setVersion((value) => value + 1)
      reset()
      toast.success(editing ? 'Location updated.' : 'Location added.')
    } catch (error) {
      toast.error(error.message || 'Unable to save location.')
    }
  }
  const edit = (item) => { setEditing(item.id); setName(item.name); setAddress(item.address); setContact(item.contact || '') }
  const remove = (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    try {
      saveProviderEntity(profile, { [field]: locations.filter((record) => record.id !== item.id) })
      setVersion((value) => value + 1)
      toast.success('Location removed.')
    } catch (error) {
      toast.error(error.message || 'Unable to remove location.')
    }
  }
  const currentLocations = getProviderEntity(profile)?.[field] || locations
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title={isHospital ? 'Locations' : 'My chambers'} description="Add and maintain the places listed on your provider profile." /><div className="dashboard-two-column provider-location-layout"><section className="dashboard-panel"><h2>{editing ? 'Edit location' : 'Add a location'}</h2><form className="dashboard-form single-column" onSubmit={save}><label>{isHospital ? 'Location name' : 'Chamber name'}<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Address<input value={address} onChange={(event) => setAddress(event.target.value)} required /></label><label>Contact details<input value={contact} onChange={(event) => setContact(event.target.value)} /></label><div className="form-actions"><button className="button button-primary"><Plus size={15} /> {editing ? 'Update location' : 'Add location'}</button>{editing && <button className="button button-outline" type="button" onClick={reset}>Cancel</button>}</div></form></section><section className="dashboard-panel"><div className="panel-heading"><div><h2>Saved locations</h2><p>{currentLocations.length} location{currentLocations.length === 1 ? '' : 's'}</p></div></div>{currentLocations.length ? <div className="provider-location-list">{currentLocations.map((item) => <article key={item.id}><span className="list-icon"><MapPin size={16} /></span><div><strong>{item.name}</strong><small>{item.address}</small>{item.contact && <small>{item.contact}</small>}</div><button className="remove-saved" aria-label="Edit location" onClick={() => edit(item)}><Pencil size={14} /></button><button className="remove-saved" aria-label="Delete location" onClick={() => remove(item)}><Trash2 size={14} /></button></article>)}</div> : <EmptyState title="No locations added" message="Add your first chamber or practice location." />}</section></div></div>
}
