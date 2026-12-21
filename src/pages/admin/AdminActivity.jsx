import { useState } from 'react'
import { Activity, Search } from 'lucide-react'
import { DashboardHeading } from '../../components/DashboardWidgets'
import EmptyState from '../../components/EmptyState'
import { getActivity } from '../../localStorage/activity'
import { usePageTitle } from '../../utils/pageTitle'

export default function AdminActivity() {
  const [query, setQuery] = useState('')
  const entries = getActivity().filter((entry) => `${entry.action} ${entry.actorId}`.toLowerCase().includes(query.trim().toLowerCase())).reverse()
  usePageTitle('Activity logs')
  return <div className="dashboard-page"><DashboardHeading title="Activity logs" description="Recent actions recorded in this browser's demo storage." /><div className="admin-toolbar"><div className="directory-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search actions or user ID" /></div><span>{entries.length} events</span></div><div className="dashboard-panel">{entries.length ? <div className="activity-list full-activity-list">{entries.map((entry) => <article key={entry.id}><span className="activity-dot"><Activity size={11} /></span><div><strong>{entry.action}</strong><small>{entry.actorId} · {new Date(entry.createdAt).toLocaleString()}</small></div></article>)}</div> : <EmptyState title="No activity recorded" message="Demo actions and registrations will be listed here." />}</div><p className="demo-disclaimer">Activity logs are local and can be altered or cleared in this browser.</p></div>
}
