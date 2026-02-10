import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'
const JWT_ISSUER = process.env.JWT_ISSUER || 'multitenant-platform'
const JWT_AUDIENCE = process.env.JWT_AUDIENCE || 'multitenant-clients'

export async function hashPassword(password) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash)
}

export function signToken({ userId, role, tenantId, email }) {
  return jwt.sign(
    { role, tenantId, email },
    JWT_SECRET,
    {
      subject: userId,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: '1h',
    },
  )
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET, {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })
}
