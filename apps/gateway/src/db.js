import dotenv from 'dotenv'
import pg from 'pg'

dotenv.config()

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export async function query(text, params) {
  return pool.query(text, params)
}

export async function getTenantBySlug(slug) {
  const result = await query('SELECT * FROM tenants WHERE slug = $1', [slug])
  return result.rows[0] ?? null
}

export async function createTenant({ slug, name }) {
  const result = await query(
    'INSERT INTO tenants (slug, name) VALUES ($1, $2) RETURNING *',
    [slug, name],
  )
  return result.rows[0]
}

export async function getUserByEmailAndRole({ email, role, tenantId }) {
  if (role === 'admin') {
    const result = await query(
      'SELECT * FROM users WHERE email = $1 AND role = $2',
      [email, role],
    )
    return result.rows[0] ?? null
  }

  const result = await query(
    'SELECT * FROM users WHERE email = $1 AND role = $2 AND tenant_id = $3',
    [email, role, tenantId],
  )
  return result.rows[0] ?? null
}

export async function createUser({ tenantId, role, fullName, email, passwordHash }) {
  const result = await query(
    'INSERT INTO users (tenant_id, role, full_name, email, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [tenantId, role, fullName, email, passwordHash],
  )
  return result.rows[0]
}
