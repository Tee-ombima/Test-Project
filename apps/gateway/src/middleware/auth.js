import { verifyToken } from '../security.js'

export function requireAuth(roles = []) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || ''
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

    if (!token) {
      return res.status(401).json({ message: 'Missing token.' })
    }

    try {
      const decoded = verifyToken(token)
      req.user = decoded

      if (roles.length > 0 && !roles.includes(decoded.role)) {
        return res.status(403).json({ message: 'Forbidden.' })
      }

      return next()
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token.' })
    }
  }
}
