import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import { getUsers, updateUser } from '../../localStorage/users'
import { getDoctors, deleteDoctor, updateDoctor, saveDoctor } from '../../localStorage/doctors'
import { getHospitals, deleteHospital, updateHospital, saveHospital } from '../../localStorage/hospitals'
import { getPharmacies, deletePharmacy, updatePharmacy, savePharmacy } from '../../localStorage/pharmacies'
import { saveProviderEntity } from '../../utils/providerProfiles'
import { savePharmacyEntity } from '../../utils/pharmacyProfiles'
import { usePageTitle } from '../../utils/pageTitle'

const config = {
  doctor: { title: 'Doctor management', collection: getDoctors, remove: deleteDoctor, update: updateDoctor, save: saveDoctor, accountType: 'doctor' },
  hospital: { title: 'Hospital management', collection: getHospitals, remove: deleteHospital, update: updateHospital, save: saveHospital, accountType: 'hospital' },
  pharmacy: { title: 'Pharmacy management', collection: getPharmacies, remove: deletePharmacy, update: updatePharmacy, save: savePharmacy, accountType: 'pharmacy' },
}

export default function ProviderManagement({ entityType }) {
  const { title, collection, remove: removeRecord, update, accountType } = config[entityType]
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [version, setVersion] = useState(0)
  const accounts = getUsers().filter((user) => user.role === (entityType === 'pharmacy' ? 'pharmacy' : 'doctor')
    && (entityType === 'pharmacy' || user.providerType === accountType))
  const records = collection()
  const mapped = records.map((record) => ({
    ...record,
    account: accounts.find((account) => account.uid === record.providerUid || account.uid === record.id) || null,
  }))
  accounts.forEach((account) => {
    if (!mapped.some((record) => record.account?.uid === account.uid)) {
      mapped.push({
        id: account.uid,
        name: account.name,
        location: account.location || '',
        status: account.status || 'pending',
        providerUid: account.uid,
        account,
      })
    }
  })
  const text = query.trim().toLowerCase()
  const rows = mapped.filter((record) =>
    (!text || `${record.name} ${record.email || record.account?.email || ''} ${record.location || ''}`.toLowerCase().includes(text))
    && (status === 'All' || String(record.status || 'pending').toLowerCase() === status.toLowerCase()))
  usePageTitle(title)

  const setProviderStatus = (record, nextStatus) => {
    if (['rejected', 'deleted'].includes(nextStatus) && !window.confirm(`${nextStatus === 'deleted' ? 'Delete' : 'Reject'} this provider listing?`)) return
    try {
      const account = record.account || accounts.find((candidate) =>
        candidate.uid === record.providerUid || candidate.uid === record.id)
      const entity = record.providerUid
        ? collection().find((item) => item.providerUid === record.providerUid || item.id === record.providerUid)
        : collection().find((item) => item.id === record.id)
      if (nextStatus === 'deleted') {
        if (entity) removeRecord(entity.id)
        if (account) updateUser(account.id, { status: 'rejected' })
      } else {
        if (account) {
          const updatedAccount = updateUser(account.id, { status: nextStatus })
          if (!entity && nextStatus === 'approved') {
            if (entityType === 'pharmacy') savePharmacyEntity(updatedAccount, { name: updatedAccount.name, location: updatedAccount.location || '' })
            else saveProviderEntity(updatedAccount, { name: updatedAccount.name, location: updatedAccount.location || '' })
          }
        }
        if (entity) update(entity.id, { status: nextStatus })
        else if (!account) throw new Error('Provider record was not found.')
      }
      setVersion((value) => value + 1)
      toast.success(nextStatus === 'deleted' ? 'Provider listing removed.' : `Provider marked ${nextStatus}.`)
    } catch (error) {
      toast.error(error.message || 'Unable to update provider.')
    }
  }

  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title={title} description="Review provider listings, handle demo verification and manage public status." action={<Link className="button button-primary button-small" to={`/admin/${entityType === 'doctor' ? 'doctors' : entityType === 'hospital' ? 'hospitals' : 'pharmacies'}/add`}><Plus size={15} /> Add listing</Link>} />
    <div className="admin-toolbar"><div className="directory-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${entityType}s, names or areas`} /></div><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>{['All', 'Pending', 'Approved', 'Rejected'].map((value) => <option key={value}>{value}</option>)}</select><span>{rows.length} records</span></div>
    <div className="dashboard-panel inventory-panel">{rows.length ? <div className="responsive-table"><table className="dashboard-table"><thead><tr><th>Name</th><th>Location</th><th>Account email</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map((record) => <tr key={record.id}><td><strong>{record.name || 'Unnamed provider'}</strong><small>{entityType === 'doctor' ? record.specialization || record.account?.specialization || 'Provider profile' : entityType}</small></td><td>{record.location || '—'}</td><td>{record.account?.email || record.email || '—'}</td><td><StatusBadge status={record.status} /></td><td><div className="table-actions">{record.account && ['pending', 'rejected'].includes(String(record.status).toLowerCase()) && <button className="icon-action approve-action" onClick={() => setProviderStatus(record, 'approved')}>Approve</button>}{record.account && String(record.status).toLowerCase() !== 'rejected' && <button className="icon-action danger" onClick={() => setProviderStatus(record, 'rejected')}>Reject</button>}<Link className="icon-action" aria-label="Edit provider" to={`/admin/${entityType === 'doctor' ? 'doctors' : entityType === 'hospital' ? 'hospitals' : 'pharmacies'}/edit/${record.id}`}><Pencil size={14} /></Link><button className="icon-action danger" aria-label="Delete provider" onClick={() => setProviderStatus(record, 'deleted')}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div> : <div className="dashboard-empty"><strong>No matching providers</strong><p>Change your search or status filter.</p></div>}</div>
  </div>
}
