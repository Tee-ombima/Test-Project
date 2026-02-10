import { useAuth } from '../auth/AuthContext'

export function AdminDashboard() {
  const auth = useAuth()

  return (
    <main className="dashboard-page">
      <header className="top-bar">
        <div>
          <p className="top-eyebrow">Platform admin</p>
          <h2>Global governance</h2>
          <p className="top-subtitle">
            Signed in as <strong>{auth.userEmail}</strong>
          </p>
        </div>
        <button className="ghost-btn" type="button" onClick={auth.logout}>
          Log out
        </button>
      </header>

      <section className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Tenant lifecycle</h3>
          <p>Approve onboarding, region activation, and SLA exceptions.</p>
        </div>
        <div className="dashboard-card">
          <h3>Policy enforcement</h3>
          <p>Manage global content rules and compliance requirements.</p>
        </div>
        <div className="dashboard-card">
          <h3>System health</h3>
          <p>Review service health, latency budgets, and incident reviews.</p>
        </div>
      </section>
    </main>
  )
}
