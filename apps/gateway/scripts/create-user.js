import dotenv from 'dotenv'
import { createUser, getTenantBySlug, getUserByEmailAndRole } from '../src/db.js'
import { hashPassword } from '../src/security.js'

dotenv.config()

const role = process.env.USER_ROLE
const email = process.env.USER_EMAIL
const password = process.env.USER_PASSWORD
const fullName = process.env.USER_NAME || null
const tenantSlug = process.env.TENANT_SLUG || null

if (!role || !email || !password) {
  console.error('Set USER_ROLE, USER_EMAIL, USER_PASSWORD in your environment.')
  process.exit(1)
}

const run = async () => {
  let tenant = null
  if (role === 'tenant' || role === 'client') {
    if (!tenantSlug) {
      console.error('Set TENANT_SLUG for tenant or client users.')
      process.exit(1)
    }
    tenant = await getTenantBySlug(tenantSlug)
    if (!tenant) {
      console.error('Tenant not found.')
      process.exit(1)
    }
  }

  const existing = await getUserByEmailAndRole({
    email,
    role,
    tenantId: tenant?.id ?? null,
  })

  if (existing) {
    console.log('User already exists.')
    return
  }

  const passwordHash = await hashPassword(password)
  const user = await createUser({
    tenantId: tenant?.id ?? null,
    role,
    fullName,
    email,
    passwordHash,
  })

  console.log('User created:', user.email, user.role)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
