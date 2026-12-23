import { useState } from 'react'
import { toast } from 'react-toastify'
import { DashboardHeading, StatusBadge } from '../../components/DashboardWidgets'
import { getUsers, updateUser } from '../../localStorage/users'
import { usePageTitle } from '../../utils/pageTitle'

const ROLES = ['user', 'doctor', 'pharmacy', 'super_admin']

export default function AdminRoles() {
  const [version, setVersion] = useState(0)
  const users = getUsers()
  usePageTitle('Role management')
  const setRole = (user, role) => {
    if (user.role === role) return
    if (!window.confirm(`Change ${user.email} from ${user.role} to ${role}?`)) return
    try {
      updateUser(user.id, {
        role,
        ...(role === 'doctor' ? { providerType: user.providerType || 'doctor', status: 'pending' } : {}),
        ...(role === 'pharmacy' ? { status: 'pending' } : {}),
      })
      setVersion((value) => value + 1)
      toast.success('Local profile role updated.')
    } catch (error) {
      toast.error(error.message || 'Unable to update role.')
    }
  }
  const refreshKey = version
  return <div className="dashboard-page" data-refresh={refreshKey}><DashboardHeading title="Role management" description="Assign a local demo role to an existing profile." /><div className="approval-notice"><strong>Important</strong><p>Roles stored in localStorage are not secure authorization. Account identity and production permissions must be enforced by trusted server rules.</p></div><div className="dashboard-panel inventory-panel">{users.length ? <div className="responsive-table"><table className="dashboard-table"><thead><tr><th>Account</th><th>Current role</th><th>Profile status</th><th>Change role</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><strong>{user.name}</strong><small>{user.email}</small></td><td>{user.role?.replace('_', ' ')}</td><td><StatusBadge status={user.status || (user.blocked ? 'Blocked' : 'Active')} /></td><td><select aria-label={`Role for ${user.email}`} value={user.role} onChange={(event) => setRole(user, event.target.value)}>{ROLES.map((role) => <option value={role} key={role}>{role.replace('_', ' ')}</option>)}</select></td></tr>)}</tbody></table></div> : <div className="dashboard-empty"><strong>No profiles available</strong><p>Registered accounts appear here.</p></div>}</div></div>
}
