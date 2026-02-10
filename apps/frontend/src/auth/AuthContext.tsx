import { createContext, useContext, useMemo, useState } from 'react'

export type Role = 'client' | 'tenant' | 'admin'

type AuthState = {
  role: Role | null
  accessToken: string | null
  tenantId: string | null
  userEmail: string | null
}

type AuthContextValue = AuthState & {
  login: (payload: {
    role: Role
    accessToken: string
    tenantId?: string | null
    userEmail?: string | null
  }) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const initialState: AuthState = {
  role: null,
  accessToken: null,
  tenantId: null,
  userEmail: null,
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(initialState)

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login: ({ role, accessToken, tenantId = null, userEmail = null }) => {
        setState({ role, accessToken, tenantId, userEmail })
      },
      logout: () => setState(initialState),
    }),
    [state],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
