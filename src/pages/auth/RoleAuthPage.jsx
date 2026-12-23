// import { useState } from 'react'
// import { Link, useLocation, useNavigate } from 'react-router-dom'
// import { FaGoogle } from 'react-icons/fa'
// import { toast } from 'react-toastify'
// import { Activity, ArrowLeft, ShieldCheck } from 'lucide-react'
// import { useAuth } from '../../context/useAuth'
// import { usePageTitle } from '../../utils/pageTitle'

// const roleDetails = {
//   user: { label: 'Patient', noun: 'your care', home: '/user/login' },
//   doctor: { label: 'Doctor or hospital', noun: 'your provider account', home: '/doctor/login' },
//   pharmacy: { label: 'Pharmacy', noun: 'your pharmacy', home: '/pharmacy/login' },
// }

// export default function RoleAuthPage({ role, mode = 'login' }) {
//   const isRegister = mode === 'register'
//   const detail = roleDetails[role]
//   const [name, setName] = useState('')
//   const [providerType, setProviderType] = useState('doctor')
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [confirmPassword, setConfirmPassword] = useState('')
//   const [submitting, setSubmitting] = useState(false)
//   const { login, register, loginWithGoogle, startDemoSession, isConfigured } = useAuth()
//   const location = useLocation()
//   const navigate = useNavigate()
//   const title = isRegister ? `Create ${detail.label.toLowerCase()} account` : `Welcome back`
//   usePageTitle(isRegister ? 'Create account' : `${detail.label} login`)

//   const onAuthenticated = (profile) => {
//     toast.success(isRegister && ['doctor', 'pharmacy'].includes(role)
//       ? 'Application submitted. Your profile is pending approval.'
//       : 'You are signed in.')
//     const destinations = { super_admin: '/admin', user: '/user', doctor: '/doctor', pharmacy: '/pharmacy' }
//     navigate(location.state?.from?.pathname || destinations[profile.role] || '/login', { replace: true, state: { welcome: profile.name } })
//   }

//   const submit = async (event) => {
//     event.preventDefault()
//     if (isRegister && password !== confirmPassword) {
//       toast.error('The passwords do not match.')
//       return
//     }
//     if (isRegister && password.length < 6) {
//       toast.error('Use a password with at least 6 characters.')
//       return
//     }
//     setSubmitting(true)
//     try {
//       const profile = isRegister
//         ? await register({ email: email.trim(), password, role, providerType, name: name.trim() })
//         : await login({ email: email.trim(), password, requestedRole: role })
//       onAuthenticated(profile)
//     } catch (error) {
//       toast.error(error.message || 'Unable to continue. Please try again.')
//     } finally {
//       setSubmitting(false)
//     }
//   }

//   const useGoogle = async () => {
//     setSubmitting(true)
//     try {
//       const profile = await loginWithGoogle({ requestedRole: role, providerType })
//       onAuthenticated(profile)
//     } catch (error) {
//       toast.error(error.message || 'Google sign-in did not complete.')
//     } finally {
//       setSubmitting(false)
//     }
//   }


//   const useDemo = () => {
//     const profile = startDemoSession({ role, providerType })
//     onAuthenticated(profile)
//   }

//   return (
//     <section className="auth-page">
//       <div className="auth-panel">
//         <Link className="auth-back" to="/login"><ArrowLeft size={16} /> All sign-in options</Link>
//         <div className="auth-brand"><span className="brand-mark"><Activity size={21} /></span><span>Care<span>Point</span></span></div>
//         <span className="eyebrow">{detail.label} portal</span>
//         <h1>{title}</h1>
//         <p className="auth-subtitle">{isRegister ? `A simpler way to manage ${detail.noun}.` : `Sign in to continue to ${detail.noun}.`}</p>

//         {!isConfigured && <div className="demo-notice"><ShieldCheck size={17} /><span>Firebase is not configured. Use local demo mode, or configure Firebase in <code>.env</code> to use real authentication.</span></div>}

