import prisma from '@/lib/prisma'

export const getVerificationTokenByToken = (token: string) =>
  prisma.verificationToken.findUnique({ where: { token } })
