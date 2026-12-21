import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Activity, ArrowLeft, ShieldCheck } from 'lucide-react'
import { FaGoogle } from 'react-icons/fa'
import { useAuth } from '../../context/useAuth'
import { usePageTitle } from '../../utils/pageTitle'

export default function SuperAdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login, loginWithGoogle, isConfigured } = useAuth()
  const navigate = useNavigate()
  usePageTitle('Admin login')

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      await login({ email: email.trim(), password, requestedRole: 'super_admin' })
      toast.success('Administrator signed in.')
      navigate('/admin', { replace: true })
    } catch (error) {
      toast.error(error.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  const googleSubmit = async () => {
    setSubmitting(true)
    try {
      await loginWithGoogle({ requestedRole: 'super_admin' })
      toast.success('Administrator signed in.')
      navigate('/admin', { replace: true })
    } catch (error) {
      toast.error(error.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <Link className="auth-back" to="/login"><ArrowLeft size={16} /> All sign-in options</Link>
        <div className="auth-brand"><span className="brand-mark"><ShieldCheck size={20} /></span><span>Care<span>Point</span></span></div>
        <span className="eyebrow">Restricted portal</span>
        <h1>Administrator sign in</h1>
        <p className="auth-subtitle">This portal has no public signup. Access is limited to configured allowlisted emails.</p>
        {!isConfigured && <div className="demo-notice"><ShieldCheck size={17} /><span>Configure Firebase and <code>VITE_SUPER_ADMIN_EMAILS</code> in <code>.env</code> to enable administrator login.</span></div>}
        <form className="auth-form" onSubmit={submit}>
          <label>Admin email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <button className="button button-primary auth-submit" type="submit" disabled={submitting || !isConfigured}>{submitting ? 'Please wait…' : 'Sign in securely'}</button>
        </form>
        <div className="auth-divider"><span>or continue with</span></div>
        <button className="button button-outline auth-social" type="button" onClick={googleSubmit} disabled={submitting || !isConfigured}>
          <FaGoogle /> Continue with Google
        </button>
        <div className="auth-security-note"><ShieldCheck size={16} /><span>Authentication uses Firebase. Client-side admin access remains a demo-only UI restriction; production authorization must be enforced by trusted server rules.</span></div>
        <Link className="auth-foot-link" to="/"><Activity size={14} /> Return to CarePoint</Link>
      </div>
    </section>
  )
}