//         <form className="auth-form" onSubmit={submit}>
//           {isRegister && <label>Full name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" required /></label>}
//           {role === 'doctor' && (
//             <fieldset className="provider-type">
//               <legend>I am registering as</legend>
//               <label><input type="radio" name="providerType" value="doctor" checked={providerType === 'doctor'} onChange={() => setProviderType('doctor')} /> Doctor</label>
//               <label><input type="radio" name="providerType" value="hospital" checked={providerType === 'hospital'} onChange={() => setProviderType('hospital')} /> Hospital</label>
//             </fieldset>
//           )}
//           <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
//           <label>Password<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? 'At least 6 characters' : 'Enter your password'} minLength={isRegister ? 6 : undefined} required /></label>
//           {isRegister && <label>Confirm password<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter your password" required /></label>}
//           <button className="button button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
//         </form>

//         <div className="auth-divider"><span>or continue with</span></div>
//         <button className="button button-outline auth-social" type="button" onClick={useGoogle} disabled={submitting || !isConfigured}>
//           <FaGoogle /> Continue with Google
//         </button>
//         <button className="button button-text auth-demo" type="button" onClick={useDemo} disabled={submitting}>Explore with local demo account</button>
//         <p className="auth-switch">
//           {isRegister ? 'Already have an account?' : 'New to CarePoint?'}{' '}
//           <Link to={isRegister ? detail.home : `/${role}/register`}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
//         </p>
//         {isRegister && ['doctor', 'pharmacy'].includes(role) && <p className="auth-footnote">Provider accounts start pending and only appear publicly after admin approval.</p>}
//       </div>
//     </section>
//   )
// }


//new file code for backend




import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaGoogle } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { Activity, ArrowLeft, ShieldCheck } from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import { usePageTitle } from '../../utils/pageTitle'

const roleDetails = {
  user: { label: 'Patient', noun: 'your care', home: '/user/login' },
  doctor: { label: 'Doctor or hospital', noun: 'your provider account', home: '/doctor/login' },
  pharmacy: { label: 'Pharmacy', noun: 'your pharmacy', home: '/pharmacy/login' },
}

