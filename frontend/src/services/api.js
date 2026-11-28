const apiBaseUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { body, headers, ...options } = {}) {
  const requestHeaders = new Headers(headers)
  requestHeaders.set('Accept', 'application/json')
  const isFormData = body instanceof FormData
  if (body !== undefined && !isFormData) requestHeaders.set('Content-Type', 'application/json')

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    credentials: 'include',
    headers: requestHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  })

  const responseText = response.status === 204 ? '' : await response.text()
  let data = null

  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      if (response.ok) throw new Error('Le serveur a renvoyé une réponse invalide.')
    }
  } else if (response.ok && response.status !== 204) {
    throw new Error('Le serveur a renvoyé une réponse vide.')
  }

  if (!response.ok) {
    const message = typeof data?.message === 'string'
      ? data.message
      : `Le serveur est indisponible (erreur ${response.status}).`
    throw new ApiError(message, response.status)
  }

  return data
}
