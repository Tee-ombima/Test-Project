import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../auth/AuthContext'
import { login, registerClient } from '../api/auth'

type Mode = 'login' | 'register'

const initialForm = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  tenantSlug: '',
  remember: true,
}

export function ClientLogin() {
  const [mode, setMode] = useState<Mode>('login')
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const auth = useAuth()
  const navigate = useNavigate()

  const heroHighlights = useMemo(
    () => [
      { label: 'Tenants onboarded', value: '42' },
      { label: 'Client spaces active', value: '18,204' },
      { label: 'Average response time', value: '1.6s' },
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
      if (mode === 'register' && form.password !== form.confirmPassword) {
        setError('Passwords do not match.')
        return
      }

      const email = form.email.trim()
      const tenantSlug = form.tenantSlug.trim().toLowerCase()
      const fullName = form.fullName.trim()

      try {
        const response =
          mode === 'register'
            ? await registerClient({
                role: 'client',
                fullName,
                tenantSlug,
                email,
                password: form.password,
              })
            : await login({
                role: 'client',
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

        navigate('/client/search')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Login failed.')
      }
    }

    void run()
  }

  const isRegister = mode === 'register'

  return (
    <AuthLayout
      roleLabel="Client Portal"
      heroTitle="Access your tenant workspace with confidence."
      heroBody="Sign in to search your curated catalog, manage requests, and keep project history in one place."
      heroHighlights={heroHighlights}
    >
      <div className="auth-tabs" role="tablist" aria-label="Client authentication tabs">
        <button
          type="button"
          className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
          onClick={() => setMode('login')}
        >
          Sign in
        </button>
        <button
          type="button"
          className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
          onClick={() => setMode('register')}
        >
          Create account
        </button>
      </div>

      <h2>{isRegister ? 'Create your client access' : 'Welcome back'}</h2>
      <p>{isRegister ? 'Join a tenant workspace in minutes.' : 'Log in to continue.'}</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegister && (
          <div className="form-row">
            <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Jordan Rivers"
            value={form.fullName}
            onChange={handleChange}
            autoComplete="name"
            maxLength={120}
            required
          />
          </div>
        )}

        <div className="form-row">
          <label htmlFor="tenantSlug">Tenant workspace</label>
          <input
            id="tenantSlug"
            name="tenantSlug"
            type="text"
            placeholder="northwind"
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
          <label htmlFor="email">Work email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@studio.com"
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
            placeholder="At least 8 characters"
            value={form.password}
            onChange={handleChange}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={8}
            maxLength={128}
            required
          />
        </div>

        {isRegister && (
          <div className="form-row">
            <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Repeat your password"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
          />
          </div>
        )}

        {error && (
          <p className="auth-error" role="status">
            {error}
          </p>
        )}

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
          {!isRegister && <a href="#">Forgot password?</a>}
        </div>

        <button className="auth-submit" type="submit">
          {isRegister ? 'Create account' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  )
}
