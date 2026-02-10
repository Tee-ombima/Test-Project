import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { searchMovies, type MovieResult } from '../api/search'

export function ClientSearch() {
  const auth = useAuth()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<MovieResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!query.trim()) {
      return
    }
    setLoading(true)
    setError('')

    try {
      const data = await searchMovies(query, auth.accessToken ?? '', auth.tenantId)
      setResults(data.results ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="search-page">
      <header className="top-bar">
        <div>
          <p className="top-eyebrow">Client workspace</p>
          <h2>Search your tenant catalog</h2>
          <p className="top-subtitle">
            Tenant: <strong>{auth.tenantId}</strong> • Signed in as{' '}
            <strong>{auth.userEmail}</strong>
          </p>
        </div>
        <button className="ghost-btn" type="button" onClick={auth.logout}>
          Log out
        </button>
      </header>

      <section className="search-card">
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            name="query"
            placeholder="Search movies, series, or collections"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && <p className="auth-error">{error}</p>}

        <div className="results-grid">
          {results.map((item) => (
            <article key={item.id} className="result-card">
              <h3>{item.title}</h3>
              {item.year && <p className="result-year">{item.year}</p>}
              <p>{item.summary}</p>
            </article>
          ))}
          {!loading && results.length === 0 && !error && (
            <p className="empty-state">Search results will appear here.</p>
          )}
        </div>
        <p className="auth-note">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </section>
    </main>
  )
}
