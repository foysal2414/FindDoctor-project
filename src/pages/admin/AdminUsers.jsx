import { useState } from 'react'
import { Search, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import { deleteUser, getUsers, updateUser } from '../../localStorage/users'
import { usePageTitle } from '../../utils/pageTitle'

export default function AdminUsers() {
  const [query, setQuery] = useState('')
  const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState(null)
  const users = getUsers().filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query.trim().toLowerCase()))
  usePageTitle('User management')
  const toggleBlock = (user) => {
    try {
      updateUser(user.id, { blocked: !user.blocked })
      setVersion((value) => value + 1)
      toast.success(user.blocked ? 'Account unblocked.' : 'Account blocked.')
    } catch (error) {
      toast.error(error.message || 'Unable to update account.')
    }
  }
  const remove = (user) => {
    if (!window.confirm(`Delete local profile for ${user.name || user.email}?`)) return
    try {
      deleteUser(user.id)
      setVersion((value) => value + 1)
      if (selected === user.id) setSelected(null)
      toast.success('Local user profile deleted. Firebase identity is not deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete profile.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="User management" description="Search, inspect and manage local user profiles." /><div className="admin-toolbar"><div className="directory-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email or role" /></div><span>{users.length} accounts</span></div><div className="dashboard-panel inventory-panel">{users.length ? <div className="responsive-table"><table className="dashboard-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Account</th><th>Actions</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><button className="table-name-button" onClick={() => setSelected(selected === user.id ? null : user.id)}>{user.name || 'Unnamed account'}</button><small>{user.providerType ? `${user.providerType} provider` : user.uid}</small></td><td>{user.email}</td><td>{user.role?.replace('_', ' ')}</td><td><StatusBadge status={user.blocked ? 'Blocked' : user.status || 'Active'} /></td><td><div className="table-actions"><button className="icon-action" onClick={() => toggleBlock(user)}>{user.blocked ? 'Unblock' : 'Block'}</button><button className="icon-action danger" aria-label="Delete user profile" onClick={() => remove(user)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div> : <div className="dashboard-empty"><strong>No matching accounts</strong><p>Try a different search.</p></div>}</div>{selected && <div className="dashboard-panel user-detail-panel"><div className="panel-heading"><div><h2>Account details</h2><p>Local profile only</p></div><button className="button button-outline button-small" onClick={() => setSelected(null)}>Close</button></div>{(() => { const user = getUsers().find((item) => item.id === selected); return user ? <dl className="detail-list">{Object.entries(user).filter(([key]) => !['id'].includes(key)).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</dd></div>)}</dl> : null })()}</div>}</div>
}
