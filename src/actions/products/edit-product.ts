'use server'

import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth/guards'
import { ActionResult, toActionError } from '@/lib/action-result'
import { productSchema } from '@/lib/schemas/product-schema'
import { revalidatePath } from 'next/cache'

export const editProduct = async (product: unknown): Promise<ActionResult> => {
  try {
    await requireAdmin()

    const parsed = productSchema.safeParse(product)
    if (!parsed.success) {
      return { error: parsed.error.issues.map((e) => e.message).join(', ') }
    }

    const { id, ...data } = parsed.data
    if (!id) return { error: 'Missing product id' }

    await prisma.product.update({ where: { id }, data })

    revalidatePath('/', 'layout')
    return { success: 'Product successfully edited' }
  } catch (error) {
    return toActionError(error, 'Failed to edit product')
  }
}
