import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import {
  DEFAULT_LOGIN_REDIRECT,
  adminRoute,
  apiAuthPrefix,
  authRoutes,
  privateRoutes,
} from './routes'

export default auth((req) => {
  const { nextUrl } = req
  const user = req.auth?.user
  const isLoggedIn = !!user
  const path = nextUrl.pathname

  if (path.startsWith(apiAuthPrefix)) return

  if (adminRoute.some((route) => path.startsWith(route))) {
    if (user?.role === 'ADMIN') return
    return NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl))
  }

  if (privateRoutes.some((route) => path.startsWith(route)) && !isLoggedIn) {
    return NextResponse.redirect(new URL('/auth/login', nextUrl))
  }

  if (authRoutes.includes(path) && isLoggedIn) {
    return NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl))
  }
})

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
}
