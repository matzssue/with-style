import prisma from '@/lib/prisma'
import { ITEMS_PER_PAGE } from '@/constants/pages'
import { ProductsData, ProductsQueryParams } from '@/types/products'
import { Prisma, ProductCategory, ProductType } from '@prisma/client'

const toEnum = <T extends Record<string, string>>(
  enumObject: T,
  value?: string
): T[keyof T] | undefined => {
  const upper = value?.toUpperCase()
  return upper && upper in enumObject ? (upper as T[keyof T]) : undefined
}

const toNumber = (value?: string) => {
  if (!value) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

const emptyResult: ProductsData = { data: [], metadata: { totalPages: 0 } }

export const getProducts = async (
  filters: ProductsQueryParams = {}
): Promise<ProductsData> => {
  const category = toEnum(ProductCategory, filters.category)
  const type = toEnum(ProductType, filters.type)

  if ((filters.category && !category) || (filters.type && !type)) {
    return emptyResult
  }

  const minPrice = toNumber(filters.minPrice)
  const maxPrice = toNumber(filters.maxPrice)
  const pageNumber = Math.max(1, Math.floor(toNumber(filters.page) ?? 1))
  const sortByPrice =
    filters.sortByPrice === 'asc' || filters.sortByPrice === 'desc'
      ? filters.sortByPrice
      : undefined

  const where: Prisma.ProductWhereInput = {
    ...(filters.search && {
      name: { contains: filters.search, mode: 'insensitive' },
    }),
    ...(category && { category }),
    ...(type && { type }),
    ...(filters.subcategory && {
      subcategory: filters.subcategory.toUpperCase(),
    }),
    ...(filters.size && { size: { has: filters.size } }),
    ...(filters.promotions && { discountPercentage: { not: null } }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: { gte: minPrice, lte: maxPrice },
    }),
  }

  const [products, count] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: sortByPrice ? { price: sortByPrice } : { name: 'asc' },
      take: ITEMS_PER_PAGE,
      skip: (pageNumber - 1) * ITEMS_PER_PAGE,
    }),
    prisma.product.count({ where }),
  ])

  return {
    data: products,
    metadata: { totalPages: Math.ceil(count / ITEMS_PER_PAGE) },
  }
}

export const getProductsBySubcategory = async (
  subcategory: string,
  limit: number
): Promise<ProductsData> => {
  const products = await prisma.product.findMany({
    where: { subcategory },
    take: limit,
  })

  return { data: products, metadata: { totalPages: 1 } }
}
