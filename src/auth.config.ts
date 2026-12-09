import Credentials from 'next-auth/providers/credentials'
import { CredentialsSignin } from 'next-auth'
import { MINUTE, clientIp, consumeRateLimits } from './lib/rate-limit'
import { loginSchema } from './lib/schemas/auth-schema'
import bcrypt from 'bcryptjs'
import type { NextAuthConfig } from 'next-auth'

import Google from 'next-auth/providers/google'
import { getuserByEmail } from './data/user/user'
export class RateLimitedError extends CredentialsSignin {
  code = 'rate_limited'
}

const LOGIN_WINDOW = 15 * MINUTE

// Per ip+email stops a single guesser, per ip stops spraying many accounts,
// per email caps a distributed attack without locking the owner out for long.
export const consumeLoginAttempt = (ip: string, email: string) => {
  const account = email.toLowerCase()
  return consumeRateLimits([
    [`login:${ip}:${account}`, { limit: 10, windowMs: LOGIN_WINDOW }],
    [`login:ip:${ip}`, { limit: 30, windowMs: LOGIN_WINDOW }],
    [`login:email:${account}`, { limit: 100, windowMs: LOGIN_WINDOW }],
  ])
}

export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      async authorize(credentials, request) {
        const validatedFiellds = loginSchema.safeParse(credentials)
        if (validatedFiellds.success) {
          const { email, password } = validatedFiellds.data
          if (!(await consumeLoginAttempt(clientIp(request.headers), email))) {
            throw new RateLimitedError()
          }
          const user = await getuserByEmail(email)
          if (!user || !user.password) return null
          const passwordMatch = await bcrypt.compare(password, user.password)
          if (passwordMatch) return user
        }
        return null
      },
    }),
  ],
} satisfies NextAuthConfig
