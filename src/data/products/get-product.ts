import prisma from '@/lib/prisma'

export const getProduct = (id: string) =>
  prisma.product.findUnique({ where: { id } })
