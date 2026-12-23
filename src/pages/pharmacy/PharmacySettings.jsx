import { useState } from 'react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { usePageTitle } from '../../utils/pageTitle'

export default function PharmacySettings() {
  const { profile, updateProfile } = useAuth()
  const preferences = profile?.pharmacyPreferences || {}
  const [orderAlerts, setOrderAlerts] = useState(preferences.orderAlerts !== false)
  const [lowStockAlerts, setLowStockAlerts] = useState(preferences.lowStockAlerts !== false)
  usePageTitle('Pharmacy settings')
  const submit = (event) => {
    event.preventDefault()
    try {
      updateProfile({ pharmacyPreferences: { orderAlerts, lowStockAlerts } })
      toast.success('Preferences saved in this browser.')
    } catch (error) {
      toast.error(error.message || 'Unable to save preferences.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Pharmacy settings" description="Manage local preferences for this pharmacy demo." /><form className="dashboard-panel settings-form" onSubmit={submit}><h2>Notifications</h2><label className="toggle-row"><span><strong>New order alerts</strong><small>Preference only; no external messages are sent</small></span><input type="checkbox" checked={orderAlerts} onChange={(event) => setOrderAlerts(event.target.checked)} /></label><label className="toggle-row"><span><strong>Low stock alerts</strong><small>Preference only; no external messages are sent</small></span><input type="checkbox" checked={lowStockAlerts} onChange={(event) => setLowStockAlerts(event.target.checked)} /></label><button className="button button-primary">Save preferences</button><p className="demo-disclaimer">No real orders, prescriptions or customer notifications are processed.</p></form></div>
}
