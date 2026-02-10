import dotenv from 'dotenv'
import { createTenant, getTenantBySlug } from '../src/db.js'

dotenv.config()

const slug = process.env.TENANT_SLUG
const name = process.env.TENANT_NAME || slug

if (!slug) {
  console.error('Set TENANT_SLUG in your environment.')
  process.exit(1)
}

const run = async () => {
  const existing = await getTenantBySlug(slug)
  if (existing) {
    console.log('Tenant already exists:', existing.slug)
    return
  }
  const tenant = await createTenant({ slug, name })
  console.log('Tenant created:', tenant.slug)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
