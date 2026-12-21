import { useState } from 'react'
import { Download, Settings, Upload } from 'lucide-react'
import { toast } from 'react-toastify'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { getSettings, saveSettings } from '../../localStorage/settings'
import { exportDemoData, importDemoData } from '../../localStorage/storage'
import { usePageTitle } from '../../utils/pageTitle'

export default function AdminSettings() {
  const current = getSettings()
  const [platformName, setPlatformName] = useState(current.platformName || 'CarePoint')
  const [supportEmail, setSupportEmail] = useState(current.supportEmail || 'hello@carepoint.demo')
  const [maintenance, setMaintenance] = useState(Boolean(current.maintenance))
  const [busy, setBusy] = useState(false)
  usePageTitle('Platform settings and backup')
  const save = (event) => {
    event.preventDefault()
    try {
      saveSettings({ ...getSettings(), platformName: platformName.trim(), supportEmail: supportEmail.trim(), maintenance })
      toast.success('Settings saved in this browser.')
    } catch (error) {
      toast.error(error.message || 'Unable to save settings.')
    }
  }
  const download = () => {
    try {
      const content = JSON.stringify(exportDemoData(), null, 2)
      const blob = new Blob([content], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `carepoint-demo-backup-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
      toast.success('Backup exported.')
    } catch (error) {
      toast.error(error.message || 'Unable to export backup.')
    }
  }
  const restore = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!window.confirm('Importing will overwrite matching local collections. Continue?')) return
    setBusy(true)
    try {
      const data = JSON.parse(await file.text())
      importDemoData(data, true)
      toast.success('Backup imported. Reload the page to refresh visible data.')
    } catch (error) {
      toast.error(error.message || 'Backup file is invalid.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Settings & data backup" description="Configure demo settings and export or restore browser-local records." /><section className="dashboard-panel form-panel"><h2><Settings size={17} /> Platform settings</h2><form className="dashboard-form" onSubmit={save}><label>Platform name<input value={platformName} onChange={(event) => setPlatformName(event.target.value)} required /></label><label>Support contact email<input type="email" value={supportEmail} onChange={(event) => setSupportEmail(event.target.value)} required /></label><label className="toggle-row form-wide"><span><strong>Maintenance mode (demo)</strong><small>Preference only; does not disable routes or services</small></span><input type="checkbox" checked={maintenance} onChange={(event) => setMaintenance(event.target.checked)} /></label><div className="form-actions"><button className="button button-primary">Save settings</button></div></form></section>
    <section className="dashboard-panel backup-panel"><div><h2>Data backup and restore</h2><p>Export or replace the demo collections stored in this browser. Backups may contain personal demo data; store them carefully.</p></div><div className="backup-actions"><button className="button button-outline" onClick={download}><Download size={16} /> Export JSON</button><label className={`button button-primary ${busy ? 'is-disabled' : ''}`}><Upload size={16} /> {busy ? 'Importing…' : 'Import JSON'}<input type="file" accept="application/json,.json" onChange={restore} disabled={busy} /></label></div><p className="demo-disclaimer">Import is validated before writing. Overwrite requires explicit confirmation. This browser-only backup is not secure storage.</p></section>
  </div>
}
