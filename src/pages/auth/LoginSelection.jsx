import { Link } from 'react-router-dom'
import { Activity, ArrowRight, BriefcaseMedical, Pill, UserRound } from 'lucide-react'
import { usePageTitle } from '../../utils/pageTitle'

const options = [
  { role: 'user', title: 'Patient', description: 'Find care, book appointments and manage medicine orders.', icon: UserRound, login: '/user/login', register: '/user/register' },
  { role: 'doctor', title: 'Doctor or hospital', description: 'Manage your provider profile, schedule and appointments.', icon: BriefcaseMedical, login: '/doctor/login', register: '/doctor/register' },
  { role: 'pharmacy', title: 'Pharmacy', description: 'Manage your pharmacy, medicine inventory and orders.', icon: Pill, login: '/pharmacy/login', register: '/pharmacy/register' },
]

export default function LoginSelection() {
  usePageTitle('Sign in or register')
  return (
    <section className="auth-page selection-page">
      <div className="selection-wrap">
        <Link className="auth-brand selection-brand" to="/"><span className="brand-mark"><Activity size={21} /></span><span>Care<span>Point</span></span></Link>
        <span className="eyebrow">Good to see you</span>
        <h1>How would you like to continue?</h1>
        <p className="auth-subtitle">Choose the account type that best describes you.</p>
        <div className="role-cards">
          {options.map(({ role, title, description, icon: Icon, login, register }) => (
            <article className="role-card" key={role}>
              <span className="role-card-icon"><Icon size={22} /></span>
              <h2>{title}</h2><p>{description}</p>
              <Link className="button button-primary" to={login}>Sign in <ArrowRight size={16} /></Link>
              <Link className="role-register-link" to={register}>Create account</Link>
            </article>
          ))}
        </div>
        <div className="admin-login-link"><span>Platform administrator?</span><Link to="/admin/login">Admin sign in</Link></div>
      </div>
    </section>
  )
}
