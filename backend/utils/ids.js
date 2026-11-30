import AppError from './AppError.js'

const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i

export function isUuid(value) {
  return typeof value === 'string' && uuidPattern.test(value)
}

export function requireUuid(value, label) {
  if (!isUuid(value)) throw new AppError(400, `${label} invalide.`)
}
