import prisma from '@/lib/prisma'

export const getProductsById = (productIds: string[]) =>
  prisma.product.findMany({ where: { id: { in: productIds } } })
