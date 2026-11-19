import prisma from '@/lib/prisma'
import { ITEMS_PER_PAGE } from '@/constants/pages'
import { requireUser } from '@/lib/auth/guards'
import { mapOrders } from '@/lib/helplers/mapOrders'
import { OrdersData } from '@/types/orders'

export const getOrders = async (page: number): Promise<OrdersData> => {
  const user = await requireUser()
  const pageNumber = Math.max(1, Math.floor(page) || 1)
  const where = { userId: user.id }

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
