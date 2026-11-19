import prisma from '@/lib/prisma'
import { WISHLISTED_ITEMS_PER_PAGE } from '@/constants/pages'
import { currentUser } from '@/lib/auth/auth'
import { requireUser } from '@/lib/auth/guards'
import { WishlistData } from '@/types/wishlist'

export const getWishlist = async (page?: string): Promise<WishlistData> => {
  const user = await requireUser()
  const pageNumber = Math.max(1, Math.floor(Number(page)) || 1)

  const result = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      wishlist: {
        orderBy: { name: 'asc' },
        skip: (pageNumber - 1) * WISHLISTED_ITEMS_PER_PAGE,
        take: WISHLISTED_ITEMS_PER_PAGE,
      },
      _count: { select: { wishlist: true } },
    },
  })

  return {
    data: result?.wishlist ?? [],
    metadata: {
      totalPages: Math.ceil(
        (result?._count.wishlist ?? 0) / WISHLISTED_ITEMS_PER_PAGE
      ),
    },
  }
}

export const getWishlistProductsId = async (): Promise<string[]> => {
  const user = await currentUser()
  if (!user?.id) return []

  const result = await prisma.user.findUnique({
    where: { id: user.id },
    select: { wishlist: { select: { id: true } } },
  })

  return result?.wishlist.map((product) => product.id) ?? []
}
