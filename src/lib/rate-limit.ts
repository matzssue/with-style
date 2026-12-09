import prisma from './prisma'
import type { ActionResult } from './action-result'

type Limit = { limit: number; windowMs: number }

export const MINUTE = 60 * 1000
export const HOUR = 60 * MINUTE

export const tooManyRequests: ActionResult = {
  error: 'Too many attempts. Try again later.',
}

// Vercel sets x-forwarded-for itself, so the first entry is the real client.
export const clientIp = (headers: Headers) =>
  headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
  headers.get('x-real-ip') ||
  'unknown'

/**
 * Fixed-window counter kept in Postgres (serverless instances share no memory).
 * Counts the call and returns false once the key is over its limit.
 */
export const consumeRateLimit = async (
  key: string,
  { limit, windowMs }: Limit
) => {
  const now = new Date()
  try {
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lte: now } } })

    const { count } = await prisma.rateLimit.upsert({
      where: { key },
      create: { key, resetAt: new Date(now.getTime() + windowMs) },
      update: { count: { increment: 1 } },
    })

    return count <= limit
  } catch (error) {
    // Fail open: a missing table or a DB hiccup must not lock everyone out.
    console.error('Rate limit check failed', error)
    return true
  }
}

/** Counts every key (no short-circuit) and passes only if all are within limits. */
export const consumeRateLimits = async (limits: [string, Limit][]) => {
  const results = await Promise.all(
    limits.map(([key, limit]) => consumeRateLimit(key, limit))
  )
  return results.every(Boolean)
}
