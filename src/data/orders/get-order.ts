import prisma from '@/lib/prisma'
import { requireAdmin, requireUser } from '@/lib/auth/guards'
import { mapOrders } from '@/lib/helplers/mapOrders'
import { OrderData } from '@/types/orders'

export const getOrder = async (
  orderId: string,
  adminOrder: boolean = false
): Promise<OrderData | null> => {
  const user = adminOrder ? await requireAdmin() : await requireUser()

  const order = await prisma.order.findFirst({
    where: adminOrder ? { id: orderId } : { id: orderId, userId: user.id },
    include: { products: { include: { product: true } } },
  })

  return order ? mapOrders(order) : null
}
