import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../auth/AuthContext'
import { login } from '../api/auth'

const initialForm = {
  email: '',
  password: '',
  remember: false,
}

export function AdminLogin() {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const auth = useAuth()
  const navigate = useNavigate()

  const heroHighlights = useMemo(
    () => [
      { label: 'Active regions', value: '26' },
      { label: 'Global uptime', value: '99.99%' },
      { label: 'Policy updates', value: '3 today' },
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
      const email = form.email.trim()
      try {
        const response = await login({
          role: 'admin',
          email,
          password: form.password,
        })
        auth.login({
          role: response.role,
          accessToken: response.accessToken,
          tenantId: response.tenantId ?? null,
          userEmail: response.userEmail,
        })
        navigate('/admin/dashboard')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Login failed.')
      }
    }
    void run()
  }

  return (
    <AuthLayout
      roleLabel="Platform Admin"
      heroTitle="Oversee tenants, compliance, and global releases."
      heroBody="Secure access for platform operators managing tenant safety and policy enforcement."
      heroHighlights={heroHighlights}
    >
      <h2>Admin sign in</h2>
      <p>Restricted access for platform administrators only.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {error && (
          <p className="auth-error" role="status">
            {error}
          </p>
        )}
        <div className="form-row">
          <label htmlFor="email">Admin email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="admin@platform.com"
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
            placeholder="Hardware key required"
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
            Trust this device for 12 hours
          </label>
          <a href="#">Get support</a>
        </div>

        <button className="auth-submit" type="submit">
          Sign in as admin
        </button>
      </form>
    </AuthLayout>
  )
}
