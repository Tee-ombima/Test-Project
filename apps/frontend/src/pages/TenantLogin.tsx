import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../auth/AuthContext'
import { login } from '../api/auth'

const initialForm = {
  tenantSlug: '',
  email: '',
  password: '',
  remember: true,
}

export function TenantLogin() {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const auth = useAuth()
  const navigate = useNavigate()

  const heroHighlights = useMemo(
    () => [
      { label: 'Tenants managed', value: '420' },
      { label: 'SLA compliance', value: '99.97%' },
      { label: 'Catalog variants', value: '8 regions' },
    ],
    [],
  )

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, checked, value } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const run = async () => {
      const tenantSlug = form.tenantSlug.trim().toLowerCase()
      const email = form.email.trim()
      try {
        const response = await login({
          role: 'tenant',
          tenantSlug,
          email,
          password: form.password,
        })
        auth.login({
          role: response.role,
          accessToken: response.accessToken,
          tenantId: response.tenantId ?? null,
          userEmail: response.userEmail,
        })
        navigate('/tenant/dashboard')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Login failed.')
      }
    }
    void run()
  }

  return (
    <AuthLayout
      roleLabel="Tenant Console"
      heroTitle="Manage pricing, catalog rules, and client onboarding."
      heroBody="Use the tenant console to govern your region-specific catalog and client access."
      heroHighlights={heroHighlights}
    >
      <h2>Tenant sign in</h2>
      <p>Authenticate to manage your tenant workspace.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {error && (
          <p className="auth-error" role="status">
            {error}
          </p>
        )}
        <div className="form-row">
          <label htmlFor="tenantSlug">Tenant ID</label>
          <input
            id="tenantSlug"
            name="tenantSlug"
            type="text"
            placeholder="us-east"
            value={form.tenantSlug}
            onChange={handleChange}
            autoComplete="organization"
            autoCapitalize="none"
            autoCorrect="off"
            maxLength={64}
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="email">Admin email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="tenant-admin@company.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            inputMode="email"
            maxLength={254}
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="At least 10 characters"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            minLength={8}
            maxLength={128}
            required
          />
        </div>

        <div className="form-inline">
          <label htmlFor="remember">
            <input
              id="remember"
              name="remember"
              type="checkbox"
              checked={form.remember}
              onChange={handleChange}
            />
            Keep me signed in
          </label>
          <a href="#">Request reset</a>
        </div>

        <button className="auth-submit" type="submit">
          Sign in to tenant
        </button>
      </form>
    </AuthLayout>
  )
}
