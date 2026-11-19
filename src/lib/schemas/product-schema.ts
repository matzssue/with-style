import { ProductCategory, ProductType } from '@prisma/client'
import { z } from 'zod'

export type ProductSchema = z.infer<typeof productSchema>

const categories = z.nativeEnum(ProductCategory)
const types = z.nativeEnum(ProductType)

export const productSchema = z.object({
  id: z.string().min(3).optional(),
  name: z.string().min(3).max(15),
  price: z.number().positive('Price must be a positive number'),
  category: categories,
  subcategory: z.string().max(30).nullable(),
  // Local /images path or the image host allowed in next.config remotePatterns.
  imgUrl: z
    .string()
    .max(300)
    .refine(
      (value) =>
        /^\/(?!\/)[\w\-./]+$/.test(value) ||
        value.startsWith('https://i.ibb.co/'),
      'Use a /images/... path or an https://i.ibb.co/ URL'
    ),
  type: types,
  size: z.array(z.string().min(1).max(10)).max(20).optional(),
  discountPercentage: z.number().int().min(1).max(90).nullable(),
})
