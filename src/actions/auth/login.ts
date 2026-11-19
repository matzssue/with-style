'use server'

import bcrypt from 'bcryptjs'
import { AuthError } from 'next-auth'
import { signIn } from '@/auth'
import { DEFAULT_LOGIN_REDIRECT } from '@/routes'
import { LoginSchema, loginSchema } from '@/lib/schemas/auth-schema'
import { getuserByEmail } from '@/data/user/user'
import { generateVerificationToken } from '@/lib/auth/tokens'
import { emailAuthEnabled, sendVerificationEmail } from '@/lib/auth/mail'
import { ActionResult } from '@/lib/action-result'

const invalidCredentials: ActionResult = { error: 'Invalid credentials' }

export const login = async (
  values: LoginSchema
): Promise<ActionResult | undefined> => {
  const validatedFields = loginSchema.safeParse(values)
  if (!validatedFields.success) return { error: 'Invalid fields!' }

  const { email, password } = validatedFields.data
  const existingUser = await getuserByEmail(email)

  if (!existingUser?.email || !existingUser.password) return invalidCredentials

  if (!existingUser.emailVerified) {
    // Only resend the confirmation to someone who knows the password.
    const passwordMatch = await bcrypt.compare(password, existingUser.password)
    if (!passwordMatch) return invalidCredentials
    if (!emailAuthEnabled()) return { error: 'Email not verified' }

    const verificationToken = await generateVerificationToken(
      existingUser.email
    )
    await sendVerificationEmail(
      verificationToken.email,
      verificationToken.token
    )
    return { success: 'Confirmation email sent' }
  }

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: DEFAULT_LOGIN_REDIRECT,
    })
  } catch (error) {
    if (error instanceof AuthError) {
      return error.type === 'CredentialsSignin' ||
        error.type === 'CallbackRouteError'
        ? invalidCredentials
        : { error: 'Something went wrong' }
    }
    throw error
  }
}
