'use server'

import bcrypt from 'bcryptjs'
import { headers } from 'next/headers'
import prisma from '@/lib/prisma'
import { RegisterSchema, registerSchema } from '@/lib/schemas/auth-schema'
import { generateVerificationToken } from '@/lib/auth/tokens'
import {
  emailAuthDisabledError,
  emailAuthEnabled,
  sendVerificationEmail,
} from '@/lib/auth/mail'
import type { ActionResult } from '@/lib/action-result'
import {
  HOUR,
  clientIp,
  consumeRateLimit,
  tooManyRequests,
} from '@/lib/rate-limit'

// Same answer whether or not the email is taken, so the form cannot probe accounts.
const accepted: ActionResult = {
  success: 'Check your inbox to confirm the account',
}

export const register = async (
  values: RegisterSchema
): Promise<ActionResult> => {
  if (!emailAuthEnabled()) return emailAuthDisabledError
  const validatedFields = registerSchema.safeParse(values)
  if (!validatedFields.success) return { error: 'Invalid fields!' }

  const ip = clientIp(await headers())
  if (
    !(await consumeRateLimit(`register:${ip}`, { limit: 5, windowMs: HOUR }))
  ) {
    return tooManyRequests
  }

  const { email, password, username } = validatedFields.data

  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) {
    // A sign-up that was never confirmed and whose link has expired no longer
    // holds the address; anything else stays untouched.
    const abandoned =
      !existingUser.emailVerified &&
      existingUser.createdAt.getTime() < Date.now() - HOUR
    if (!abandoned) return accepted
    await prisma.user.delete({ where: { id: existingUser.id } })
  }

  await prisma.user.create({
    data: {
      name: username,
      email,
      password: await bcrypt.hash(password, 10),
      emailVerified: null,
    },
  })

  const verificationToken = await generateVerificationToken(email)
  await sendVerificationEmail(verificationToken.email, verificationToken.token)

  return accepted
}
