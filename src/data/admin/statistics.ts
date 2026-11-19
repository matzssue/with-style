import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth/guards'

type StatisticsData = {
  title: string
  quantity: number
}

export const getStatistics = async (): Promise<StatisticsData[]> => {
  await requireAdmin()

  const [orders, users, products] = await Promise.all([
    prisma.order.count(),
    prisma.user.count(),
    prisma.product.count(),
  ])

  return [
    { title: 'Orders', quantity: orders },
    { title: 'Users', quantity: users },
    { title: 'Products', quantity: products },
  ]
}
