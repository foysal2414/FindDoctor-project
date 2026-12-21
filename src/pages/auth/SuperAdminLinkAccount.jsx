import { useState } from 'react'
import { EmailAuthProvider, GoogleAuthProvider, linkWithCredential, signInWithPopup } from 'firebase/auth'
import { toast } from 'react-toastify'
import { ShieldCheck } from 'lucide-react'
import { firebaseAuth, isFirebaseConfigured } from '../../firebase/config'

const allowlistedEmails = (import.meta.env.VITE_SUPER_ADMIN_EMAILS || '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean)

export default function SuperAdminLinkAccount() {
  const [password, setPassword] = useState('')
  const [linking, setLinking] = useState(false)
  const [verified, setVerified] = useState(false)
  const [verifiedEmail, setVerifiedEmail] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!isFirebaseConfigured) {
      toast.error('Firebase is not configured.')
      return
    }
    if (!password) {
      toast.error('Enter a new password for the Email/Password provider.')
      return
    }
    setLinking(true)
    try {
      const googleCredential = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
      const email = googleCredential.user.email?.trim().toLowerCase()
      if (!email || !allowlistedEmails.includes(email)) {
        toast.error('Only a configured Super Admin Google account may be linked.')
        return
      }
      const passwordCredential = EmailAuthProvider.credential(email, password)
      const linked = await linkWithCredential(googleCredential.user, passwordCredential)
      const providers = linked.user.providerData.map((provider) => provider.providerId)
      if (!providers.includes('google.com') || !providers.includes('password')) {
        throw new Error('Provider verification did not confirm both authentication methods.')
      }
      setVerifiedEmail(email)
      setVerified(true)
      setPassword('')
      toast.success('Email/Password provider linked successfully.')
    } catch (error) {
      const messages = {
        'auth/credential-already-in-use': 'Those credentials already belong to another Firebase account.',
        'auth/provider-already-linked': 'A password provider is already linked to this account.',
        'auth/email-already-in-use': 'This email already belongs to another Firebase account.',
        'auth/weak-password': 'Use a stronger password.',
        'auth/requires-recent-login': 'Sign in again and retry provider linking.',
      }
      toast.error(messages[error.code] || error.message || 'Unable to link authentication providers.')
    } finally {
      setLinking(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <div className="auth-brand"><span className="brand-mark"><ShieldCheck size={20} /></span><span>Care<span>Point</span></span></div>
        <span className="eyebrow">Local development utility</span>
        <h1>Link Super Admin providers</h1>
        <p className="auth-subtitle">Sign in with the allowlisted Google account and enter a new password. This utility is only available in development builds.</p>
        {verified ? (
          <div className="approval-notice"><ShieldCheck size={18} /><div><strong>Providers linked</strong><p>{verifiedEmail} is associated with the existing Firebase UID.</p></div></div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            <label>New password<input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required /></label>
            <button className="button button-primary auth-submit" type="submit" disabled={linking || !isFirebaseConfigured}>{linking ? 'Please wait…' : 'Sign in with Google and link password'}</button>
          </form>
        )}
      </div>
    </section>
  )
}
