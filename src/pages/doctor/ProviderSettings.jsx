import { useState } from 'react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { usePageTitle } from '../../utils/pageTitle'

export default function ProviderSettings() {
  const { profile, updateProfile } = useAuth()
  const preferences = profile?.providerPreferences || {}
  const [appointmentAlerts, setAppointmentAlerts] = useState(preferences.appointmentAlerts !== false)
  const [reviewAlerts, setReviewAlerts] = useState(preferences.reviewAlerts !== false)
  usePageTitle('Provider settings')
  const submit = (event) => {
    event.preventDefault()
    try {
      updateProfile({ providerPreferences: { appointmentAlerts, reviewAlerts } })
      toast.success('Provider preferences saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to save preferences.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Provider settings" description="Configure local preferences for this browser demo." /><form className="dashboard-panel settings-form" onSubmit={submit}><h2>Notifications</h2><label className="toggle-row"><span><strong>Appointment alerts</strong><small>Preference only; no external messages are sent</small></span><input type="checkbox" checked={appointmentAlerts} onChange={(event) => setAppointmentAlerts(event.target.checked)} /></label><label className="toggle-row"><span><strong>Review alerts</strong><small>Preference only; no external messages are sent</small></span><input type="checkbox" checked={reviewAlerts} onChange={(event) => setReviewAlerts(event.target.checked)} /></label><button className="button button-primary">Save preferences</button><p className="demo-disclaimer">Provider access and approvals are not securely enforced by localStorage.</p></form></div>
}
