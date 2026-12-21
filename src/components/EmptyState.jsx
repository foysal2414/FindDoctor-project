import { SearchX } from 'lucide-react'

export default function EmptyState({ title = 'Nothing here yet', message = 'Try again later.' }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon"><SearchX size={22} /></span>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  )
}
