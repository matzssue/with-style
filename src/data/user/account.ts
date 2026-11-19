import prisma from '@/lib/prisma'

export const getAccountByUserId = (userId: string) =>
  prisma.account.findFirst({ where: { userId } })
