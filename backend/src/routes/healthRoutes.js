import { Router } from 'express'
import { prisma } from '../config/database.js'

const router = Router()

router.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`

    return res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        service: 'CarePoint backend',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    return res.status(503).json({
      success: false,
      data: {
        status: 'degraded',
        service: 'CarePoint backend',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      },
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'The PostgreSQL database could not be reached.',
      },
    })
  }
})

export default router
