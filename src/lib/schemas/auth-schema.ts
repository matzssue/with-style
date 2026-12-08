import { z } from 'zod'

export type RegisterSchema = z.infer<typeof registerSchema>
export type LoginSchema = z.infer<typeof loginSchema>
export type EmailSchema = z.infer<typeof emailSchema>
export type PasswordSchema = z.infer<typeof passwordSchema>
export type SettingsSchema = z.infer<typeof settingsSchema>
export type OrderSchema = z.infer<typeof orderSchema>

const MAX_PASSWORD = 128

const emailField = z
  .string()
  .min(1, { message: 'This field has to be filled.' })
  .max(254)
  .email('This is not a valid email.')

const passwordField = z
  .string()
  .min(6, { message: 'Minimum of 6 characters required' })
  .max(MAX_PASSWORD)

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(4, { message: 'Username must be at least 4 characters.' })
      .max(50),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(6).max(MAX_PASSWORD),
  })
  .superRefine(({ confirmPassword, password }, ctx) => {
    if (confirmPassword !== password) {
      ctx.addIssue({
        code: 'custom',
        message: 'The passwords did not match',
      })
    }
  })

export const loginSchema = z.object({
  email: emailField,
  password: passwordField,
})
export const emailSchema = z.object({ email: emailField })
export const passwordSchema = z.object({ password: passwordField })

// Single character class: linear time, unlike the previous nested groups.
const phoneRegex = /^\+?[0-9 ()-]{6,20}$/

export const orderSchema = z.object({
  name: z.string().min(3).max(15),
  surname: z.string().min(3).max(15),
  phoneNumber: z.string().max(21).regex(phoneRegex, 'Invalid Number!'),
  street: z.string().min(3).max(50),
  number: z.string().min(1).max(10),
  city: z.string().min(3).max(50),
  zip: z.string().min(3).max(6),
})

export const settingsSchema = z
  .object({
    name: z.optional(z.string().max(50)),
    email: z.optional(z.string().max(254).email()),
    password: z.optional(z.string().min(6).max(MAX_PASSWORD)),
    newPassword: z.optional(z.string().min(6).max(MAX_PASSWORD)),
  })
  .refine(
    (data) => {
      if (data.password && !data.newPassword) {
        return false
      }
      if (data.newPassword && !data.password) {
        return false
      }
      return true
    },
    {
      message: 'New password is required!',
      path: ['newPassword'],
    }
  )
  .refine(
    (data) => {
      if (data.newPassword && !data.password) {
        return false
      }

      return true
    },
    {
      message: 'Password is required!',
      path: ['password'],
    }
  )
