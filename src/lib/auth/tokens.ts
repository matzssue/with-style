import { randomUUID } from 'node:crypto'
import prisma from '../prisma'

const TOKEN_TTL_MS = 3600 * 1000

export const generateVerificationToken = async (
  email: string,
  userId?: string
) => {
  await prisma.verificationToken.deleteMany({ where: { email } })

  return prisma.verificationToken.create({
    data: {
      email,
      userId,
      token: randomUUID(),
      expires: new Date(Date.now() + TOKEN_TTL_MS),
    },
  })
}

export const generateResetPasswordToken = async (email: string) => {
  await prisma.passwordResetToken.deleteMany({ where: { email } })

  return prisma.passwordResetToken.create({
    data: {
      email,
      token: randomUUID(),
      expires: new Date(Date.now() + TOKEN_TTL_MS),
    },
  })
}
