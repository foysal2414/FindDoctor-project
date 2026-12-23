import { firebaseAdmin } from '../config/firebase.js'
import { httpError } from '../utils/httpErrors.js'
import { getUserByFirebaseUid } from '../services/userService.js'

export function createAuthenticate({
  firebaseAdmin: admin = firebaseAdmin,
  lookupUser = getUserByFirebaseUid,
} = {}) {
  return function authenticate(req, res, next) {
    Promise.resolve()
      .then(async () => {
        const authorization = req.headers.authorization

        if (!authorization?.startsWith('Bearer ')) {
          throw httpError(
            401,
            'AUTHORIZATION_REQUIRED',
            'A Firebase bearer token is required.'
          )
        }

        if (!admin) {
          throw httpError(
            503,
            'FIREBASE_NOT_CONFIGURED',
            'Firebase Admin SDK is not configured on the backend.'
          )
        }

        const token = authorization.slice('Bearer '.length).trim()
        if (!token) {
          throw httpError(401, 'INVALID_TOKEN', 'The bearer token is empty.')
        }

        let decodedToken
        try {
          decodedToken = await admin.auth().verifyIdToken(token, true)
        } catch {
          throw httpError(
            401,
            'INVALID_FIREBASE_TOKEN',
            'The Firebase ID token is missing, expired, or invalid.'
          )
        }

        if (typeof decodedToken?.uid !== 'string' || !decodedToken.uid) {
          throw httpError(
            401,
            'INVALID_FIREBASE_TOKEN',
            'The Firebase identity is invalid.'
          )
        }

        let authenticatedUser
        try {
          authenticatedUser = await lookupUser(decodedToken.uid)
        } catch (error) {
          if (error.status === 404) {
            authenticatedUser = null
          } else {
            throw error
          }
        }

        req.firebaseUser = decodedToken
        req.user = authenticatedUser
        next()
      })
      .catch(next)
  }
}

export const authenticate = createAuthenticate()
