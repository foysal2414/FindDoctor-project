import 'dotenv/config'
import { createApp } from './app.js'
import { prisma } from './config/database.js'
import { initializeFirebase } from './config/firebase.js'

const port = Number(process.env.PORT) || 5000
const app = createApp()

const server = app.listen(port, () => {
  console.log(`CarePoint backend listening on http://localhost:${port}`)
  console.log(
    initializeFirebase()
      ? 'Firebase Admin SDK initialized.'
      : 'Firebase Admin SDK is not configured yet.'
  )
})

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully.`)

  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
