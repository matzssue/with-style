import Stripe from 'stripe'
import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerStripe } from '@/lib/stripe'

const paidEvents = new Set<Stripe.Event.Type>([
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
])
const abandonedEvents = new Set<Stripe.Event.Type>([
  'checkout.session.expired',
  'checkout.session.async_payment_failed',
])

export async function POST(request: NextRequest) {
  const endpointSecret = process.env.STRIPE_SECRET_WEBHOOK_KEY
  const signature = request.headers.get('stripe-signature')
  if (!endpointSecret || !signature) {
    return new Response('Webhook not configured', { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = getServerStripe().webhooks.constructEvent(
      await request.text(),
      signature,
      endpointSecret
    )
  } catch {
    return new Response('Invalid signature', { status: 400 })
  }

  // Stripe retries every non-2xx response, so unrelated events are acknowledged.
  if (!paidEvents.has(event.type) && !abandonedEvents.has(event.type)) {
    return new Response('Ignored', { status: 200 })
  }

  const session = event.data.object as Stripe.Checkout.Session
  const orderId = session.metadata?.orderId
  if (!orderId) return new Response('Missing order', { status: 400 })

  if (abandonedEvents.has(event.type)) {
    await prisma.order.deleteMany({ where: { id: orderId, paid: 'pending' } })
  } else if (session.payment_status === 'paid') {
    await prisma.order.updateMany({
      where: { id: orderId },
      data: { paid: 'paid' },
    })
  }

  return new Response('OK', { status: 200 })
}
