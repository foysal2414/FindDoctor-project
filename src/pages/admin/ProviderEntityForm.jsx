import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import EmptyState from '../../components/EmptyState'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import { getDoctor, saveDoctor, updateDoctor } from '../../localStorage/doctors'
import { getHospital, saveHospital, updateHospital } from '../../localStorage/hospitals'
import { getPharmacy, savePharmacy, updatePharmacy } from '../../localStorage/pharmacies'
import { getUsers, updateUser } from '../../localStorage/users'
import { saveProviderEntity } from '../../utils/providerProfiles'
import { savePharmacyEntity } from '../../utils/pharmacyProfiles'
import { usePageTitle } from '../../utils/pageTitle'

const storage = {
  doctor: { singular: 'doctor', get: getDoctor, save: saveDoctor, update: updateDoctor },
  hospital: { singular: 'hospital', get: getHospital, save: saveHospital, update: updateHospital },
  pharmacy: { singular: 'pharmacy', get: getPharmacy, save: savePharmacy, update: updatePharmacy },
}

export default function ProviderEntityForm({ entityType }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const existing = id ? storage[entityType].get(id) : null
  const account = id ? getUsers().find((user) => user.uid === id) : null
  const initialRecord = existing || account
  const isEdit = Boolean(id)
  const [name, setName] = useState(initialRecord?.name || '')
  const [location, setLocation] = useState(initialRecord?.location || '')
  const [phone, setPhone] = useState(initialRecord?.phone || '')
  const [specialization, setSpecialization] = useState(initialRecord?.specialization || 'Medicine')
  const [experience, setExperience] = useState(initialRecord?.experience || 0)
  const [fee, setFee] = useState(initialRecord?.fee || 0)
  const [departments, setDepartments] = useState((initialRecord?.departments || []).join(', '))
  const [description, setDescription] = useState(initialRecord?.description || '')
  const [status, setStatus] = useState(initialRecord?.status || 'approved')
  usePageTitle(`${isEdit ? 'Edit' : 'Add'} ${storage[entityType].singular}`)
  const submit = (event) => {
    event.preventDefault()
    try {
      const values = {
        name: name.trim(), location: location.trim(), phone: phone.trim(), description: description.trim(), status,
        ...(entityType === 'doctor' ? { specialization, experience: Number(experience) || 0, fee: Number(fee) || 0 } : {}),
        ...(entityType === 'hospital' ? { departments: departments.split(',').map((item) => item.trim()).filter(Boolean) } : {}),
      }
      if (existing) {
        storage[entityType].update(id, values)
        if (account) updateUser(account.id, { status })
      }
      else if (account) {
        const updatedAccount = updateUser(account.id, { ...values })
        if (entityType === 'pharmacy') savePharmacyEntity({ ...updatedAccount, status }, values)
        else saveProviderEntity({ ...updatedAccount, providerType: entityType, status }, values)
      } else storage[entityType].save(values)
      toast.success(`${storage[entityType].singular} listing ${isEdit ? 'updated' : 'added'}.`)
      navigate(`/admin/${entityType === 'doctor' ? 'doctors' : entityType === 'hospital' ? 'hospitals' : 'pharmacies'}`)
    } catch (error) {
      toast.error(error.message || `Unable to save ${storage[entityType].singular}.`)
    }
  }
  if (isEdit && !initialRecord) return <div className="dashboard-page"><DashboardHeading title="Provider listing not found" /><div className="dashboard-panel"><EmptyState title="Record no longer exists" message="Return to the provider list and try again." /><Link className="button button-primary" to={`/admin/${entityType === 'doctor' ? 'doctors' : entityType === 'hospital' ? 'hospitals' : 'pharmacies'}`}>Back to list</Link></div></div>
  return <div className="dashboard-page"><DashboardHeading title={`${isEdit ? 'Edit' : 'Add'} ${storage[entityType].singular}`} description="Manage local directory data. This does not verify professional credentials." action={isEdit ? <StatusBadge status={initialRecord.status} /> : null} /><div className="dashboard-panel form-panel"><form className="dashboard-form" onSubmit={submit}><label>{entityType === 'hospital' ? 'Hospital name' : entityType === 'pharmacy' ? 'Pharmacy name' : 'Doctor name'}<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Location<input value={location} onChange={(event) => setLocation(event.target.value)} required /></label><label>Contact phone<input value={phone} onChange={(event) => setPhone(event.target.value)} /></label>{entityType === 'doctor' && <><label>Specialization<input value={specialization} onChange={(event) => setSpecialization(event.target.value)} required /></label><label>Experience years<input type="number" min="0" value={experience} onChange={(event) => setExperience(event.target.value)} /></label><label>Consultation fee<input type="number" min="0" value={fee} onChange={(event) => setFee(event.target.value)} /></label></>}{entityType === 'hospital' && <label className="form-wide">Departments (comma separated)<textarea rows="3" value={departments} onChange={(event) => setDepartments(event.target.value)} /></label>}<label className="form-wide">Description<textarea rows="3" value={description} onChange={(event) => setDescription(event.target.value)} maxLength="800" /></label><label>Listing status<select value={status} onChange={(event) => setStatus(event.target.value)}>{['pending', 'approved', 'rejected'].map((item) => <option key={item} value={item}>{item}</option>)}</select></label><div className="form-actions"><button className="button button-primary">Save listing</button><Link className="button button-outline" to={`/admin/${entityType === 'doctor' ? 'doctors' : entityType === 'hospital' ? 'hospitals' : 'pharmacies'}`}>Cancel</Link></div></form></div></div>
}
