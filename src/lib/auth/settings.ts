'use server'

import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { getuserByEmail, getuserById } from '@/data/user/user'
import { SettingsSchema, settingsSchema } from '@/lib/schemas/auth-schema'
import { generateVerificationToken } from '@/lib/auth/tokens'
import {
  emailAuthDisabledError,
  emailAuthEnabled,
  sendVerificationEmail,
} from '@/lib/auth/mail'
import { currentUser } from './auth'
import type { ActionResult } from '@/lib/action-result'
import { HOUR, consumeRateLimit, tooManyRequests } from '@/lib/rate-limit'

export const settings = async (
  values: SettingsSchema
): Promise<ActionResult> => {
  const user = await currentUser()
  if (!user?.id) return { error: 'Unauthorized' }

  const prismaUser = await getuserById(user.id)
  if (!prismaUser) return { error: 'Unauthorized' }

  const parsed = settingsSchema.safeParse(values)
  if (!parsed.success) return { error: 'Invalid fields!' }

  const { name, email, password, newPassword } = parsed.data
  const canChangeCredentials = !user.isOauth && user.role !== 'TEST'
  const data: { name?: string; password?: string } = {}

  // The test account is shared, so its name stays fixed.
  if (name && user.role !== 'TEST') data.name = name

  if (canChangeCredentials && email && email !== prismaUser.email) {
    if (!emailAuthEnabled()) return emailAuthDisabledError
    if (
      !(await consumeRateLimit(`email-change:${prismaUser.id}`, {
        limit: 3,
        windowMs: HOUR,
      }))
    ) {
      return tooManyRequests
    }
    const existingUser = await getuserByEmail(email)
    if (existingUser) return { error: 'Email already in use' }

    const verificationToken = await generateVerificationToken(
      email,
      prismaUser.id
    )
    await sendVerificationEmail(
      verificationToken.email,
      verificationToken.token
    )
    if (data.name) {
      await prisma.user.update({ where: { id: prismaUser.id }, data })
    }
    return { success: 'Verification email sent!' }
  }

  if (canChangeCredentials && password && newPassword && prismaUser.password) {
    const passwordsMatch = await bcrypt.compare(password, prismaUser.password)
    if (!passwordsMatch) return { error: 'Incorrect password!' }
    data.password = await bcrypt.hash(newPassword, 10)
  }

  await prisma.user.update({ where: { id: prismaUser.id }, data })

  return { success: 'Settings updated' }
}
