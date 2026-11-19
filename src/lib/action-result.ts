import { AuthError } from './auth/guards'

export type ActionResult = { success?: string; error?: string }

export const toActionError = (error: unknown, fallback: string) => {
  if (error instanceof AuthError) return { error: error.message }
  console.error(error)
  return { error: fallback }
}
