import express from 'express'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

const CORE_SERVICE_URL = process.env.CORE_SERVICE_URL || 'http://localhost:5000'

router.get('/summary', requireAuth(['tenant']), async (req, res) => {
  const tenantHeader = String(req.headers['x-tenant-id'] || '').trim()

  if (!tenantHeader || tenantHeader !== req.user.tenantId) {
    return res.status(403).json({ message: 'Tenant mismatch.' })
  }

  const response = await fetch(`${CORE_SERVICE_URL}/v1/tenants/${tenantHeader}/summary`, {
    headers: {
      Authorization: req.headers.authorization,
    },
  })

  if (!response.ok) {
    return res.status(502).json({ message: 'Core service unavailable.' })
  }

  const payload = await response.json()
  return res.json(payload)
})

export default router
