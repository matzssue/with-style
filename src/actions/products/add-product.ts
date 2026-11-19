'use server'

import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth/guards'
import { ActionResult, toActionError } from '@/lib/action-result'
import { productSchema } from '@/lib/schemas/product-schema'
import { revalidatePath } from 'next/cache'

export const addProduct = async (product: unknown): Promise<ActionResult> => {
  try {
    await requireAdmin()

    const parsed = productSchema.safeParse(product)
    if (!parsed.success) {
      return { error: parsed.error.issues.map((e) => e.message).join(', ') }
    }

    const { id: _id, ...data } = parsed.data
    await prisma.product.create({ data: { ...data, size: data.size ?? [] } })

    revalidatePath('/', 'layout')
    return { success: 'Product successfully created' }
  } catch (error) {
    return toActionError(error, 'Failed to add product')
  }
}
