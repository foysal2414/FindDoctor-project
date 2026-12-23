import { useState } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { usePageTitle } from '../../utils/pageTitle'

export default function UserSettings() {
  const { profile, updateProfile } = useAuth()
  const initial = profile?.preferences || {}
  const [emailUpdates, setEmailUpdates] = useState(Boolean(initial.emailUpdates))
  const [smsUpdates, setSmsUpdates] = useState(Boolean(initial.smsUpdates))
  const [compact, setCompact] = useState(Boolean(initial.compactView))
  usePageTitle('Account settings')
  const save = (event) => {
    event.preventDefault()
    try {
      updateProfile({ preferences: { emailUpdates, smsUpdates, compactView: compact } })
      toast.success('Preferences saved in this browser.')
    } catch (error) {
      toast.error(error.message || 'Unable to save preferences.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Settings" description="Manage local preferences for this browser demo." /><form className="dashboard-panel settings-form" onSubmit={save}><h2>Preferences</h2><label className="toggle-row"><span><strong>Email updates</strong><small>Demo appointment and order updates</small></span><input type="checkbox" checked={emailUpdates} onChange={(event) => setEmailUpdates(event.target.checked)} /></label><label className="toggle-row"><span><strong>SMS updates</strong><small>Preferences only; no messages will be sent</small></span><input type="checkbox" checked={smsUpdates} onChange={(event) => setSmsUpdates(event.target.checked)} /></label><label className="toggle-row"><span><strong>Compact layout</strong><small>Use denser spacing where supported</small></span><input type="checkbox" checked={compact} onChange={(event) => setCompact(event.target.checked)} /></label><button className="button button-primary">Save preferences</button><p className="demo-disclaimer">Settings are stored in localStorage and are not secure account controls.</p></form></div>
}
