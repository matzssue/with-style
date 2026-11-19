'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { newVerification } from '@/lib/auth/new-verification'
import Alert from '../Alert/Alert'
import { Loading } from '../Loading/Loading'
import { Button } from '../ui/button'

type VerificationResult = { success?: string; error?: string }

export const NewVerificationForm = () => {
  const token = useSearchParams().get('token')
  const [result, setResult] = useState<VerificationResult | null>(null)
  // Tokens are single-use; StrictMode runs effects twice in development.
  const requested = useRef(false)

  useEffect(() => {
    if (!token || requested.current) return
    requested.current = true
    newVerification(token)
      .then(setResult)
      .catch(() => setResult({ error: 'Something went wrong!' }))
  }, [token])

  const { success, error } = token ? (result ?? {}) : { error: 'No token' }

  return (
    <div className='flex flex-col items-center gap-4'>
      <p className='text-xl font-semibold'>Verification</p>
      {!success && !error && <Loading />}
      {error && <Alert type='error'>{error}</Alert>}
      {success && <Alert type='success'>{success}</Alert>}
      {(success || error) && (
        <Button asChild>
          <Link href='/auth/login'>Go to login page</Link>
        </Button>
      )}
    </div>
  )
}
