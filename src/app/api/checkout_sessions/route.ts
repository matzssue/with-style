import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { orderSchema } from '@/lib/schemas/auth-schema'
import { currentUser } from '@/lib/auth/auth'
import { MergedProduct } from '@/types/products'
import { getProductsById } from '@/data/products/get-products-by-id'
import { calculatePriceWithDiscount } from '@/lib/helplers/calculatePriceWithDiscount'
import { createCheckoutSession } from '@/lib/create-checkout-session'
import { getServerStripe } from '@/lib/stripe'

const paymentSchema = z.object({
  orderData: orderSchema,
  products: z
    .array(
      z.object({
        productId: z.string().min(1),
        count: z.number().int().min(1).max(99),
        size: z.string().max(10).nullable(),
      })
    )
    .min(1)
    .max(50),
})

const getOrigin = (request: NextRequest) =>
  process.env.NEXT_PUBLIC_VERCEL_DOMAIN ?? request.nextUrl.origin

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user?.id) {
      return NextResponse.json(
        { error: 'User not authenticated' },
        { status: 401 }
      )
    }

    const stripe = getServerStripe()

    const parsed = paymentSchema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((e) => e.message).join(', ') },
        { status: 400 }
      )
    }
    const { orderData, products: cartItems } = parsed.data

    const products = await getProductsById(cartItems.map((p) => p.productId))

    const mergedProducts: MergedProduct[] = []
    for (const item of cartItems) {
      const product = products.find((p) => p.id === item.productId)
      if (!product) {
        return NextResponse.json(
          { error: 'Some products are no longer available' },
          { status: 400 }
        )
      }
      if (product.size.length > 0 && !product.size.includes(item.size ?? '')) {
        return NextResponse.json(
          { error: `Invalid size for ${product.name}` },
          { status: 400 }
        )
      }
      mergedProducts.push({
        ...product,
        price:
          calculatePriceWithDiscount(
            product.price,
            product.discountPercentage
          ) ?? product.price,
        count: item.count,
        size: item.size,
      })
    }

    const totalItems = mergedProducts.reduce((sum, p) => sum + p.count, 0)
    const totalPrice =
      Math.round(
        mergedProducts.reduce((sum, p) => sum + p.price * p.count, 0) * 100
      ) / 100

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        totalItems,
        totalPrice,
        shippingName: `${orderData.name} ${orderData.surname}`,
        phoneNumber: orderData.phoneNumber,
        city: orderData.city,
        street: orderData.street,
        number: orderData.number,
        zip: orderData.zip,
        paid: 'pending',
        products: {
          create: mergedProducts.flatMap((product) =>
            Array.from({ length: product.count }, () => ({
              size: product.size,
              product: { connect: { id: product.id } },
            }))
          ),
        },
      },
    })

    const checkoutSession = await createCheckoutSession(
      mergedProducts,
      stripe,
      order.id,
      getOrigin(request)
    ).catch(async (error) => {
      await prisma.order.delete({ where: { id: order.id } })
      throw error
    })

    return NextResponse.json({ url: checkoutSession.url })
  } catch (error) {
    console.error(error)
    if (error instanceof Stripe.errors.StripeError) {
      return NextResponse.json(
        { error: 'Payment provider error' },
        { status: 502 }
      )
    }
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
