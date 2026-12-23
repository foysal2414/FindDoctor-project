import { Link } from 'react-router-dom'
import { usePageTitle } from '../utils/pageTitle'

export default function NotFound() {
  usePageTitle('Page not found')
  return <main className="not-found-page"><span className="not-found-code">404</span><h1>We can’t find that page</h1><p>The page may have moved or the address may be incorrect.</p><Link className="button button-primary" to="/">Return home</Link></main>
}
