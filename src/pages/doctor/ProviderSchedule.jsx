import { useState } from 'react'
import { toast } from 'react-toastify'
import { Clock3 } from 'lucide-react'
import { DashboardHeading } from '../../components/DashboardWidgets'
import { useAuth } from '../../context/useAuth'
import { getProviderEntity, saveProviderEntity } from '../../utils/providerProfiles'
import { usePageTitle } from '../../utils/pageTitle'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function ProviderSchedule() {
  const { profile } = useAuth()
  const entity = getProviderEntity(profile)
  const [days, setDays] = useState(entity?.schedule?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])
  const [start, setStart] = useState(entity?.schedule?.start || '09:00')
  const [end, setEnd] = useState(entity?.schedule?.end || '17:00')
  const [slots, setSlots] = useState((entity?.chambers?.[0]?.slots || []).join(', '))
  usePageTitle('Manage schedule')
  const toggleDay = (day) => setDays((current) => current.includes(day) ? current.filter((value) => value !== day) : [...current, day])
  const save = (event) => {
    event.preventDefault()
    if (!days.length) {
      toast.error('Choose at least one available day.')
      return
    }
    if (start >= end) {
      toast.error('End time must be later than start time.')
      return
    }
    try {
      const current = entity?.chambers || []
      const times = [...new Set(slots.split(',').map((item) => item.trim()).filter(Boolean))]
      const chambers = current.length
        ? current.map((chamber, index) => index === 0 ? { ...chamber, slots: times } : chamber)
        : [{ id: `${profile.uid}-main`, name: 'Primary chamber', address: entity?.location || profile.location || '', slots: times }]
      saveProviderEntity(profile, { schedule: { days, start, end }, chambers })
      toast.success('Schedule saved in this browser demo.')
    } catch (error) {
      toast.error(error.message || 'Unable to save schedule.')
    }
  }
  return <div className="dashboard-page"><DashboardHeading title="Manage schedule" description="Set your weekly availability and appointment slots." />{profile?.providerType === 'hospital' ? <div className="dashboard-panel"><p>Hospital opening hours are managed as demo profile details. Use the hospital profile and location pages to keep them current.</p></div> : <div className="dashboard-panel form-panel"><form className="dashboard-form single-column" onSubmit={save}><fieldset className="days-selector"><legend>Available days</legend>{DAYS.map((day) => <label key={day}><input type="checkbox" checked={days.includes(day)} onChange={() => toggleDay(day)} />{day}</label>)}</fieldset><div className="schedule-hours"><label>Start time<input type="time" value={start} onChange={(event) => setStart(event.target.value)} required /></label><label>End time<input type="time" value={end} onChange={(event) => setEnd(event.target.value)} required /></label></div><label>Free appointment time slots<input value={slots} onChange={(event) => setSlots(event.target.value)} placeholder="09:00 AM, 10:00 AM, 02:00 PM" /><small>Comma-separated times are used by the local booking demo.</small></label><div className="schedule-preview"><Clock3 size={16} /><span>{days.join(', ') || 'No days selected'} · {start}–{end}</span></div><div className="form-actions"><button className="button button-primary">Save schedule</button></div><p className="demo-disclaimer">Displayed availability is illustrative and does not connect to a real calendar.</p></form></div>}</div>
}
