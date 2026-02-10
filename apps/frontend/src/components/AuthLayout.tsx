type AuthLayoutProps = {
  roleLabel: string
  heroTitle: string
  heroBody: string
  heroHighlights: Array<{ label: string; value: string }>
  children: React.ReactNode
}

export function AuthLayout({
  roleLabel,
  heroTitle,
  heroBody,
  heroHighlights,
  children,
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <section className="auth-shell">
        <div className="auth-hero">
          <div>
            <p>{roleLabel}</p>
            <h1>{heroTitle}</h1>
            <p>{heroBody}</p>
          </div>
          <div className="hero-metrics">
            {heroHighlights.map((item) => (
              <div key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="auth-card">{children}</div>
      </section>
    </main>
  )
}
