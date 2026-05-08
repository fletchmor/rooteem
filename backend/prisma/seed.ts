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

  const betaUsers = await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const n = i + 1
      const email = `user${n}@rooteem.com`
      const betaHashed = await bcrypt.hash(`rooteembeta${n}`, 12)
      return prisma.user.upsert({
        where: { email },
        update: { password: betaHashed },
        create: { email, password: betaHashed, name: `user${n}` },
      })
    })
  )

  console.log('Beta users ready:', betaUsers.map(u => u.email).join(', '))
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
