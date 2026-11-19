import { currentUser } from './auth'

export class AuthError extends Error {}

export const requireUser = async () => {
  const user = await currentUser()
  if (!user?.id) throw new AuthError('Unauthorized')
  return { ...user, id: user.id }
}

export const requireAdmin = async () => {
  const user = await requireUser()
  if (user.role !== 'ADMIN') throw new AuthError('Forbidden')
  return user
}
