import sgMail from '@sendgrid/mail'
import { ActionResult } from '@/lib/action-result'

sgMail.setApiKey(process.env.SENDGRID_API_KEY as string)

// Off by default: register/reset/email change have no rate limit, so they would
// let anyone spam inboxes and squat emails (blocking later Google sign-in).
export const emailAuthEnabled = () => process.env.EMAIL_AUTH_ENABLED === 'true'
export const emailAuthDisabledError: ActionResult = {
  error: 'Email sign-up is disabled on this demo. Use the test account or Google.',
}

export const sendVerificationEmail = async (email: string, token: string) => {
  const confirmLink = `${process.env.NEXT_PUBLIC_VERCEL_DOMAIN}/auth/new-verification?token=${token}`
  const msg = {
    to: email,
    from: process.env.MAIL_SENDER as string,
    subject: 'Account verification',
    text: `Click the link to verify your account: ${confirmLink}`,
    html: `<p>Click the link to verify your account:</p><a href="${confirmLink}">Verify account</a>`,
  }
  await sgMail.send(msg)
}

export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resetLink = `${process.env.NEXT_PUBLIC_VERCEL_DOMAIN}/auth/new-password?token=${token}`
  const msg = {
    to: email,
    from: process.env.MAIL_SENDER as string,
    subject: 'Reset email',
    text: `Click the link to reset your password: ${resetLink}`,
    html: `<p>Click the link to reset your:</p><a href="${resetLink}">Password</a>`,
  }

  await sgMail.send(msg)
}
