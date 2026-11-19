'use server'

import prisma from '@/lib/prisma'
import { getuserByEmail, getuserById } from '@/data/user/user'
import { getVerificationTokenByToken } from './verification-token'

export const newVerification = async (token: string) => {
  if (typeof token !== 'string' || !token) return { error: 'Missing token!' }

  const existingToken = await getVerificationTokenByToken(token)
  if (!existingToken) return { error: 'Token does not exist!' }

  if (existingToken.expires < new Date()) {
    return { error: 'Token has expired!' }
  }

  // Email change tokens carry the user id; sign-up tokens only the email.
  const user = existingToken.userId
    ? await getuserById(existingToken.userId)
    : await getuserByEmail(existingToken.email)
  if (!user) return { error: 'Email does not exist!' }

  const emailTaken = await getuserByEmail(existingToken.email)
  if (emailTaken && emailTaken.id !== user.id) {
    return { error: 'Email already in use' }
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date(), email: existingToken.email },
    }),
    prisma.verificationToken.delete({ where: { id: existingToken.id } }),
  ])

  return { success: 'Email verified' }
}
