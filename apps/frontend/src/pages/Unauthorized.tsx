import { Link } from 'react-router-dom'

export function Unauthorized() {
  return (
    <main className="unauthorized-page">
      <section className="unauthorized-card">
        <h2>Access denied</h2>
        <p>You do not have permission to view this page.</p>
        <Link className="auth-submit" to="/">
          Back to login
        </Link>
      </section>
    </main>
  )
}
