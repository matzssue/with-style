'use server'

import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { RegisterSchema, registerSchema } from '@/lib/schemas/auth-schema'
import { generateVerificationToken } from '@/lib/auth/tokens'
import {
  emailAuthDisabledError,
  emailAuthEnabled,
  sendVerificationEmail,
} from '@/lib/auth/mail'

export const register = async (values: RegisterSchema) => {
  if (!emailAuthEnabled()) return emailAuthDisabledError
  const validatedFields = registerSchema.safeParse(values)
  if (!validatedFields.success) return { error: 'Invalid fields!' }

  const { email, password, username } = validatedFields.data

  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) return { error: 'Email already in use' }

  await prisma.user.create({
    data: {
      name: username,
      email,
      password: await bcrypt.hash(password, 10),
      // The schema defaults emailVerified to now(); new accounts must confirm by email.
      emailVerified: null,
    },
  })

  const verificationToken = await generateVerificationToken(email)
  await sendVerificationEmail(verificationToken.email, verificationToken.token)

  return { success: 'Account registered, confirmation email sent' }
}
