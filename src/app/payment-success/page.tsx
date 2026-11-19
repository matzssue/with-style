import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CircleCheckBig } from 'lucide-react'
import { Button } from '@/components/ui/button'
import prisma from '@/lib/prisma'
import { currentUser } from '@/lib/auth/auth'
import { getServerStripe } from '@/lib/stripe'
import { ResetCart } from './ResetCart'

const getPaidSession = async (sessionId?: string) => {
  const user = await currentUser()
  if (!sessionId || !user?.id) return null

  try {
    const session = await getServerStripe().checkout.sessions.retrieve(sessionId)
    const orderId = session.metadata?.orderId
    if (!orderId || session.payment_status !== 'paid') return null

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: user.id },
      select: { id: true },
    })
    return order ? session : null
  } catch {
    return null
  }
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id } = await searchParams
  const session = await getPaidSession(session_id)
  if (!session) redirect('/')

  return (
    <main className='flex min-h-screen items-center justify-center bg-neutral-100 p-4 sm:p-10'>
      <ResetCart />
      <div className='flex w-full max-w-xl flex-col gap-5 rounded-sm bg-secondary py-8 text-center shadow-md'>
        <h1 className='px-5 py-2 text-3xl font-bold text-primary-white'>
          Payment successful
        </h1>
        <p className='flex items-center justify-center py-5'>
          <CircleCheckBig size='120' aria-hidden />
        </p>
        <div className='flex flex-col items-center justify-center px-4'>
          <div className='w-full max-w-sm rounded-lg bg-primary px-2 py-4 shadow-md'>
            <p className='text-2xl text-secondary'>Amount paid:</p>
            <p className='text-xl text-secondary'>
              {((session.amount_total ?? 0) / 100).toFixed(2)} $
            </p>
            {session.customer_details?.name && (
              <p className='text-xl text-primary-white'>
                Thank you {session.customer_details.name}
              </p>
            )}
          </div>
        </div>
        <Button asChild className='w-1/2 self-center'>
          <Link href='/user/orders'>See your orders</Link>
        </Button>
      </div>
    </main>
  )
}
