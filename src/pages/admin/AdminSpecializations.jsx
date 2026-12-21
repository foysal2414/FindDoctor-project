import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { readCollection, writeCollection } from '../../localStorage/storage'
import seededSpecializations from '../../data/specializations.json'
import { usePageTitle } from '../../utils/pageTitle'

function getItems() {
  const items = readCollection('specializations', seededSpecializations)
    .map((item) => ({ ...item, id: item.id || item.name }))
  if (items.some((item, index) => !readCollection('specializations', seededSpecializations)[index]?.id)) {
    writeCollection('specializations', items)
  }
  return items
}

export default function AdminSpecializations() {
  const [items, setItems] = useState(getItems)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editing, setEditing] = useState(null)
  usePageTitle('Specializations')
  const reset = () => { setEditing(null); setName(''); setDescription('') }
  const save = (event) => {
    event.preventDefault()
    if (items.some((item) => item.name.toLowerCase() === name.trim().toLowerCase() && item.id !== editing)) {
      toast.error('That specialization already exists.')
      return
    }
    const next = editing
      ? items.map((item) => item.id === editing ? { ...item, name: name.trim(), description: description.trim() } : item)
      : [...items, { id: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: name.trim(), description: description.trim() }]
    try {
      writeCollection('specializations', next)
      setItems(next)
      reset()
      toast.success('Specializations updated.')
    } catch (error) {
      toast.error(error.message || 'Unable to save specialization.')
    }
  }
  const remove = (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    try {
      const next = items.filter((record) => record.id !== item.id)
      writeCollection('specializations', next)
      setItems(next)
      toast.success('Specialization deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete specialization.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Specializations" description="Manage specialties used in public search and provider profiles." /><div className="dashboard-two-column"><form className="dashboard-panel dashboard-form single-column" onSubmit={save}><h2>{editing ? 'Edit specialization' : 'Add specialization'}</h2><label>Name<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Description<input value={description} onChange={(event) => setDescription(event.target.value)} /></label><div className="form-actions"><button className="button button-primary"><Plus size={14} /> {editing ? 'Save changes' : 'Add'}</button>{editing && <button className="button button-outline" type="button" onClick={reset}>Cancel</button>}</div></form><section className="dashboard-panel"><h2>Specializations ({items.length})</h2><div className="admin-entity-list">{items.map((item) => <article key={item.id}><div><strong>{item.name}</strong><small>{item.description}</small></div><button className="remove-saved" aria-label="Edit" onClick={() => { setEditing(item.id); setName(item.name); setDescription(item.description || '') }}><Pencil size={14} /></button><button className="remove-saved" aria-label="Delete" onClick={() => remove(item)}><Trash2 size={14} /></button></article>)}</div></section></div></div>
}
