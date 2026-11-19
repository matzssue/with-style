'use server'

import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth/guards'
import { ActionResult, toActionError } from '@/lib/action-result'
import { revalidatePath } from 'next/cache'

export const deleteProduct = async (
  productId: string
): Promise<ActionResult> => {
  try {
    await requireAdmin()
    if (typeof productId !== 'string' || !productId) {
      return { error: 'Missing product' }
    }

    const ordered = await prisma.productInOrder.count({ where: { productId } })
    if (ordered > 0) {
      return { error: 'Product is part of existing orders and cannot be deleted' }
    }

    await prisma.product.delete({ where: { id: productId } })

    revalidatePath('/', 'layout')
    return { success: 'Product deleted' }
  } catch (error) {
    return toActionError(error, 'Failed to delete product')
  }
}
