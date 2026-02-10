import { Navigate, useLocation } from 'react-router-dom'
import { Role, useAuth } from './AuthContext'

type RequireAuthProps = {
  children: React.ReactNode
  roles: Role[]
}

export function RequireAuth({ children, roles }: RequireAuthProps) {
  const auth = useAuth()
  const location = useLocation()

  if (!auth.accessToken || !auth.role) {
    return <Navigate to="/" state={{ from: location }} replace />
  }

  if (!roles.includes(auth.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}
