import { useState } from 'react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { getDoctors } from '../../localStorage/doctors'
import { getHospitals } from '../../localStorage/hospitals'
import { getPharmacies } from '../../localStorage/pharmacies'
import { getMedicines } from '../../localStorage/medicines'
import seededSpecializations from '../../data/specializations.json'
import { readCollection } from '../../localStorage/storage'
import { getSettings, saveSettings } from '../../localStorage/settings'
import { usePageTitle } from '../../utils/pageTitle'

function ContentChoices({ label, records, selected, onChange, nameKey = 'name' }) {
  return <fieldset className="homepage-choice-set"><legend>{label}</legend>{records.map((record) => <label key={record.id || record.name}><input type="checkbox" checked={selected.includes(record.id || record.name)} onChange={() => onChange(record.id || record.name)} /><span>{record[nameKey]}</span></label>)}</fieldset>
}

export default function HomepageContent() {
  const settings = getSettings()
  const initial = settings.homepageContent || {}
  const [title, setTitle] = useState(initial.title || 'Find the care you deserve')
  const [description, setDescription] = useState(initial.description || 'Discover trusted doctors, nearby hospitals and local pharmacies — all in one place.')
  const [doctors, setDoctors] = useState(initial.doctors || [])
  const [hospitals, setHospitals] = useState(initial.hospitals || [])
  const [pharmacies, setPharmacies] = useState(initial.pharmacies || [])
  const [medicines, setMedicines] = useState(initial.medicines || [])
  const [specializations, setSpecializations] = useState(initial.specializations || [])
  usePageTitle('Homepage content')
  const toggle = (setter) => (value) => setter((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  const save = (event) => {
    event.preventDefault()
    try {
      saveSettings({ ...settings, homepageContent: { title: title.trim(), description: description.trim(), doctors, hospitals, pharmacies, medicines, specializations } })
      toast.success('Homepage content saved. Public homepage updates immediately.')
    } catch (error) {
      toast.error(error.message || 'Unable to save homepage content.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Homepage content" description="Choose featured items and update homepage copy." /><form className="dashboard-panel homepage-form" onSubmit={save}><div className="dashboard-form"><label className="form-wide">Hero title<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label><label className="form-wide">Hero description<textarea rows="2" value={description} onChange={(event) => setDescription(event.target.value)} required /></label></div><div className="homepage-choice-grid"><ContentChoices label="Featured doctors" records={getDoctors().filter((item) => item.status === 'approved')} selected={doctors} onChange={toggle(setDoctors)} /><ContentChoices label="Featured hospitals" records={getHospitals().filter((item) => item.status === 'approved')} selected={hospitals} onChange={toggle(setHospitals)} /><ContentChoices label="Featured pharmacies" records={getPharmacies().filter((item) => item.status === 'approved')} selected={pharmacies} onChange={toggle(setPharmacies)} /><ContentChoices label="Popular medicines" records={getMedicines().filter((item) => item.availability)} selected={medicines} onChange={toggle(setMedicines)} /><ContentChoices label="Specializations" records={readCollection('specializations', seededSpecializations)} selected={specializations} onChange={toggle(setSpecializations)} /></div><button className="button button-primary">Save homepage content</button></form></div>
}
