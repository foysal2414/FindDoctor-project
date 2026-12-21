
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'

import { firebaseAuth, isFirebaseConfigured } from '../firebase/config'
import { AuthContext } from './contexts'
import { getUsers, saveUser, updateUser } from '../localStorage/users'
import { getDoctors } from '../localStorage/doctors'
import { getHospitals } from '../localStorage/hospitals'
import { logActivity } from '../localStorage/activity'

const DEMO_SESSION_KEY = 'finddoctor:demo-session'

const SUPER_ADMIN_EMAILS = (import.meta.env.VITE_SUPER_ADMIN_EMAILS || '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean)

function profileFor(uid) {
  return getUsers().find((record) => record.uid === uid) || null
}

function restoreDemoSession() {
  try {
    const demo = JSON.parse(
      window.localStorage.getItem(DEMO_SESSION_KEY) || 'null'
    )

    return {
      user: demo?.user || null,
      profile: demo?.profile || null,
    }
  } catch (error) {
    console.error('Unable to restore the local demo session.', error)

    return {
      user: null,
      profile: null,
    }
  }
}

function dashboardPath(role) {
  return `/${role === 'super_admin' ? 'admin' : role}`
}

function getDefaultDemoProviderId(providerType) {
  const providers =
    providerType === 'hospital' ? getHospitals() : getDoctors()

  return (
    providers.find((provider) => provider.status === 'approved')?.id ||
    providers[0]?.id
  )
}

export function AuthProvider({ children }) {
  const [initialDemoSession] = useState(restoreDemoSession)
  const [user, setUser] = useState(initialDemoSession.user)
  const [profile, setProfile] = useState(initialDemoSession.profile)
  const [loading, setLoading] = useState(isFirebaseConfigured)

  // Create or retrieve an existing user profile.
  // Declared before hooks and callbacks that depend on it.
  const establishProfile = useCallback(
    (identity, role, providerType, name) => {
      const existing = profileFor(identity.uid)

      if (existing) return existing

      const created = saveUser({
        uid: identity.uid,
        email: identity.email || '',
        name:
          name ||
          identity.displayName ||
          identity.email?.split('@')[0] ||
          'CarePoint member',
        role,

        ...(role === 'doctor'
          ? {
              providerType: providerType || 'doctor',
              status: 'pending',
            }
          : {}),

        ...(role === 'pharmacy' ? { status: 'pending' } : {}),

        createdAt: new Date().toISOString(),
        blocked: false,
      })

      logActivity(`${role} account created`, identity.uid)

      return created
    },
    []
  )

  // Listen for Firebase authentication state changes.
  useEffect(() => {
    if (!isFirebaseConfigured) return undefined

    return onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      setUser(firebaseUser)
      setProfile(firebaseUser ? profileFor(firebaseUser.uid) : null)
      setLoading(false)
    })
  }, [])

  // Email and password registration.
  const register = useCallback(
    async ({ email, password, role, providerType, name }) => {
      if (!isFirebaseConfigured) {
        throw new Error(
          'Firebase is not configured. Add your Firebase web app settings to .env before registering.'
        )
      }

      const credential = await createUserWithEmailAndPassword(
        firebaseAuth,
        email,
        password
      )

      const nextProfile = establishProfile(
        credential.user,
        role,
        providerType,
        name
      )

      setUser(credential.user)
      setProfile(nextProfile)

      return nextProfile
    },
    [establishProfile]
  )

  // Email and password login.
  const login = useCallback(async ({ email, password, requestedRole }) => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured. Configure Firebase Authentication or use the clearly labeled local demo mode.'
      )
    }

    if (requestedRole === 'super_admin' && !SUPER_ADMIN_EMAILS.length) {
      throw new Error(
        'Admin access is not configured. Set VITE_SUPER_ADMIN_EMAILS and provision an allowlisted email in Firebase Authentication.'
      )
    }

    if (
      requestedRole === 'super_admin' &&
      !SUPER_ADMIN_EMAILS.includes(email.trim().toLowerCase())
    ) {
      throw new Error(
        'This email is not allowlisted for administrator access.'
      )
    }

    const credential = await signInWithEmailAndPassword(
      firebaseAuth,
      email,
      password
    )

    const existing = profileFor(credential.user.uid)

    if (!existing) {
      await signOut(firebaseAuth)

      throw new Error(
        'This account has no CarePoint role profile. Register it first; login cannot assign or change roles.'
      )
    }

    if (existing.role !== requestedRole) {
      await signOut(firebaseAuth)

      throw new Error(
        `This account belongs to the ${existing.role.replace('_', ' ')} role. Use that role's login page.`
      )
    }

    if (existing.blocked) {
      await signOut(firebaseAuth)

      throw new Error(
        'This account is currently blocked. Contact CarePoint support.'
      )
    }

    setUser(credential.user)
    setProfile(existing)

    return existing
  }, [])

  // Google login.
  const loginWithGoogle = useCallback(
    async ({ requestedRole, providerType }) => {
      if (!isFirebaseConfigured) {
        throw new Error(
          'Google sign-in requires Firebase configuration. Add your Firebase web app settings to .env.'
        )
      }

      if (requestedRole === 'super_admin' && !SUPER_ADMIN_EMAILS.length) {
        throw new Error(
          'Admin access is not configured. Set VITE_SUPER_ADMIN_EMAILS in .env.'
        )
      }

      const credential = await signInWithPopup(
        firebaseAuth,
        new GoogleAuthProvider()
      )

      if (requestedRole === 'super_admin') {
        const googleEmail = credential.user.email?.trim().toLowerCase()

        if (!googleEmail || !SUPER_ADMIN_EMAILS.includes(googleEmail)) {
          await signOut(firebaseAuth)

          throw new Error(
            'This Google account is not allowlisted for administrator access.'
          )
        }

        const existingAdmin =
          profileFor(credential.user.uid) ||
          getUsers().find(
            (record) => record.email?.toLowerCase() === googleEmail
          ) ||
          null

        if (!existingAdmin) {
          await signOut(firebaseAuth)

          throw new Error(
            'No existing CarePoint Super Admin role profile was found for this account.'
          )
        }

        if (existingAdmin.role !== 'super_admin') {
          await signOut(firebaseAuth)

          throw new Error(
            'This account does not have the Super Admin role.'
          )
        }

        if (existingAdmin.blocked) {
          await signOut(firebaseAuth)

          throw new Error('This account is currently blocked.')
        }

        const verifiedAdmin =
          existingAdmin.uid === credential.user.uid
            ? existingAdmin
            : updateUser(existingAdmin.id, {
                uid: credential.user.uid,
              })

        setUser(credential.user)
        setProfile(verifiedAdmin)

        return verifiedAdmin
      }

      let existing = profileFor(credential.user.uid)

      if (!existing && credential.user.email) {
        existing =
          getUsers().find(
            (record) =>
              record.email?.toLowerCase() ===
              credential.user.email.toLowerCase()
          ) || null

        if (existing) {
          existing = updateUser(existing.id, {
            uid: credential.user.uid,
          })
        }
      }

      if (existing && existing.role !== requestedRole) {
        await signOut(firebaseAuth)

        throw new Error(
          `This Google account already has the ${existing.role.replace('_', ' ')} role. Login cannot change an existing role.`
        )
      }

      if (existing?.blocked) {
        await signOut(firebaseAuth)

        throw new Error(
          'This account is currently blocked. Contact CarePoint support.'
        )
      }

      const nextProfile =
        existing ||
        establishProfile(
          credential.user,
          requestedRole,
          providerType
        )

      setUser(credential.user)
      setProfile(nextProfile)

      return nextProfile
    },
    [establishProfile]
  )

  // Local demo session.
  const startDemoSession = useCallback(
    ({ role, providerType = 'doctor' }) => {
      const uid = `demo-${role}`

      const demoUser = {
        uid,
        email: `${role}@finddoctor.local`,
        displayName: `Demo ${role.replace('_', ' ')}`,
      }

      const existing = profileFor(uid)

      const providerId =
        role === 'doctor'
          ? getDefaultDemoProviderId(providerType)
          : undefined

      let demoProfile = existing || {
        id: uid,
        uid,
        email: demoUser.email,
        name: demoUser.displayName,
        role,

        ...(role === 'doctor'
          ? {
              providerType,
              status: 'approved',
              ...(providerId ? { providerId } : {}),
            }
          : {}),

        ...(role === 'pharmacy'
          ? {
              status: 'approved',
              pharmacyId: 'pharmacy-1',
            }
          : {}),

        createdAt: new Date().toISOString(),
        blocked: false,
      }

      if (
        role === 'doctor' &&
        providerId &&
        (!demoProfile.providerId ||
          demoProfile.providerType !== providerType)
      ) {
        demoProfile = existing
          ? updateUser(existing.id, {
              providerId,
              providerType,
            })
          : demoProfile
      }

      if (role === 'pharmacy' && !demoProfile.pharmacyId) {
        demoProfile = updateUser(demoProfile.id, {
          pharmacyId: 'pharmacy-1',
        })
      }

      if (!existing) {
        saveUser(demoProfile)
      }

      window.localStorage.setItem(
        DEMO_SESSION_KEY,
        JSON.stringify({
          user: demoUser,
          profile: demoProfile,
        })
      )

      setUser(demoUser)
      setProfile(demoProfile)

      logActivity(`${role} demo session started`, uid)

      return demoProfile
    },
    []
  )

  // Logout.
  const logout = useCallback(async () => {
    if (firebaseAuth && isFirebaseConfigured) {
      await signOut(firebaseAuth)
    }

    window.localStorage.removeItem(DEMO_SESSION_KEY)

    setUser(null)
    setProfile(null)
  }, [])

  // Update user profile.
  const updateProfile = useCallback(
    (updates) => {
      if (!profile) {
        throw new Error('You must be signed in to update a profile.')
      }

      const safeUpdates = { ...updates }

      delete safeUpdates.id
      delete safeUpdates.uid
      delete safeUpdates.role
      delete safeUpdates.blocked
      delete safeUpdates.status
      delete safeUpdates.providerType

      const nextProfile = updateUser(profile.id, safeUpdates)

      setProfile(nextProfile)

      if (user?.uid?.startsWith('demo-')) {
        window.localStorage.setItem(
          DEMO_SESSION_KEY,
          JSON.stringify({
            user,
            profile: nextProfile,
          })
        )
      }

      return nextProfile
    },
    [profile, user]
  )

  // Context value.
  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      isConfigured: isFirebaseConfigured,
      dashboardPath: profile
        ? dashboardPath(profile.role)
        : '/login',

      register,
      login,
      loginWithGoogle,
      startDemoSession,
      logout,
      updateProfile,
    }),
    [
      user,
      profile,
      loading,
      register,
      login,
      loginWithGoogle,
      startDemoSession,
      logout,
      updateProfile,
    ]
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
