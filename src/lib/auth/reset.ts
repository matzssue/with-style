'use server'

import { getuserByEmail } from '@/data/user/user'
import {
  emailAuthDisabledError,
  emailAuthEnabled,
  sendPasswordResetEmail,
} from '@/lib/auth/mail'
import { EmailSchema, emailSchema } from '@/lib/schemas/auth-schema'
import { generateResetPasswordToken } from '@/lib/auth/tokens'
import { headers } from 'next/headers'
import type { ActionResult } from '@/lib/action-result'
import {
  HOUR,
  clientIp,
  consumeRateLimits,
  tooManyRequests,
} from '@/lib/rate-limit'

export const reset = async (values: EmailSchema): Promise<ActionResult> => {
  if (!emailAuthEnabled()) return emailAuthDisabledError
  const validatedFields = emailSchema.safeParse(values)
  if (!validatedFields.success) return { error: 'Invalid email!' }

  const { email } = validatedFields.data
  const allowed = await consumeRateLimits([
    [`reset:ip:${clientIp(await headers())}`, { limit: 5, windowMs: HOUR }],
    [`reset:email:${email.toLowerCase()}`, { limit: 3, windowMs: HOUR }],
  ])
  if (!allowed) return tooManyRequests

  const existingUser = await getuserByEmail(email)

  // Same answer for unknown emails, so the form cannot be used to probe accounts.
  if (existingUser?.password && existingUser.role !== 'TEST') {
    const passwordResetToken = await generateResetPasswordToken(email)
    await sendPasswordResetEmail(
      passwordResetToken.email,
      passwordResetToken.token
    )
  }

  return { success: 'If the account exists, a reset email was sent' }
}
