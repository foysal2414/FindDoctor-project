import { ApiError } from '../api/apiClient.js'

export class AuthFlowError extends Error {
  constructor(message, { code = 'AUTHENTICATION_ERROR', cause, profile } = {}) {
    super(message, { cause })
    this.name = 'AuthFlowError'
    this.code = code
    this.profile = profile
  }
}

export function mapBackendProfile(user) {
  if (
    !user ||
    typeof user.id !== 'string' ||
    typeof user.firebaseUid !== 'string' ||
    typeof user.role !== 'string'
  ) {
    throw new AuthFlowError('The backend returned an invalid account profile.', {
      code: 'INVALID_ACCOUNT_PROFILE',
    })
  }

  return {
    ...user,
    uid: user.firebaseUid,
    providerType:
      typeof user.providerType === 'string'
        ? user.providerType.toLowerCase()
        : null,
    phone: user.profile?.phone ?? null,
    address: user.profile?.address ?? null,
    dateOfBirth: user.profile?.dateOfBirth ?? null,
    gender: user.profile?.gender ?? null,
    imageUrl: user.profile?.imageUrl ?? null,
  }
}

export function createAuthService({
  request,
  createFirebaseUser,
  updateFirebaseProfile,
  signInWithEmail,
  signInWithGoogle,
}) {
  const profileRequests = new Map()
  const synchronizationRequests = new Map()
  const synchronizedProfiles = new Map()

  function requireFirebaseUser(firebaseUser) {
    if (typeof firebaseUser?.uid !== 'string' || !firebaseUser.uid) {
      throw new AuthFlowError('A Firebase-authenticated user is required.', {
        code: 'AUTHENTICATION_REQUIRED',
      })
    }
  }

  function cacheProfile(firebaseUser, profile) {
    profileRequests.set(firebaseUser.uid, Promise.resolve(profile))
    return profile
  }

  async function resolveProfile(firebaseUser, { forceRefresh = false } = {}) {
    requireFirebaseUser(firebaseUser)

    if (!forceRefresh && profileRequests.has(firebaseUser.uid)) {
      return profileRequests.get(firebaseUser.uid)
    }

    const pending = (async () => {
      const data = await request('/auth/me', { user: firebaseUser })
      return mapBackendProfile(data?.user)
    })()

    profileRequests.set(firebaseUser.uid, pending)

    try {
      return await pending
    } catch (error) {
      if (profileRequests.get(firebaseUser.uid) === pending) {
        profileRequests.delete(firebaseUser.uid)
      }

      if (error instanceof ApiError && error.status === 404) {
        throw new AuthFlowError(
          'This Firebase account does not yet have a CarePoint account. Confirm setup to continue.',
          { code: 'ACCOUNT_SETUP_REQUIRED', cause: error }
        )
      }

      throw error
    }
  }

  async function synchronizeProfile(firebaseUser, { role, providerType } = {}) {
    requireFirebaseUser(firebaseUser)

    if (!['user', 'doctor', 'pharmacy'].includes(role)) {
      throw new AuthFlowError(
        'Only patient, doctor, or pharmacy accounts can be initialized here.',
        { code: 'INVALID_INITIAL_ROLE' }
      )
    }

    const body = { role }
    if (role === 'doctor' && providerType !== undefined) {
      body.providerType = providerType.toUpperCase()
    }

    const previousSync = synchronizationRequests.get(firebaseUser.uid)
    if (previousSync) {
      if (JSON.stringify(previousSync.body) !== JSON.stringify(body)) {
        throw new AuthFlowError(
          'Another account setup request is already in progress.',
          { code: 'ACCOUNT_SETUP_IN_PROGRESS' }
        )
      }
      return previousSync.promise
    }

    const previouslySynchronized = synchronizedProfiles.get(firebaseUser.uid)
    if (previouslySynchronized) {
      validateRequestedRole(previouslySynchronized, role, providerType)
      return previouslySynchronized
    }

    const pending = (async () => {
      const data = await request('/auth/sync', {
        method: 'POST',
        body,
        user: firebaseUser,
      })
      const profile = mapBackendProfile(data?.user)
      synchronizedProfiles.set(firebaseUser.uid, profile)
      return cacheProfile(firebaseUser, profile)
    })()
    synchronizationRequests.set(firebaseUser.uid, { body, promise: pending })

    try {
      return await pending
    } finally {
      if (synchronizationRequests.get(firebaseUser.uid)?.promise === pending) {
        synchronizationRequests.delete(firebaseUser.uid)
      }
    }
  }

  function validateRequestedRole(profile, requestedRole) {
    if (requestedRole && profile.role !== requestedRole) {
      throw new AuthFlowError(
        `This account belongs to the ${profile.role.replace('_', ' ')} role.`,
        { code: 'ROLE_MISMATCH', profile }
      )
    }

  }

  async function register({ email, password, role, providerType, name }) {
    if (typeof createFirebaseUser !== 'function') {
      throw new AuthFlowError('Firebase registration is unavailable.', {
        code: 'FIREBASE_NOT_CONFIGURED',
      })
    }

    const credential = await createFirebaseUser(email, password)
    const firebaseUser = credential.user

    if (name?.trim() && typeof updateFirebaseProfile === 'function') {
      await updateFirebaseProfile(firebaseUser, { displayName: name.trim() })
      await firebaseUser.getIdToken(true)
    }

    const profile = await synchronizeProfile(firebaseUser, {
      role,
      providerType,
    })
    return { user: firebaseUser, profile }
  }

  async function login({ email, password, requestedRole }) {
    if (typeof signInWithEmail !== 'function') {
      throw new AuthFlowError('Firebase sign-in is unavailable.', {
        code: 'FIREBASE_NOT_CONFIGURED',
      })
    }

    const credential = await signInWithEmail(email, password)
    const profile = await resolveProfile(credential.user)
    validateRequestedRole(profile, requestedRole)
    return { user: credential.user, profile }
  }

  async function loginWithGoogle({ requestedRole }) {
    if (typeof signInWithGoogle !== 'function') {
      throw new AuthFlowError('Google sign-in is unavailable.', {
        code: 'FIREBASE_NOT_CONFIGURED',
      })
    }

    const credential = await signInWithGoogle()
    const profile = await resolveProfile(credential.user)
    validateRequestedRole(profile, requestedRole)
    return { user: credential.user, profile }
  }

  function clearProfile(firebaseUser) {
    if (firebaseUser?.uid) {
      profileRequests.delete(firebaseUser.uid)
      synchronizationRequests.delete(firebaseUser.uid)
      synchronizedProfiles.delete(firebaseUser.uid)
    } else {
      profileRequests.clear()
      synchronizationRequests.clear()
      synchronizedProfiles.clear()
    }
  }

  async function logout(signOutFirebase) {
    if (typeof signOutFirebase === 'function') {
      await signOutFirebase()
    }
    clearProfile()
  }

  return {
    login,
    loginWithGoogle,
    register,
    resolveProfile,
    synchronizeProfile,
    clearProfile,
    logout,
  }
}
