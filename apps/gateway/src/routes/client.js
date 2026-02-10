import express from 'express'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3'
const TMDB_API_KEY = process.env.TMDB_API_KEY

router.get('/search', requireAuth(['client']), async (req, res) => {
  const query = String(req.query.query || '').trim()
  const tenantHeader = String(req.headers['x-tenant-id'] || '').trim()

  if (!query) {
    return res.status(400).json({ message: 'Query is required.' })
  }

  if (!tenantHeader || tenantHeader !== req.user.tenantId) {
    return res.status(403).json({ message: 'Tenant mismatch.' })
  }

  if (!TMDB_API_KEY) {
    return res.status(500).json({ message: 'TMDB API key not configured.' })
  }

  const url = new URL(`${TMDB_BASE_URL}/search/multi`)
  url.searchParams.set('query', query)
  url.searchParams.set('include_adult', 'false')
  url.searchParams.set('language', 'en-US')
  url.searchParams.set('page', '1')
  url.searchParams.set('api_key', TMDB_API_KEY)

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    return res.status(502).json({ message: 'Upstream search failed.' })
  }

  const data = await response.json()
  const results = (data.results || [])
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .map((item) => ({
      id: String(item.id),
      title: item.title || item.name || 'Untitled',
      summary: item.overview || 'No summary available.',
      year: item.release_date?.slice(0, 4) || item.first_air_date?.slice(0, 4),
    }))

  return res.json({ results })
})

export default router
