import AppError from '../utils/AppError.js'

export function requireRole(...allowedRoles) {
  return (request, _response, next) => {
    if (!request.user || !allowedRoles.includes(request.user.role)) {
      return next(new AppError(403, 'Vous n’avez pas les autorisations nécessaires pour cette action.'))
    }
    return next()
  }
}
