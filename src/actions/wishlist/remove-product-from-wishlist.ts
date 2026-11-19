'use server'

import prisma from '@/lib/prisma'
import { requireUser } from '@/lib/auth/guards'
import { ActionResult, toActionError } from '@/lib/action-result'
import { revalidatePath } from 'next/cache'

export const removeFromWishlist = async (
  productId: string
): Promise<ActionResult> => {
  try {
    const user = await requireUser()
    if (typeof productId !== 'string' || !productId) {
      return { error: 'Missing product' }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { wishlist: { disconnect: { id: productId } } },
    })

    revalidatePath('/', 'layout')
    return { success: 'Product removed from wishlist' }
  } catch (error) {
    return toActionError(error, 'Failed to remove from wishlist')
  }
}
