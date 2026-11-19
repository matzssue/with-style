'use server'

import { getuserByEmail } from '@/data/user/user'
import {
  emailAuthDisabledError,
  emailAuthEnabled,
  sendPasswordResetEmail,
} from '@/lib/auth/mail'
import { EmailSchema, emailSchema } from '@/lib/schemas/auth-schema'
import { generateResetPasswordToken } from '@/lib/auth/tokens'

export const reset = async (values: EmailSchema) => {
  if (!emailAuthEnabled()) return emailAuthDisabledError
  const validatedFields = emailSchema.safeParse(values)
  if (!validatedFields.success) return { error: 'Invalid email!' }

  const { email } = validatedFields.data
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
