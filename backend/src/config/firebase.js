import fs from 'node:fs'
import admin from 'firebase-admin'

function getCredential() {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH

  if (serviceAccountPath) {
    const serviceAccount = JSON.parse(
      fs.readFileSync(serviceAccountPath, 'utf8')
    )

    return admin.credential.cert(serviceAccount)
  }

  const projectId = process.env.FIREBASE_PROJECT_ID
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (projectId && clientEmail && privateKey) {
    return admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    })
  }

  return null
}

export function initializeFirebase() {
  if (admin.apps.length) return admin

  const credential = getCredential()
  if (!credential) {
    return null
  }

  admin.initializeApp({ credential })
  return admin
}

export const firebaseAdmin = initializeFirebase()
