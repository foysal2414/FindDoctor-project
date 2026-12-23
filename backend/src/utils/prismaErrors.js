import { httpError } from './httpErrors.js'

export function mapPrismaError(error) {
  if (error?.code === 'P2002') {
    return httpError(
      409,
      'RESOURCE_CONFLICT',
      'A record with the supplied values already exists.'
    )
  }

  if (error?.code === 'P2025') {
    return httpError(404, 'RESOURCE_NOT_FOUND', 'The requested resource was not found.')
  }

  return error
}
