import prisma from '@/lib/prisma'

export const getuserByEmail = (email: string) =>
  prisma.user.findUnique({ where: { email } })

export const getuserById = (id: string) =>
  prisma.user.findUnique({ where: { id } })
