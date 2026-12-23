import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { readCollection, writeCollection } from '../../localStorage/storage'
import symptomSeeds from '../../data/symptoms.json'
import seededSpecializations from '../../data/specializations.json'
import { usePageTitle } from '../../utils/pageTitle'

function getMappings() {
  return readCollection('symptoms', symptomSeeds).map((item) => ({ ...item, id: item.id || item.symptom }))
}

export default function AdminSymptoms() {
  const [items, setItems] = useState(getMappings)
  const [specialties] = useState(() => readCollection('specializations', seededSpecializations))
  const [symptom, setSymptom] = useState('')
  const [selected, setSelected] = useState([])
  const [editing, setEditing] = useState(null)
  usePageTitle('Symptom mappings')
  const reset = () => { setEditing(null); setSymptom(''); setSelected([]) }
  const save = (event) => {
    event.preventDefault()
    if (!selected.length) return toast.error('Choose at least one specialization.')
    if (items.some((item) => item.symptom.toLowerCase() === symptom.trim().toLowerCase() && item.id !== editing)) return toast.error('That symptom mapping already exists.')
    const next = editing
      ? items.map((item) => item.id === editing ? { ...item, symptom: symptom.trim().toLowerCase(), specializations: selected } : item)
      : [...items, { id: symptom.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'), symptom: symptom.trim().toLowerCase(), specializations: selected }]
    try {
      writeCollection('symptoms', next)
      setItems(next)
      reset()
      toast.success('Symptom mapping saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to save mapping.')
    }
  }
  const remove = (item) => {
    if (!window.confirm(`Delete symptom mapping for "${item.symptom}"?`)) return
    try {
      const next = items.filter((mapping) => mapping.id !== item.id)
      writeCollection('symptoms', next)
      setItems(next)
      toast.success('Symptom mapping deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete mapping.')
    }
  }
  const toggle = (name) => setSelected((current) => current.includes(name) ? current.filter((value) => value !== name) : [...current, name])
  return <div className="dashboard-page"><DashboardHeading title="Symptom mappings" description="Map a search phrase to relevant directory categories. This is not diagnosis or medical advice." /><div className="dashboard-two-column"><form className="dashboard-panel dashboard-form single-column" onSubmit={save}><h2>{editing ? 'Edit mapping' : 'Add mapping'}</h2><label>Symptom or search phrase<input value={symptom} onChange={(event) => setSymptom(event.target.value)} required /></label><fieldset className="mapping-options"><legend>Related specializations</legend>{specialties.map((item) => <label key={item.name}><input type="checkbox" checked={selected.includes(item.name)} onChange={() => toggle(item.name)} />{item.name}</label>)}</fieldset><div className="form-actions"><button className="button button-primary"><Plus size={14} /> Save mapping</button>{editing && <button className="button button-outline" type="button" onClick={reset}>Cancel</button>}</div></form><section className="dashboard-panel"><h2>Current mappings</h2><div className="admin-entity-list">{items.map((item) => <article key={item.id}><div><strong>{item.symptom}</strong><small>{item.specializations.join(' · ')}</small></div><button className="remove-saved" aria-label="Edit" onClick={() => { setEditing(item.id); setSymptom(item.symptom); setSelected(item.specializations) }}><Pencil size={14} /></button><button className="remove-saved" aria-label="Delete" onClick={() => remove(item)}><Trash2 size={14} /></button></article>)}</div></section></div></div>
}
