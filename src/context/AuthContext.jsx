import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth'

import { apiRequest } from '../api/apiClient.js'
import { firebaseAuth, isFirebaseConfigured } from '../firebase/config'
import { AuthContext } from './contexts'
import { createAuthService } from './authService.js'
import { getUsers, saveUser, updateUser } from '../localStorage/users'
import { getDoctors } from '../localStorage/doctors'
import { getHospitals } from '../localStorage/hospitals'
import { logActivity } from '../localStorage/activity'

const DEMO_SESSION_KEY = 'finddoctor:demo-session'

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

function createFirebaseAuthService() {
  return createAuthService({
    request: apiRequest,
    createFirebaseUser: (email, password) =>
      createUserWithEmailAndPassword(firebaseAuth, email, password),
    updateFirebaseProfile: (firebaseUser, updates) =>
      updateFirebaseProfile(firebaseAuth, firebaseUser, updates),
    signInWithEmail: (email, password) =>
      signInWithEmailAndPassword(firebaseAuth, email, password),
    signInWithGoogle: () =>
      signInWithPopup(firebaseAuth, new GoogleAuthProvider()),
  })
}

export function AuthProvider({ children }) {
  const [initialDemoSession] = useState(restoreDemoSession)
  const [user, setUser] = useState(initialDemoSession.user)
  const [profile, setProfile] = useState(initialDemoSession.profile)
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [authError, setAuthError] = useState(null)
  const [bootstrapRequired, setBootstrapRequired] = useState(false)
  const [isDemoSession, setIsDemoSession] = useState(
    Boolean(initialDemoSession.user?.uid?.startsWith('demo-'))
  )
  const authService = useMemo(() => createFirebaseAuthService(), [])
  const authGeneration = useRef(0)
  const demoSessionActive = useRef(
    Boolean(initialDemoSession.user?.uid?.startsWith('demo-'))
  )

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined

    return onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      const generation = ++authGeneration.current

      if (!firebaseUser) {
        authService.clearProfile()

        if (demoSessionActive.current) {
          setLoading(false)
          return
        }

        setUser(null)
        setProfile(null)
        setAuthError(null)
        setBootstrapRequired(false)
        setIsDemoSession(false)
        setLoading(false)
        return
      }

      demoSessionActive.current = false
      window.localStorage.removeItem(DEMO_SESSION_KEY)
      setIsDemoSession(false)
      setUser(firebaseUser)
      setProfile(null)
      setAuthError(null)
      setBootstrapRequired(false)
      setLoading(true)

      authService
        .resolveProfile(firebaseUser)
        .then((backendProfile) => {
          if (authGeneration.current !== generation) return
          setProfile(backendProfile)
          setAuthError(null)
          setBootstrapRequired(false)
        })
        .catch((error) => {
          if (authGeneration.current !== generation) return
          setProfile(error.profile || null)
          setAuthError(error)
          setBootstrapRequired(error.code === 'ACCOUNT_SETUP_REQUIRED')
        })
        .finally(() => {
          if (authGeneration.current === generation) setLoading(false)
        })
    })
  }, [authService])

  const applyAuthenticatedResult = useCallback((result) => {
    demoSessionActive.current = false
    setIsDemoSession(false)
    window.localStorage.removeItem(DEMO_SESSION_KEY)
    setUser(result.user)
    setProfile(result.profile)
    setAuthError(null)
    setBootstrapRequired(false)
    return result.profile
  }, [])

  const applyAuthenticationError = useCallback((error) => {
    const firebaseUser = firebaseAuth?.currentUser
    if (firebaseUser) {
      demoSessionActive.current = false
      setIsDemoSession(false)
      setUser(firebaseUser)
      setProfile(error.profile || null)
      setBootstrapRequired(
        error.code === 'ACCOUNT_SETUP_REQUIRED' ||
          error.code === 'API_UNAVAILABLE' ||
          error.code === 'API_TIMEOUT' ||
          error.code === 'API_NOT_CONFIGURED'
      )
    }
    setAuthError(error)
  }, [])

  const register = useCallback(
    async ({ email, password, role, providerType, name }) => {
      if (!isFirebaseConfigured) {
        throw new Error(
          'Firebase is not configured. Add your Firebase web app settings to .env before registering.'
        )
      }

      setLoading(true)
      setAuthError(null)
      try {
        const result = await authService.register({
          email,
          password,
          role,
          providerType,
          name,
        })
        return applyAuthenticatedResult(result)
      } catch (error) {
        applyAuthenticationError(error)
        throw error
      } finally {
        setLoading(false)
      }
    },
    [applyAuthenticatedResult, applyAuthenticationError, authService]
  )

  const login = useCallback(
    async ({ email, password, requestedRole, providerType }) => {
      if (!isFirebaseConfigured) {
        throw new Error(
          'Firebase is not configured. Configure Firebase Authentication or use the clearly labeled local demo mode.'
        )
      }

      setLoading(true)
      setAuthError(null)
      try {
        const result = await authService.login({
          email,
          password,
          requestedRole,
          providerType,
        })
        return applyAuthenticatedResult(result)
      } catch (error) {
        applyAuthenticationError(error)
        throw error
      } finally {
        setLoading(false)
      }
    },
    [applyAuthenticatedResult, applyAuthenticationError, authService]
  )

  const loginWithGoogle = useCallback(
    async ({ requestedRole, providerType }) => {
      if (!isFirebaseConfigured) {
        throw new Error(
          'Google sign-in requires Firebase configuration. Add your Firebase web app settings to .env.'
        )
      }

      setLoading(true)
      setAuthError(null)
      try {
        const result = await authService.loginWithGoogle({
          requestedRole,
          providerType,
        })
        return applyAuthenticatedResult(result)
      } catch (error) {
        applyAuthenticationError(error)
        throw error
      } finally {
        setLoading(false)
      }
    },
    [applyAuthenticatedResult, applyAuthenticationError, authService]
  )

  const bootstrapAccount = useCallback(
    async ({ role, providerType }) => {
      const firebaseUser = firebaseAuth?.currentUser
      if (!firebaseUser || isDemoSession) {
        throw new Error('Sign in with Firebase before setting up an account.')
      }

      setLoading(true)
      setAuthError(null)
      try {
        const backendProfile = await authService.synchronizeProfile(
          firebaseUser,
          { role, providerType }
        )
        return applyAuthenticatedResult({
          user: firebaseUser,
          profile: backendProfile,
        })
      } catch (error) {
        applyAuthenticationError(error)
        throw error
      } finally {
        setLoading(false)
      }
    },
    [
      applyAuthenticatedResult,
      applyAuthenticationError,
      authService,
      isDemoSession,
    ]
  )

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

      if (!existing) saveUser(demoProfile)

      window.localStorage.setItem(
        DEMO_SESSION_KEY,
        JSON.stringify({ user: demoUser, profile: demoProfile })
      )

      demoSessionActive.current = true
      setIsDemoSession(true)
      setUser(demoUser)
      setProfile(demoProfile)
      setAuthError(null)
      setBootstrapRequired(false)
      setLoading(false)

      logActivity(`${role} demo session started`, uid)

      return demoProfile
    },
    []
  )

  const logout = useCallback(async () => {
    await authService.logout(
      firebaseAuth && isFirebaseConfigured
        ? () => signOut(firebaseAuth)
        : undefined
    )
    authGeneration.current += 1
    demoSessionActive.current = false
    window.localStorage.removeItem(DEMO_SESSION_KEY)
    setUser(null)
    setProfile(null)
    setAuthError(null)
    setBootstrapRequired(false)
    setIsDemoSession(false)
    setLoading(false)
  }, [authService])

  const updateProfile = useCallback(
    (updates) => {
      if (!profile) {
        throw new Error('You must be signed in to update a profile.')
      }

      const safeUpdates = { ...updates }
      for (const field of [
        'id',
        'uid',
        'firebaseUid',
        'role',
        'blocked',
        'status',
        'providerType',
      ]) {
        delete safeUpdates[field]
      }

      const localProfile =
        getUsers().find((record) => record.uid === profile.uid) || null
      const nextProfile = { ...profile, ...safeUpdates }

      if (localProfile) {
        updateUser(localProfile.id, safeUpdates)
      } else if (isDemoSession) {
        saveUser(nextProfile)
      }

      setProfile(nextProfile)

      if (isDemoSession && user) {
        window.localStorage.setItem(
          DEMO_SESSION_KEY,
          JSON.stringify({ user, profile: nextProfile })
        )
      } else if (user?.uid) {
        const cachedProfile = getUsers().find(
          (record) => record.uid === user.uid
        )
        if (!cachedProfile) saveUser(nextProfile)
      }

      return nextProfile
    },
    [isDemoSession, profile, user]
  )

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      authError,
      bootstrapRequired,
      isDemoSession,
      isConfigured: isFirebaseConfigured,
      dashboardPath: profile ? dashboardPath(profile.role) : '/login',
      register,
      login,
      loginWithGoogle,
      bootstrapAccount,
      startDemoSession,
      logout,
      updateProfile,
    }),
    [
      user,
      profile,
      loading,
      authError,
      bootstrapRequired,
      isDemoSession,
      register,
      login,
      loginWithGoogle,
      bootstrapAccount,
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
