import { ArrowUpRight } from 'lucide-react'

export function StatCard({ label, value, icon: Icon, detail }) {
  return <article className="stat-card"><span className="stat-icon">{Icon && <Icon size={19} />}</span><div><span className="stat-label">{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div><ArrowUpRight className="stat-decoration" size={16} /></article>
}

export function StatusBadge({ status }) {
  const normalized = String(status || 'Pending').toLowerCase().replace(/[\s_]+/g, '-')
  return <span className={`status-badge status-${normalized}`}>{status || 'Pending'}</span>
}

export function DashboardHeading({ title, description, action }) {
  return <div className="dashboard-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

export function DataList({ items, emptyTitle, emptyMessage, renderItem }) {
  if (!items.length) return <div className="dashboard-empty"><strong>{emptyTitle}</strong><p>{emptyMessage}</p></div>
  return <div className="dashboard-list">{items.map(renderItem)}</div>
}
