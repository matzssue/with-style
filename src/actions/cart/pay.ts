import { PaymentData } from '@/types/products'

export const pay = async (paymentData: PaymentData) => {
  const response = await fetch('/api/checkout_sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(paymentData),
  })

  const result: { url?: string; error?: string } = await response
    .json()
    .catch(() => ({}))

  if (!response.ok || !result.url) {
    throw new Error(result.error ?? 'Payment failed')
  }

  window.location.assign(result.url)
}
