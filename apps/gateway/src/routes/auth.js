import express from 'express'
import { createTenant, createUser, getTenantBySlug, getUserByEmailAndRole } from '../db.js'
import { hashPassword, signToken, verifyPassword } from '../security.js'

const router = express.Router()

const asyncHandler =
  (handler) =>
  (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next)

router.post(
  '/register',
  asyncHandler(async (req, res) => {
  const { role, fullName, tenantSlug, email, password } = req.body ?? {}

  if (role !== 'client') {
    return res.status(400).json({ message: 'Only client registration is supported.' })
  }

  if (!tenantSlug || !email || !password || !fullName) {
    return res.status(400).json({ message: 'Missing required fields.' })
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters.' })
  }

  const tenant = await getTenantBySlug(tenantSlug)
  if (!tenant) {
    return res.status(404).json({ message: 'Tenant not found. Contact your tenant admin.' })
  }

  const existing = await getUserByEmailAndRole({
    email,
    role: 'client',
    tenantId: tenant.id,
  })

  if (existing) {
    return res.status(409).json({ message: 'Account already exists.' })
  }

  const passwordHash = await hashPassword(password)
  const user = await createUser({
    tenantId: tenant.id,
    role: 'client',
    fullName,
    email,
    passwordHash,
  })

  const accessToken = signToken({
    userId: user.id,
    role: user.role,
    tenantId: tenant.slug,
    email: user.email,
  })

  return res.json({
    accessToken,
    role: user.role,
    tenantId: tenant.slug,
    userEmail: user.email,
  })
  }),
)

router.post(
  '/login',
  asyncHandler(async (req, res) => {
  const { role, tenantSlug, email, password } = req.body ?? {}

  if (!role || !email || !password) {
    return res.status(400).json({ message: 'Missing required fields.' })
  }
  if (!['client', 'tenant', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role.' })
  }

  let tenant = null
  if (role === 'client' || role === 'tenant') {
    if (!tenantSlug) {
      return res.status(400).json({ message: 'Tenant is required.' })
    }
    tenant = await getTenantBySlug(tenantSlug)
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found.' })
    }
  }

  const user = await getUserByEmailAndRole({
    email,
    role,
    tenantId: tenant?.id ?? null,
  })

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials.' })
  }

  const valid = await verifyPassword(password, user.password_hash)
  if (!valid) {
    return res.status(401).json({ message: 'Invalid credentials.' })
  }

  const accessToken = signToken({
    userId: user.id,
    role: user.role,
    tenantId: tenant?.slug ?? null,
    email: user.email,
  })

  return res.json({
    accessToken,
    role: user.role,
    tenantId: tenant?.slug ?? null,
    userEmail: user.email,
  })
  }),
)

export default router
