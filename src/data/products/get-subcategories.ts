'use server'

import prisma from '@/lib/prisma'

export const getSubcategoryTitles = async (): Promise<string[]> => {
  const rows = await prisma.product.findMany({
    where: { subcategory: { not: null } },
    distinct: ['subcategory'],
    select: { subcategory: true },
  })

  return rows.flatMap((row) => (row.subcategory ? [row.subcategory] : []))
}
