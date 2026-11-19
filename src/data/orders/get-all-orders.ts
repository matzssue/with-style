import prisma from '@/lib/prisma'
import { ITEMS_PER_PAGE } from '@/constants/pages'
import { requireAdmin } from '@/lib/auth/guards'
import { mapOrders } from '@/lib/helplers/mapOrders'
import { OrdersData } from '@/types/orders'
import { Prisma } from '@prisma/client'

type QueryParams = {
  page?: string
  search?: string
}

export const getAllOrders = async (
  filters: QueryParams
): Promise<OrdersData> => {
  await requireAdmin()

  const pageNumber = Math.max(1, Math.floor(Number(filters.page)) || 1)
  const orderNumber = Number(filters.search)
  const where: Prisma.OrderWhereInput =
    filters.search && Number.isInteger(orderNumber) ? { orderNumber } : {}

  const [orders, count] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: ITEMS_PER_PAGE,
      skip: (pageNumber - 1) * ITEMS_PER_PAGE,
      include: { products: { include: { product: true } } },
    }),
    prisma.order.count({ where }),
  ])

  return {
    data: orders.map(mapOrders),
    metadata: { totalPages: Math.ceil(count / ITEMS_PER_PAGE) },
  }
}
