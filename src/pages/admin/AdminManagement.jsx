import { useState } from 'react'
import { Shield, UserPlus } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import { getUsers, updateUser } from '../../localStorage/users'
import { usePageTitle } from '../../utils/pageTitle'

const allowlistedEmails = (import.meta.env.VITE_SUPER_ADMIN_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean)

export default function AdminManagement() {
  const [email, setEmail] = useState('')
  const [version, setVersion] = useState(0)
  const users = getUsers()
  const admins = users.filter((user) => user.role === 'super_admin')
  const eligible = users.filter((user) => user.role !== 'super_admin' && allowlistedEmails.includes(user.email?.toLowerCase()))
  usePageTitle('Admin management')
  const promote = (event) => {
    event.preventDefault()
    const target = eligible.find((user) => user.email?.toLowerCase() === email.trim().toLowerCase())
    if (!target) {
      toast.error('Account must exist and its email must be in VITE_SUPER_ADMIN_EMAILS.')
      return
    }
    if (!window.confirm(`Promote ${target.email} to local super administrator?`)) return
    try {
      updateUser(target.id, { role: 'super_admin' })
      setVersion((value) => value + 1)
      setEmail('')
      toast.success('Local admin profile updated. Firebase email remains allowlisted.')
    } catch (error) {
      toast.error(error.message || 'Unable to promote account.')
    }
  }
  const demote = (admin) => {
    if (admins.length <= 1) return toast.error('Keep at least one administrator.')
    if (!window.confirm(`Remove administrator role from ${admin.email}?`)) return
    try {
      updateUser(admin.id, { role: 'user' })
      setVersion((value) => value + 1)
      toast.success('Administrator role removed from local profile.')
    } catch (error) {
      toast.error(error.message || 'Unable to update administrator.')
    }
  }
  return <div className="dashboard-page" data-refresh={version}><DashboardHeading title="Admin management" description="Manage local administrator profiles from allowlisted existing accounts." /><div className="approval-notice"><Shield size={18} /><div><strong>Allowlist required</strong><p>Set VITE_SUPER_ADMIN_EMAILS and create the Firebase Authentication identity before promoting an account. Local role data is not production authorization.</p></div></div><div className="dashboard-two-column"><form className="dashboard-panel dashboard-form single-column" onSubmit={promote}><h2><UserPlus size={17} /> Promote existing account</h2><label>Allowlisted account<select value={email} onChange={(event) => setEmail(event.target.value)} required><option value="">Choose account</option>{eligible.map((user) => <option value={user.email} key={user.id}>{user.email}</option>)}</select></label><button className="button button-primary">Promote to admin</button></form><section className="dashboard-panel"><div className="panel-heading"><div><h2>Administrators</h2><p>{admins.length} local admin profile{admins.length === 1 ? '' : 's'}</p></div></div>{admins.length ? <div className="dashboard-list">{admins.map((admin) => <article className="list-row" key={admin.id}><span className="list-icon"><Shield size={16} /></span><div className="list-row-main"><strong>{admin.name}</strong><small>{admin.email}</small></div><StatusBadge status="Admin" /><button className="icon-action danger" onClick={() => demote(admin)}>Remove</button></article>)}</div> : <div className="dashboard-empty"><strong>No administrator profiles</strong><p>Configure and authenticate the allowlisted admin account.</p></div>}</section></div></div>
}
