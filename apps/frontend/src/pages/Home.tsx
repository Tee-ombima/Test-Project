import { Link } from 'react-router-dom'

export function Home() {
  return (
    <main className="home-page">
      <section className="home-card">
        <p className="top-eyebrow">Multi-tenant access</p>
        <h1>Choose your workspace</h1>
        <p>Select the portal that matches your role.</p>
        <div className="home-actions">
          <Link className="auth-submit" to="/login/client">
            Client portal
          </Link>
          <Link className="ghost-btn" to="/login/tenant">
            Tenant console
          </Link>
          <Link className="ghost-btn" to="/login/admin">
            Platform admin
          </Link>
        </div>
      </section>
    </main>
  )
}
