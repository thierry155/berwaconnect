import AppError from '../utils/AppError.js'

export function validateBody(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body)
    if (!result.success) {
      const message = result.error.issues[0]?.message ?? 'Les données envoyées sont invalides.'
      return next(new AppError(400, message))
    }

    request.body = result.data
    return next()
  }
}
