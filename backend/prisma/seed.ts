import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashed = await bcrypt.hash('rooteemdev123', 12)

  const user = await prisma.user.upsert({
    where: { email: 'test@rooteem.com' },
    update: { password: hashed },
    create: {
      email: 'test@rooteem.com',
      password: hashed,
      name: 'Test Sam',
    },
  })

  console.log('Dummy user ready:', user.email)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
