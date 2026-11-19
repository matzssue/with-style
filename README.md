![Logo](public/images/Logo.png)

# With-style e-commerce

With-style is an e-commerce platform for fashion enthusiasts, offering clothing, shoes, and accessories. The project is built with Next.js, utilizing Prisma for database management.

## Live

[With style e-commerce](https://with-style.vercel.app)

_Test Account_

Login: testaccount@withstyle.com
Password: test12345

## Installation

Requires Node.js 24 and PostgreSQL.

```bash
npm install
cp .env.example .env      # fill in the values
npm run db:migrate        # apply Prisma migrations
npm run db:seed           # demo products, test account, optional admin
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Stripe webhooks locally: `npm run stripe:listen` (Stripe CLI), then put the printed signing secret in `STRIPE_SECRET_WEBHOOK_KEY`.

## Instructions

This project is currently using Stripe's test mode. You can use test card numbers and data for payments. No real transactions will be processed, ensuring a safe testing environment.

Card number : 4242 4242 4242 4242
CVC : Any 3 digits
Date : Any future date

for more informations or test cards check : https://docs.stripe.com/testing

## Technologies

- Typescript,
- Prisma + Vercel Postgres,
- Node.js,
- HTML,
- CSS

## Frameworks/Libraries

- Next.js 14 - React framework for building fast, scalable web applications
- Shadcn - Customizable React component library built with Radix UI and Tailwind CSS,
- Tailwind CSS - Utility-first CSS framework for building custom, responsive designs quickly.
- React-hook-form - Forms with easy-to-use validation,
- Zod - Form validation,
- Stripe - Payment processing platform that enables businesses to accept online payments securely and efficiently.
- Sendgrid - Cloud-based service for reliable email delivery.
- Sooner - Customizable notification library for React,
- Next-auth - Authentication library for Next.js that simplifies user authentication and management.
- Zustand - Lightweight state management library for React.
