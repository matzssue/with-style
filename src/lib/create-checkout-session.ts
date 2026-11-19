import { MergedProduct } from '@/types/products'
import Stripe from 'stripe'

export const createCheckoutSession = (
  mergedProducts: MergedProduct[],
  stripe: Stripe,
  orderId: string,
  origin: string
) =>
  stripe.checkout.sessions.create({
    locale: 'en',
    mode: 'payment',
    line_items: mergedProducts.map((product) => ({
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(product.price * 100),
        product_data: {
          name: product.size ? `${product.name} (${product.size})` : product.name,
          images: [product.imgUrl],
        },
      },
      quantity: product.count,
    })),
    success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
    client_reference_id: orderId,
    metadata: { orderId },
  })
