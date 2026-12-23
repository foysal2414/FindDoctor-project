import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Activity, Menu, ShoppingBag, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'

const links = [
  ['/doctors', 'Find doctors'],
  ['/specializations', 'Specializations'],
  ['/hospitals', 'Hospitals'],
  ['/pharmacies', 'Pharmacies'],
  ['/medicines', 'Medicines'],
  ['/about', 'About'],
]

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, profile, logout, dashboardPath } = useAuth()

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" to="/" aria-label="CarePoint home" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><Activity size={21} strokeWidth={2.6} /></span>
            <span>Care<span>Point</span></span>
          </Link>
          <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}>{label}</NavLink>
            ))}
            <Link className="mobile-nav-link" to="/cart" onClick={() => setMenuOpen(false)}><ShoppingBag size={16} /> Cart</Link>
          </nav>
          <div className="header-actions">
            <Link className="cart-link" to="/cart" aria-label="Shopping cart"><ShoppingBag size={18} /><span>Cart</span></Link>
            {user ? (
              <>
                <Link className="button button-outline button-small" to={dashboardPath}>{profile?.name || 'Dashboard'}</Link>
                <button className="button button-text button-small" type="button" onClick={logout}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="button button-text button-small" to="/login">Log in</Link>
                <Link className="button button-primary button-small" to="/login">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="site-main"><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link className="brand brand-light" to="/"><span className="brand-mark"><Activity size={20} /></span><span>Care<span>Point</span></span></Link>
            <p>Care, made easier. Find the right care and local services with confidence.</p>
          </div>
          <div className="footer-links">
            <strong>Explore</strong>
            <Link to="/doctors">Find a doctor</Link>
            <Link to="/hospitals">Hospitals</Link>
            <Link to="/pharmacies">Pharmacies</Link>
          </div>
          <div className="footer-links">
            <strong>CarePoint</strong>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/login">Provider portal</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CarePoint.</span>
          <span>For doctor discovery; not a substitute for medical advice.</span>
        </div>
      </footer>
    </div>
  )
}
