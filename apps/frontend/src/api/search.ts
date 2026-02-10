import { apiRequest } from './http'

export type MovieResult = {
  id: string
  title: string
  summary: string
  year?: string
}

export async function searchMovies(
  query: string,
  accessToken: string,
  tenantId: string | null,
) {
  if (!accessToken) {
    throw new Error('Not authenticated.')
  }
  if (!tenantId) {
    throw new Error('Missing tenant context.')
  }
  return apiRequest<{ results: MovieResult[] }>(
    `/client/search?query=${encodeURIComponent(query)}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-Tenant-Id': tenantId,
      },
    },
  )
}
