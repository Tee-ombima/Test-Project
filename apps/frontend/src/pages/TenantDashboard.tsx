import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export function TenantDashboard() {
  const auth = useAuth()
  const [summary, setSummary] = useState<string>('Loading tenant summary...')

  useEffect(() => {
    const run = async () => {
      try {
        const response = await fetch('/api/tenant/summary', {
          headers: {
            Authorization: `Bearer ${auth.accessToken}`,
            'X-Tenant-Id': auth.tenantId ?? '',
          },
        })
        if (!response.ok) {
          throw new Error('Unable to load summary.')
        }
        const data = (await response.json()) as { message: string }
        setSummary(data.message)
      } catch (err) {
        setSummary(err instanceof Error ? err.message : 'Unable to load summary.')
      }
    }

    void run()
  }, [auth.accessToken, auth.tenantId])

  return (
    <main className="dashboard-page">
      <header className="top-bar">
        <div>
          <p className="top-eyebrow">Tenant console</p>
          <h2>Tenant operations</h2>
          <p className="top-subtitle">
            Tenant: <strong>{auth.tenantId}</strong> • Signed in as{' '}
            <strong>{auth.userEmail}</strong>
          </p>
        </div>
        <button className="ghost-btn" type="button" onClick={auth.logout}>
          Log out
        </button>
      </header>

      <section className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Catalog controls</h3>
          <p>Configure region-specific availability, pricing, and rights windows.</p>
        </div>
        <div className="dashboard-card">
          <h3>Client access</h3>
          <p>Invite or revoke client accounts with scoped permissions.</p>
        </div>
        <div className="dashboard-card">
          <h3>Security posture</h3>
          <p>Review audit logs, MFA adoption, and policy enforcement.</p>
        </div>
        <div className="dashboard-card">
          <h3>Go core service</h3>
          <p>{summary}</p>
        </div>
      </section>
    </main>
  )
}
