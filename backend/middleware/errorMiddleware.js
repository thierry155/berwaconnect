export function notFoundHandler(_request, response) {
  response.status(404).json({ message: 'Route introuvable.' })
}

export function errorHandler(error, _request, response, _next) {
  if (error.name === 'MulterError') {
    const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'La photo ne doit pas dépasser 5 Mo.'
      : 'Le fichier envoyé est invalide.'
    return response.status(statusCode).json({ message })
  }
  if (error.code === 'P2002') {
    const target = Array.isArray(error.meta?.target)
      ? error.meta.target.join(' ')
      : String(error.meta?.target ?? '')
    const message = target.includes('email')
      ? 'Cette adresse e-mail est déjà utilisée.'
      : 'Cette ressource existe déjà.'
    return response.status(409).json({ message })
  }
  if (error.code === 'P2025') {
    return response.status(404).json({ message: 'Ressource introuvable.' })
  }

  const statusCode = error.statusCode ?? 500
  if (statusCode >= 500) console.error(error)
  return response.status(statusCode).json({
    message: statusCode < 500 ? error.message : 'Une erreur serveur est survenue.',
  })
}
