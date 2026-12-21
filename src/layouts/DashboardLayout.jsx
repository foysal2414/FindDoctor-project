import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Activity, ArrowLeft, Menu, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export default function DashboardLayout({ role, title, navigation }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { profile, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="dashboard-shell">
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <Link className="brand dashboard-brand" to="/"><span className="brand-mark"><Activity size={20} /></span><span>Care<span>Point</span></span></Link>
        <div className="sidebar-role">{title}</div>
        <nav className="sidebar-nav" aria-label={`${title} navigation`}>
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === `/${role}`} onClick={() => setSidebarOpen(false)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/" className="sidebar-back"><ArrowLeft size={17} /> Back to website</Link>
          <button className="sidebar-signout" type="button" onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button className="mobile-menu-toggle dashboard-menu-toggle" type="button" aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="dashboard-topbar-label">{title} workspace</span>
          <div className="dashboard-user"><span className="avatar">{(profile?.name || 'U').slice(0, 1).toUpperCase()}</span><span>{profile?.name || 'CarePoint member'}</span></div>
        </header>
        <main className="dashboard-content"><Outlet /></main>
      </div>
    </div>
  )
}