export default function RoleAuthPage({ role, mode = 'login' }) {
  const isRegister = mode === 'register'
  const detail = roleDetails[role]

  const [name, setName] = useState('')
  const [providerType, setProviderType] = useState('doctor')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [bootstrapAvailable, setBootstrapAvailable] = useState(false)

  const {
    login,
    register,
    loginWithGoogle,
    startDemoSession,
    bootstrapAccount,
    bootstrapRequired,
    isDemoSession,
    isConfigured,
    user,
  } = useAuth()

  const location = useLocation()
  const navigate = useNavigate()

  const title = isRegister
    ? `Create ${detail.label.toLowerCase()} account`
    : 'Welcome back'

  usePageTitle(isRegister ? 'Create account' : `${detail.label} login`)

  const onAuthenticated = (profile) => {
    toast.success(
      isRegister && ['doctor', 'pharmacy'].includes(role)
        ? 'Application submitted. Your profile is pending approval.'
        : 'You are signed in.'
    )

    const destinations = {
      super_admin: '/admin',
      user: '/user',
      doctor: '/doctor',
      pharmacy: '/pharmacy',
    }

    navigate(
      location.state?.from?.pathname ||
        destinations[profile.role] ||
        '/login',
      {
        replace: true,
        state: { welcome: profile.name },
      }
    )
  }

  // Email and Password Login / Registration
  const submit = async (event) => {
    event.preventDefault()

    if (isRegister && password !== confirmPassword) {
      toast.error('The passwords do not match.')
      return
    }

    if (isRegister && password.length < 6) {
      toast.error('Use a password with at least 6 characters.')
      return
    }

    setSubmitting(true)

    try {
      const profile = isRegister
        ? await register({
            email: email.trim(),
            password,
            role,
            providerType,
            name: name.trim(),
          })
        : await login({
            email: email.trim(),
            password,
            requestedRole: role,
          })

      onAuthenticated(profile)
    } catch (error) {
      console.error('Authentication error:', error)
      if (error.code === 'ACCOUNT_SETUP_REQUIRED') {
        setBootstrapAvailable(true)
      }
      toast.error(error.message || 'Unable to continue. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // Google Login
  const useGoogle = async () => {
    setSubmitting(true)

    try {
      const profile = await loginWithGoogle({
        requestedRole: role,
        providerType,
      })

      onAuthenticated(profile)
    } catch (error) {
      console.error('Google authentication error:', error)
      if (error.code === 'ACCOUNT_SETUP_REQUIRED') {
        setBootstrapAvailable(true)
      }
      toast.error(error.message || 'Google sign-in did not complete.')
    } finally {
      setSubmitting(false)
    }
  }

  const setupAccount = async () => {
    setSubmitting(true)
    try {
      const profile = await bootstrapAccount({ role, providerType })
      onAuthenticated(profile)
    } catch (error) {
      toast.error(error.message || 'Unable to set up your CarePoint account.')
    } finally {
      setSubmitting(false)
    }
  }

  // Local Demo Login
  const useDemo = () => {
    try {
      const profile = startDemoSession({
        role,
        providerType,
      })

      onAuthenticated(profile)
    } catch (error) {
      console.error('Demo login error:', error)
      toast.error(error.message || 'Unable to start demo session.')
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <Link className="auth-back" to="/login">
          <ArrowLeft size={16} />
          All sign-in options
        </Link>

        <div className="auth-brand">
          <span className="brand-mark">
            <Activity size={21} />
          </span>
          <span>
            Care<span>Point</span>
          </span>
        </div>

        <span className="eyebrow">
          {detail.label} portal
        </span>

        <h1>{title}</h1>

        <p className="auth-subtitle">
          {isRegister
            ? `A simpler way to manage ${detail.noun}.`
            : `Sign in to continue to ${detail.noun}.`}
        </p>

        {!isConfigured && (
          <div className="demo-notice">
            <ShieldCheck size={17} />
            <span>
              Firebase is not configured. Use local demo mode,
              or configure Firebase in <code>.env</code> to use real authentication.
            </span>
          </div>
        )}

        <form className="auth-form" onSubmit={submit}>
          {isRegister && (
            <label>
              Full name
              <input
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
              />
            </label>
          )}

          {role === 'doctor' && (
            <fieldset className="provider-type">
              <legend>I am registering as</legend>

              <label>
                <input
                  type="radio"
                  name="providerType"
                  value="doctor"
                  checked={providerType === 'doctor'}
                  onChange={() => setProviderType('doctor')}
                />
                Doctor
              </label>

              <label>
                <input
                  type="radio"
                  name="providerType"
                  value="hospital"
                  checked={providerType === 'hospital'}
                  onChange={() => setProviderType('hospital')}
                />
                Hospital
              </label>
            </fieldset>
          )}

          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={
                isRegister ? 'At least 6 characters' : 'Enter your password'
              }
              minLength={isRegister ? 6 : undefined}
              required
            />
          </label>

          {isRegister && (
            <label>
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                required
              />
            </label>
          )}

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? 'Please wait…'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <div className="auth-divider">
          <span>or continue with</span>
        </div>

        <button
          className="button button-outline auth-social"
          type="button"
          onClick={useGoogle}
          disabled={submitting || !isConfigured}
        >
          <FaGoogle />
          Continue with Google
        </button>

        <button
          className="button button-text auth-demo"
          type="button"
          onClick={useDemo}
          disabled={submitting}
        >
          Explore with local demo account
        </button>

        <p className="auth-switch">
          {isRegister
            ? 'Already have an account?'
            : 'New to CarePoint?'}{' '}
          <Link to={isRegister ? detail.home : `/${role}/register`}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>

        {isRegister && ['doctor', 'pharmacy'].includes(role) && (
          <p className="auth-footnote">
            Provider accounts start pending and only appear publicly after admin approval.
          </p>
        )}
        {!isDemoSession &&
          role !== 'super_admin' &&
          user &&
          (bootstrapRequired || bootstrapAvailable) && (
            <div className="approval-notice">
              <strong>CarePoint account setup required</strong>
              <p>
                This Firebase account has no CarePoint profile yet. Confirm
                below to initialize a {role === 'user' ? 'patient' : role}
                {' '}account. Existing database roles and provider types cannot
                be changed by this step.
              </p>
              <button
                className="button button-primary"
                type="button"
                onClick={setupAccount}
                disabled={submitting}
              >
                {submitting ? 'Please wait…' : 'Set up CarePoint account'}
              </button>
            </div>
          )}
      </div>
    </section>
  )
}
