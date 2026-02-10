import { apiRequest } from './http'

export type AuthResponse = {
  accessToken: string
  role: 'client' | 'tenant' | 'admin'
  tenantId?: string | null
  userEmail: string
}

export type RegisterPayload = {
  role: 'client'
  fullName: string
  tenantSlug: string
  email: string
  password: string
}

export type LoginPayload = {
  role: 'client' | 'tenant' | 'admin'
  tenantSlug?: string
  email: string
  password: string
}

export function registerClient(payload: RegisterPayload) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function login(payload: LoginPayload) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
