// Local/demo data: `npm run db:seed`. Safe to re-run (upserts).
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const products = [
  ['Classic Tee', 'MAN', 'TSHIRT', 'TOP', 29.99, null, ['S', 'M', 'L', 'XL'], 'man-category-image'],
  ['Urban Hoodie', 'MAN', 'HOODIE', 'SPORT', 59.99, 20, ['M', 'L', 'XL'], 'hero-man-sport'],
  ['Wool Coat', 'MAN', 'COAT', 'NEW', 189.0, null, ['M', 'L'], 'man-category-image'],
  ['Summer Dress', 'WOMAN', 'DRESS', 'SUMMER', 79.99, 15, ['XS', 'S', 'M'], 'hero-women-summer'],
  ['Soft Sweater', 'WOMAN', 'SWEATER', 'TOP', 69.99, null, ['S', 'M', 'L'], 'woman-category-image'],
  ['Slim Jeans', 'WOMAN', 'JEANS', 'NEW', 89.99, null, ['S', 'M', 'L'], 'woman-category-image'],
  ['Runner Sneakers', 'SHOES', 'SNEAKERS', 'SPORT', 119.0, 10, ['40', '41', '42', '43'], 'shoes'],
  ['City Flats', 'SHOES', 'FLATSHOES', 'SUMMER', 64.5, null, ['37', '38', '39'], 'shoes'],
  ['Leather Belt', 'ACCESSORIES', 'BELT', 'TOP', 34.99, null, [], 'accessories'],
  ['Steel Watch', 'ACCESSORIES', 'WATCH', 'NEW', 249.0, 25, [], 'accessories'],
]

const upsertUser = async ({ email, password, name, role }) => {
  const hashed = await bcrypt.hash(password, 10)
  await prisma.user.upsert({
    where: { email },
    update: { password: hashed, role, emailVerified: new Date() },
    create: { email, name, role, password: hashed, emailVerified: new Date() },
  })
}

async function main() {
  for (const [name, category, type, subcategory, price, discount, size, image] of products) {
    const id = `seed-${name.toLowerCase().replace(/\s+/g, '-')}`
    const data = {
      name,
      category,
      type,
      subcategory,
      price,
      discountPercentage: discount,
      size,
      imgUrl: `/images/${image}.webp`,
    }
    await prisma.product.upsert({ where: { id }, update: data, create: { id, ...data } })
  }

  // Matches src/constants/testUser.ts (the "test account" login button).
  await upsertUser({
    email: 'testaccount@withstyle.com',
    password: 'test12345',
    name: 'Test User',
    role: 'TEST',
  })

  const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env
  if (SEED_ADMIN_EMAIL && SEED_ADMIN_PASSWORD) {
    await upsertUser({
      email: SEED_ADMIN_EMAIL,
      password: SEED_ADMIN_PASSWORD,
      name: 'Admin',
      role: 'ADMIN',
    })
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
