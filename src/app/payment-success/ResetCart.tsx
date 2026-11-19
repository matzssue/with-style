'use client'

import { useEffect } from 'react'
import { useCartStore } from '@/store/useCartStore'

export const ResetCart = () => {
  const resetCart = useCartStore((store) => store.resetCart)

  useEffect(() => {
    resetCart()
  }, [resetCart])

  return null
}
