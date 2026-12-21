import { Link, useLocation } from 'react-router-dom'
import { usePageTitle } from '../utils/pageTitle'

export default function RoutePlaceholder({ title }) {
  const { pathname } = useLocation()
  usePageTitle(title)

  return (
    <section className="placeholder-page">
      <span className="eyebrow">CarePoint</span>
      <h1>{title}</h1>
      <p>This CarePoint workspace section is being prepared.</p>
      <Link to={pathname.startsWith('/admin') ? '/admin' : pathname.startsWith('/user') ? '/user' : '/'} className="button button-primary">Go to overview</Link>
    </section>
  )
}
